import BrowserManager from './core/BrowserManager.js';
import VahanAuth from './pages/vahan/VahanAuth.js';
import VahanNavigation from './pages/vahan/VahanNavigation.js';
import VahanTransfer from './pages/vahan/VahanTransfer.js';
import VahanSearch from './pages/vahan/VahanSearch.js';
import { formatAutomationError } from './core/ErrorHandler.js';

async function transferOwnership(taskData) {
    const { step, email, otp, captcha, sessionId, ...transferDetails } = taskData;
    
    // We create a new session ID if one wasn't provided!
    const currentSessionId = sessionId || `trans_${email}_${Date.now()}`;
    try {
        const browserManager = BrowserManager;
        const page = await browserManager.getSession(currentSessionId);
        const auth = new VahanAuth(page);
        const nav = new VahanNavigation(page);
        const search = new VahanSearch(page);
        const transfer = new VahanTransfer(page);

        // EXPLICIT STATE MACHINE 
        switch (step) {
            case undefined:
            case 'request_otp':
                console.log(`[${currentSessionId}] Step 1 (Transfer): Requesting OTP for ${email}...`);
                await page.goto(process.env.VAHAN_MOCK_URL || 'https://vahan-mock-portal.vercel.app/');
                await auth.requestOtp(email);
                
                return {
                    success: true,
                    task: 'vehicle_transfer',
                    status: 'requires_input',
                    message: 'OTP sent to your email. Please verify:',
                    fields: [
                        { name: 'otp', type: 'text', label: 'Enter 6-digit OTP' }
                    ],
                    sessionData: { sessionId: currentSessionId, email, step: 'submit_otp', ...transferDetails }
                };

            case 'submit_otp':
                console.log(`[${currentSessionId}] Step 2 (Transfer): OTP provided. Submitting OTP...`);
                await auth.submitOtp(otp);

                console.log(`[${currentSessionId}] Navigating to Search Page to get Captcha...`);
                await nav.openSearch();
                const captchaImagePath = await search.takeScreenshot(currentSessionId, 'captcha_transfer', '.captcha-container');

                return {
                    success: true,
                    task: 'vehicle_transfer',
                    status: 'requires_input',
                    message: 'OTP verified. Please solve the captcha to continue:',
                    fields: [
                        { name: 'captcha', type: 'image_input', image_url: captchaImagePath, label: 'Enter CAPTCHA Code' }
                    ],
                    sessionData: { sessionId: currentSessionId, email, step: 'submit_captcha', ...transferDetails }
                };

            case 'submit_captcha':
                console.log(`[${currentSessionId}] Captcha provided. Executing Search for ${transferDetails.regNo}...`);
                await search.fillDetails(transferDetails.regNo, transferDetails.state);
                await search.submitSearch(captcha);
                const searchResultScreenshot = await search.takeScreenshot(currentSessionId, 'search_result_transfer', '#resultCard');        

                return {
                    success: true,
                    task: 'vehicle_transfer',
                    status: 'requires_input',
                    message: 'Vehicle found! Please provide the new owner details:',
                    fields: [
                        { name: 'newOwnerName', type: 'text', label: 'New Owner Full Name' },
                        { name: 'newFatherName', type: 'text', label: 'New Owner Father Name' },
                        { name: 'newMobile', type: 'tel', pattern: '^[0-9]{10}$', label: 'New Owner Mobile (10 digits)' },
                        { name: 'newEmail', type: 'email', label: 'New Owner Email' },
                        { name: 'newAddress', type: 'text', label: 'New Owner Address' },
                        { name: 'saleAmt', type: 'number', label: 'Sale Amount (₹)' },
                        { name: 'saleDate', type: 'date', label: 'Date of Sale' }
                    ],
                    sessionData: { sessionId: currentSessionId, email, step: 'submit_transfer', ...transferDetails }
                };

            case 'submit_transfer':
                console.log(`[${currentSessionId}] Navigating to Transfer Ownership...`);
                await nav.openTransferForm();

                console.log(`[${currentSessionId}] Filling out Transfer Data...`);
                const formPayload = {
                    newOwner: transferDetails.newOwnerName,
                    newFather: transferDetails.newFatherName,
                    newMobile: transferDetails.newMobile,
                    newEmail: transferDetails.newEmail,
                    newAddress: transferDetails.newAddress,
                    saleAmt: transferDetails.saleAmt,
                    saleDate: transferDetails.saleDate
                };
                await transfer.fillTransferForm(formPayload);

                const resultScreenshot = await transfer.takeScreenshot(currentSessionId, 'transfer_receipt', '#receiptModal .modal-content');
                await browserManager.closeSession(currentSessionId);

                return {
                    success: true,
                    task: 'vehicle_transfer',
                    status: 'completed',
                    fields: [],
                    screenshot: resultScreenshot,
                    message: 'Vehicle Transfer completed successfully!',
                    sessionData: {}
                };

            default:
                throw new Error(`Unknown step: ${step}`);
        }

    } catch (error) {
        console.error(`[${currentSessionId}] Transfer Error:`, error);
        await BrowserManager.closeSession(currentSessionId).catch(() => {});
        
        return {
            success: false,
            message: formatAutomationError(error)
        };
    }
}

export { transferOwnership };
