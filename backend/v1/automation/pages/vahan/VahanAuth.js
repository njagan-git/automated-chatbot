import BasePage from '../../core/BasePage.js';

export default class VahanAuth extends BasePage {
    constructor(page) {
        super(page);
        this.htmlPath = process.env.VAHAN_MOCK_URL || 'https://vahan-mock-portal.vercel.app/';
        // Locators
        this.loginBtn = '#loginBtn';
        this.emailInput = '#loginEmail';
        this.requestOtpBtn = '#sendOtpBtn';
        this.otpInput = '#loginOTP';
        this.verifyOtpBtn = '#verifyOtpBtn';
    }

    async open() {
        await this.navigate(this.htmlPath);
    }

    async requestOtp(email) {
        await this.click(this.loginBtn);
        await this.type(this.emailInput, email);
        await this.click(this.requestOtpBtn);
    }

    async submitOtp(otp) {
        await this.type(this.otpInput, otp);

        await this.executeAndWaitForSuccess(
            async () => { await this.click(this.verifyOtpBtn); },
            '#dashboardSection'
        );
    }
}
