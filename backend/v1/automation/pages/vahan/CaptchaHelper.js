import BasePage from '../../core/BasePage.js';

export default class CaptchaHelper extends BasePage {
    constructor(page) {
        // We extend BasePage just so we have access to this.click and this.type!
        super(page);
        
        // Universal Captcha Locators
        this.captchaInput = '#captchaInput';
        this.submitCaptchaBtn = '#submitCaptcha'; // Note: In the mock portal, there isn't a dedicated "submit captcha" button, the submit button is usually the form's submit.
        // Wait, looking at the HTML: `<button type="submit" class="btn btn-primary">Search Vehicle</button>`
        // The captcha is submitted when the main form is submitted! So we just need to type it.
    }

    async solve(captchaText) {
        // Just types the captcha into the universal input box!
        await this.type(this.captchaInput, captchaText);
    }
}
