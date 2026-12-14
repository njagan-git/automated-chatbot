import BasePage from '../core/BasePage.js';

export default class DigilockerPage extends BasePage {
    constructor(page) {
        super(page);
        
        // --- URLs ---
        this.homeUrl = 'https://www.digilocker.gov.in/';
        this.loginUrl = 'https://www.digilocker.gov.in/web/login';
        
        // --- Locators (PLACEHOLDERS) ---
        // Locators (From live DOM inspection!)
        this.mobileInput = '#mobile';
        this.nextBtn = 'button#button';
        
        this.otpInputBoxes = '.verifyOtp input'; // The 6 individual boxes
        this.submitOtpBtn = '#verifyButton';
        
        this.aadharInput = '#uid_i';
        this.verifyAadharBtn = '/* PLACEHOLDER_VERIFY_AADHAR_BTN */'; // Stopping here anyway as requested
    }

    // 1. Open the Login Page directly
    async open() {
        // Since we know the href is /web/login from your screenshot, we can just navigate directly!
        await this.navigate(this.loginUrl);
    }

    // 2. Enter Phone Number
    async enterPhoneNumber(mobile) {
        await this.type(this.mobileInput, mobile);
        await this.click(this.nextBtn);
        // Wait for network request to send OTP
        await this.waitForTimeout(1000); 
    }

    // 3. Submit OTP
    async submitOtp(otp) {
        // Digilocker uses 6 separate input boxes for the OTP!
        // We have to type each digit one by one into its corresponding box.
        const boxes = this.page.locator(this.otpInputBoxes);
        
        for (let i = 0; i < otp.length; i++) {
            await boxes.nth(i).fill(otp[i]);
            await this.waitForTimeout(100); // Slight human delay between digits
        }

        await this.click(this.submitOtpBtn);
        await this.waitForTimeout(2000); // Wait for login redirect
    }

    // 4. Enter Aadhar Number
    async enterAadhar(aadhar) {
        await this.type(this.aadharInput, aadhar);
        // We stop here as per your request! We won't click Verify.
    }
}
