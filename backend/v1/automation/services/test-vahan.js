import BrowserManager from '../core/BrowserManager.js';
import VahanAuth from '../pages/vahan/VahanAuth.js';
import VahanNavigation from '../pages/vahan/VahanNavigation.js';
import VahanRegistration from '../pages/vahan/VahanRegistration.js';
import VahanSearch from '../pages/vahan/VahanSearch.js';
import VahanTransfer from '../pages/vahan/VahanTransfer.js';
import readline from 'readline';

// Helper to ask for OTP in the terminal
function askForOtp() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question('\n[ACTION REQUIRED] Please enter the OTP sent to your email: ', (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

// Helper to ask for Captcha in the terminal
function askForCaptcha() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question('\n[ACTION REQUIRED] Please look at the browser and type the Captcha: ', (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

async function runVahanTest() {
    console.log("🚀 Starting Vahan Automation Test...");
    const sessionId = 'test_user_123';
    
    try {
        // 1. Get the Singleton Browser Manager & Session Tab
        const browserManager = BrowserManager;
        const page = await browserManager.getSession(sessionId);

        // 3. Initialize ALL our modular Page Objects
        const auth = new VahanAuth(page);
        const nav = new VahanNavigation(page);
        const reg = new VahanRegistration(page);
        const search = new VahanSearch(page);
        const transfer = new VahanTransfer(page);

        console.log("🌐 Opening Vahan Portal...");
        await auth.open();

        // 4. Request OTP
        console.log("✉️ Requesting OTP for njagan9381@gmail.com...");
        await auth.requestOtp('njagan@gmail.com');

        // 5. HUMAN-IN-THE-LOOP: Ask the developer for the OTP!
        const humanOtp = await askForOtp();
        
        // 6. Submit the OTP back into the browser
        console.log("🔐 Submitting OTP...");
        await auth.submitOtp(humanOtp);

        // --- FLOW 1: SEARCH VEHICLE ---
        console.log("🔍 [FLOW 1] Navigating to Search Vehicle...");
        await nav.openSearch();
        
        // HUMAN-IN-THE-LOOP: Ask for Captcha!
        const humanCaptcha = await askForCaptcha();
        
        console.log("🔍 [FLOW 1] Executing Search with CaptchaHelper Composition...");
        await search.searchVehicle('DL4CAF1234', 'DL', humanCaptcha);
        console.log("📸 [FLOW 1] Taking screenshot of Search Results...");
        const searchPic = await search.takeScreenshot(sessionId, 'search_result');
        console.log(`✅ Search result saved at: ${searchPic}`);
        await search.waitForTimeout(1000); // Wait so human can see the result

        // --- FLOW 2: TRANSFER OWNERSHIP ---
        console.log("🤝 [FLOW 2] Navigating to Transfer Ownership...");
        await nav.openTransferForm();
        console.log("🤝 [FLOW 2] Executing Transfer Form...");
        const transferData = {
            regNo: 'TS09GB1234',
            newOwner: 'Jane Doe',
            transferDate: '2026-06-30'
        };
        await transfer.fillTransferForm(transferData);
        console.log("📸 [FLOW 2] Taking screenshot of Transfer Receipt...");
        const transferPic = await transfer.takeScreenshot(sessionId, 'transfer_receipt');
        console.log(`✅ Transfer receipt saved at: ${transferPic}`);
        
        // We close the receipt modal so we can do the next flow
        await page.click('#receiptModal .close-btn');

        // --- FLOW 3: NEW REGISTRATION ---
        console.log("🧭 [FLOW 3] Navigating to New Vehicle Registration...");
        await nav.openRegistrationForm();

        console.log("📝 [FLOW 3] Executing Registration Data...");
        const fakeVehicleData = {
            owner: 'Jagan Namburi',
            father: 'Mr. Namburi',
            mobile: '9999999999',
            email: 'njagan9381@gmail.com',
            ownerAddress: 'Hyderabad, Telangana',
            class: 'Motorcycle',
            model: 'Royal Enfield Classic 350',
            fuel: 'Petrol',
            color: 'Stealth Black',
            amount: '1500',
            rto: 'AP'
        };
        await reg.fillRegistrationForm(fakeVehicleData);

        console.log("📸 Taking final screenshot of the entire automated pipeline...");
        const screenshotPath = await reg.takeScreenshot(sessionId, 'pipeline_success');
        console.log(`✅ Success! Receipt saved at: ${screenshotPath}`);

    } catch (error) {
        console.error("❌ Automation Failed:", error);
    } finally {
        // 10. Clean up
        console.log("🧹 Closing browser window...");
        await BrowserManager.closeSession(sessionId);
    }
}

// Execute the test!
runVahanTest();
