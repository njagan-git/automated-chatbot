import BrowserManager from '../core/BrowserManager.js';
import DigilockerPage from '../pages/DigilockerPage.js';
import readline from 'readline';

// Helper to ask for OTP in the terminal
function askForOtp() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise(resolve => {
        rl.question('\n[ACTION REQUIRED] Please enter the 6-digit OTP sent to your phone: ', (otp) => {
            rl.close();
            resolve(otp);
        });
    });
}

async function runDigilockerTest() {
    console.log("🚀 Starting Real Digilocker Automation...");
    
    // 1. Get the singleton browser session
    const sessionId = 'test_digi_123';
    const page = await BrowserManager.getSession(sessionId);

    // 3. Initialize our Digilocker Page Object
    const digilocker = new DigilockerPage(page);

    try {
        console.log("🌐 Navigating to Digilocker Login...");
        await digilocker.open();

        // 4. Enter Phone Number
        console.log("📱 Entering Phone Number...");
        
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        // NOTE: Enter your REAL phone number here before running!
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        await digilocker.enterPhoneNumber('9985566045'); 

        // 5. HUMAN-IN-THE-LOOP: Ask the developer for the OTP!
        const humanOtp = await askForOtp();
        
        // 6. Submit the OTP back into the browser
        console.log("🔐 Submitting OTP (Looping 6 boxes)...");
        await digilocker.submitOtp(humanOtp);

        // 7. Enter Aadhar Number
        console.log("🪪 Entering Aadhar Number (Stopping before verification)...");
        
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        // NOTE: Enter your REAL Aadhar here before running!
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        await digilocker.enterAadhar('123456789012');

        console.log("✅ Script paused successfully! The browser will stay open for 15 seconds so you can see it.");
        await digilocker.waitForTimeout(15000);
        
    } catch (error) {
        console.error("❌ Automation Failed:", error.message);
        console.error("Call log:\n", error.stack);
    } finally {
        console.log("🧹 Closing browser window...");
        await BrowserManager.closeSession(sessionId);
    }
}

runDigilockerTest();
