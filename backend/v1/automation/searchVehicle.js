import BrowserManager from './core/BrowserManager.js';
import VahanNavigation from './pages/vahan/VahanNavigation.js';
import VahanSearch from './pages/vahan/VahanSearch.js';
import { formatAutomationError } from './core/ErrorHandler.js';
import crypto from 'crypto';

async function searchVehicle(taskData) {
    const { step, regNo, state, captcha } = taskData;
    
    // Combine Task + RegNo + UUID to guarantee absolute uniqueness across tabs
    const currentSessionId = taskData.sessionId || `search_${regNo}_${crypto.randomUUID()}`;

    try {
        const browserManager = BrowserManager;
        const page = await browserManager.getSession(currentSessionId);

        const nav = new VahanNavigation(page);
        const search = new VahanSearch(page);

        // 🔹 EXPLICIT STATE MACHINE 🔹
        switch (step) {
            case undefined:
            case 'start':
                console.log(`[${currentSessionId}] Step 1 (Search): Navigating to Search Page to get Captcha...`);
                
                // Go to home page
                await page.goto(process.env.VAHAN_MOCK_URL || 'https://vahan-mock-portal.vercel.app/');
                await nav.openSearch();

                // PRE-FILL the form data so it's ready and looks good!
                await search.fillDetails(regNo, state);

                // Take a screenshot of just the captcha element!
                const captchaImagePath = await search.takeScreenshot(currentSessionId, 'captcha_search', '#captchaDisplay');

                return {
                    success: true,
                    task: 'vehicle_search',
                    status: 'requires_input',
                    message: 'Please solve the captcha to continue:',
                    fields: [
                        { name: 'captcha', type: 'image_input', image_url: captchaImagePath, label: 'Enter CAPTCHA Code' }
                    ],
                    sessionData: { sessionId: currentSessionId, step: 'submit_captcha' }
                };

            case 'submit_captcha':
                console.log(`[${currentSessionId}] Step 2 (Search): Captcha provided. Submitting form...`);
                await search.submitSearch(captcha);

                // 4. Capture screenshot of the final vehicle details
                const resultScreenshot = await search.takeScreenshot(currentSessionId, 'search_result_final', '#resultCard');

                // We can safely close the tab now that the task is fully complete
                await browserManager.closeSession(currentSessionId);

                return {
                    success: true,
                    task: 'vehicle_search',
                    status: 'completed',
                    message: 'Vehicle search completed successfully!',
                    fields: [],
                    screenshot: resultScreenshot,
                    sessionData: {}
                };

            default:
                throw new Error(`Unknown step: ${step}`);
        }

    } catch (error) {
        console.error(`[${currentSessionId}] Search Error:`, error);
        await BrowserManager.closeSession(currentSessionId).catch(() => {});
        return {
            success: false,
            message: formatAutomationError(error)
        };
    }
}

export default searchVehicle;
