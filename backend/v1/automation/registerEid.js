import BrowserManager from './core/BrowserManager.js';
import EidNavigation from './pages/eid/EidNavigation.js';
import EidRegister from './pages/eid/EidRegister.js';
import EidSecurity from './pages/eid/EidSecurity.js';
import { formatAutomationError } from './core/ErrorHandler.js';

export async function registerEid(taskData) {
    const { step, captcha, sessionId, ...registrationDetails } = taskData;
    
    // Create a new session ID if one wasn't provided, using the phone to prevent collisions
    const currentSessionId = sessionId || `eid_reg_${registrationDetails.phone}_${Date.now()}`;

    try {
        const browserManager = BrowserManager;
        const page = await browserManager.getSession(currentSessionId);
        
        const nav = new EidNavigation(page);
        const register = new EidRegister(page);
        const security = new EidSecurity(page);

        switch (step) {
            case undefined:
            case 'start':
                console.log(`[${currentSessionId}] Step 1 (E-ID Reg): Navigating and filling form...`);
                await nav.open();
                await nav.goToRegister();
                
                await register.fillRegistrationForm(registrationDetails);
                
                // Take a screenshot of the captcha challenge
                const captchaImagePath = await security.takeScreenshot(currentSessionId, 'eid_reg_captcha', security.captchaTextContainer);

                return {
                    success: true,
                    task: 'eid_register',
                    status: 'requires_input',
                    message: 'Please solve the captcha to complete E-ID registration:',
                    fields: [
                        { name: 'captcha', type: 'image_input', image_url: captchaImagePath, label: 'Enter CAPTCHA Code' }
                    ],
                    sessionData: { sessionId: currentSessionId, step: 'submit_captcha' }
                };

            case 'submit_captcha':
                console.log(`[${currentSessionId}] Step 2 (E-ID Reg): Captcha provided. Submitting...`);
                await security.solveCaptcha(captcha);

                // Extract the newly generated E-ID Number
                const newEid = await security.getNewEidNumber();
                console.log(`[${currentSessionId}] Registration Successful! New E-ID: ${newEid}`);

                // Take a screenshot of the success screen
                const screenshotPath = await security.takeScreenshot(currentSessionId, 'eid_reg_success');

                // Close the session
                await browserManager.closeSession(currentSessionId);

                return {
                    success: true,
                    task: 'eid_register',
                    status: 'completed',
                    fields: [],
                    eidNumber: newEid,
                    screenshot: screenshotPath,
                    message: `E-ID Registration completed successfully! Your new E-ID is ${newEid}.`,
                    sessionData: {}
                };

            default:
                throw new Error(`Unknown step: ${step}`);
        }

    } catch (error) {
        console.error(`[${currentSessionId}] E-ID Reg Error:`, error);
        await BrowserManager.closeSession(currentSessionId).catch(() => {});
        return {
            success: false,
            message: formatAutomationError(error)
        };
    }
}
