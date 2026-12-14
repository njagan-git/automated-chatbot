import BasePage from '../../core/BasePage.js';

export default class VahanRegistration extends BasePage {
    constructor(page) {
        super(page);
        
        // Form Locators (New Registration)
        this.ownerInput = '#newReg_ownerName';
        this.fatherInput = '#newReg_fatherName';
        this.mobileInput = '#newReg_mobile';
        this.emailInputForm = '#newReg_email';
        this.addressInput = '#newReg_address';
        this.classInput = '#newReg_class';
        this.modelInput = '#newReg_model';
        this.fuelInput = '#newReg_fuel';
        this.colorInput = '#newReg_color';
        this.amountInput = '#newReg_amount';
        this.rtoSelect = '#newReg_rto';
        
        // Required Checkboxes
        this.form20Check = '#newRegModal label:has-text("Form 20")';
        this.form21Check = '#newRegModal label:has-text("Form 21")';
        this.form22Check = '#newRegModal label:has-text("Form 22")';
        this.insuranceCheck = '#newRegModal label:has-text("Valid Insurance")';
        this.ownerIdCheck = '#newRegModal label:has-text("Owner\'s ID")';
        
        // Submit
        this.submitAppBtn = '#newRegModal button:has-text("Submit Application")';
    }

    async fillRegistrationForm(data) {
        // Fill Text/Select Fields
        await this.type(this.ownerInput, data.owner);
        await this.type(this.fatherInput, data.father);
        await this.type(this.mobileInput, data.mobile);
        await this.type(this.emailInputForm, data.email);
        await this.type(this.addressInput, data.ownerAddress);
        await this.type(this.classInput, data.class);
        await this.type(this.modelInput, data.model);
        await this.page.selectOption(this.fuelInput, data.fuel);
        await this.type(this.colorInput, data.color);
        await this.type(this.amountInput, data.amount);
        await this.page.selectOption(this.rtoSelect, data.rto);

        // Click all required checkboxes
        await this.click(this.form20Check);
        await this.click(this.form21Check);
        await this.click(this.form22Check);
        await this.click(this.insuranceCheck);
        await this.click(this.ownerIdCheck);

        // Submit the form
        await this.click(this.submitAppBtn);
        
        // DETERMINISTIC WAIT: Wait strictly for the final success receipt to appear!
        await this.page.waitForSelector('#receiptModal', { state: 'visible' });
    }
}
