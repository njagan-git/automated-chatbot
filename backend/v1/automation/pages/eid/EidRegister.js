import BasePage from '../../core/BasePage.js';

export default class EidRegister extends BasePage {
    constructor(page) {
        super(page);
        
        // Locators
        this.nameInput = '#reg-name';
        this.dobInput = '#reg-dob';
        this.genderSelect = '#reg-gender';
        this.phoneInput = '#reg-phone';
        this.addressInput = '#reg-address';
        this.registerBtn = '#registerButton';
    }

    async fillRegistrationForm(details) {
        await this.type(this.nameInput, details.name);
        await this.type(this.dobInput, details.dob);
        // Robust gender mapping
        let genderVal = 'Other';
        const g = details.gender.toLowerCase();
        if (g.startsWith('m')) genderVal = 'Male';
        if (g.startsWith('f')) genderVal = 'Female';
        await this.page.selectOption(this.genderSelect, genderVal);
        await this.type(this.phoneInput, details.phone);
        await this.type(this.addressInput, details.address);
        
        // Click to proceed to security check (Captcha)
        await this.click(this.registerBtn);
        
        // Wait for captcha view to become active
        await this.page.waitForSelector('#captchaView.active', { state: 'visible' });
    }
}
