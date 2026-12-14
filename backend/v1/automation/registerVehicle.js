import BrowserManager from './core/BrowserManager.js';
import VahanAuth from './pages/vahan/VahanAuth.js';
import VahanNavigation from './pages/vahan/VahanNavigation.js';
import VahanRegistration from './pages/vahan/VahanRegistration.js';
import { formatAutomationError } from './core/ErrorHandler.js';
import redisClient from '../config/redis.js';

async function registerVehicle(taskData) {
    const { step, email, otp, sessionId, ...vehicleDetails } = taskData;
    
    // We create a new session ID if one wasn't provided, using the email to prevent collisions!
    const currentSessionId = sessionId || `reg_${email}_${Date.now()}`;

    try {
        const browserManager = BrowserManager;
        const page = await browserManager.getSession(currentSessionId);
        
        const auth = new VahanAuth(page);
        // 🔹 EXPLICIT STATE MACHINE 🔹
        switch (step) {
            case undefined:
            case 'start':
                console.log(`[${currentSessionId}] Step 1: Navigating to Vahan and Requesting OTP for ${email}...`);
                // Navigate directly to the local HTML file!
                await page.goto(process.env.VAHAN_MOCK_URL || 'https://vahan-mock-portal.vercel.app/');
                await auth.requestOtp(email);
                
                // SAVE DATA TO REDIS FOR STEP 2 (TTL: 15 minutes)
                if (redisClient) {
                    await redisClient.setex(`reg_data_${currentSessionId}`, 900, JSON.stringify(vehicleDetails));
                } else {
                    console.warn("Redis is not connected. Session data will be lost!");
                }
                
                // Return SDUI Blueprint asking for OTP!
                return {
                    success: true,
                    task: 'vehicle_register',
                    status: 'requires_input',
                    message: 'OTP sent to your email. Please verify:',
                    fields: [
                        { name: 'otp', type: 'text', label: 'Enter 6-digit OTP' }
                    ],
                    sessionData: { sessionId: currentSessionId, email, step: 'submit_otp' }
                };

            case 'submit_otp':
                console.log(`[${currentSessionId}] Step 2: OTP provided. Submitting OTP...`);
                
                // SAFETY GUARD: If Render killed the browser in the background, the Crash Recovery
                // system spun up a NEW blank page. We can't type the OTP into a blank page!
                if (page.url() === 'about:blank') {
                    return {
                        success: false,
                        message: "Your secure session expired to protect your data. Please type 'Register a vehicle' to restart the process."
                    };
                }

                await auth.submitOtp(otp);

                const nav = new VahanNavigation(page);
                const reg = new VahanRegistration(page);

                console.log(`[${currentSessionId}] Navigating to New Vehicle Registration...`);
                await nav.openRegistrationForm();

                //  LOAD PERSISTENT DATA FROM REDIS
                let actualVehicleDetails = vehicleDetails;
                if (redisClient) {
                    const savedDataStr = await redisClient.get(`reg_data_${currentSessionId}`);
                    if (savedDataStr) {
                        actualVehicleDetails = JSON.parse(savedDataStr);
                        // Clean up Redis memory now that we have the data!
                        await redisClient.del(`reg_data_${currentSessionId}`);
                    }
                }

                console.log(`[${currentSessionId}] Filling out Registration Data...`);
                const formPayload = {
                    owner: actualVehicleDetails.ownerName,
                    father: actualVehicleDetails.fatherName,
                    mobile: actualVehicleDetails.mobile,
                    email: actualVehicleDetails.email || email,
                    ownerAddress: actualVehicleDetails.address,
                    class: actualVehicleDetails.vehicleClass,
                    model: actualVehicleDetails.model,
                    fuel: actualVehicleDetails.fuelType || actualVehicleDetails.fuel,
                    color: actualVehicleDetails.color,
                    amount: actualVehicleDetails.amount,
                    rto: actualVehicleDetails.rto ? actualVehicleDetails.rto.toUpperCase() : ''
                };
                await reg.fillRegistrationForm(formPayload);

                // Take a screenshot of the final success screen
                const resultScreenshot = await reg.takeScreenshot(currentSessionId, 'registration_success', '#receiptModal .modal-content');

                // Close the session to free up memory
                await browserManager.closeSession(currentSessionId);

                return {
                    success: true,
                    task: 'vehicle_register',
                    status: 'completed',
                    fields: [],
                    screenshot: resultScreenshot,
                    message: 'Vehicle Registration completed successfully!',
                    sessionData: {}
                };

            default:
                throw new Error(`Unknown step: ${step}`);
        }

    } catch (error) {
        console.error(`[${currentSessionId}] Registration Error:`, error);
        // Make sure to clean up the session if it crashed!
        await BrowserManager.closeSession(currentSessionId).catch(() => {});
        
        return {
            success: false,
            message: formatAutomationError(error)
        };
    }
}

export { registerVehicle };
