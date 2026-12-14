import BasePage from '../../core/BasePage.js';

export default class EidSecurity extends BasePage {
    constructor(page) {
        super(page);
        
        // Locators
        this.captchaInput = '#captchaInput';
        this.verifyBtn = '#verifyCaptchaButton';
        this.captchaTextContainer = '#captchaText'; // The div showing the captcha string
        this.newEidNumber = '#newEIdNumber';
        this.registerSuccessBox = '#registerSuccessBox';
    }

    async solveCaptcha(captchaText) {
        await this.type(this.captchaInput, captchaText);
        
        await this.executeAndWaitForSuccess(
            () => this.click(this.verifyBtn),
            this.registerSuccessBox,
            '#registerErrorBox',
            '#registerErrorMessage'
        );
    }

    async getNewEidNumber() {
        // Wait for the success box to appear
        await this.page.waitForSelector(this.registerSuccessBox, { state: 'visible' });
        // Extract the number
        const element = await this.page.locator(this.newEidNumber);
        return await element.textContent();
    }
    

}
