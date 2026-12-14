import BasePage from '../../core/BasePage.js';

export default class VahanTransfer extends BasePage {
    constructor(page) {
        super(page);
        
        // Transfer Form Locators
        this.newOwnerInput = '#trans_newOwner';
        this.newFatherInput = '#trans_newFather';
        this.newMobileInput = '#trans_newMobile';
        this.newEmailInput = '#trans_newEmail';
        this.newAddressInput = '#trans_newAddress';
        this.saleAmtInput = '#trans_amount';
        this.saleDateInput = '#trans_date';
        
        // Required Checkboxes
        this.form29Check = '#transferModal label:has-text("Form 29 & 30")';
        this.rcCheck = '#transferModal label:has-text("Original RC")';
        this.insuranceCheck = '#transferModal label:has-text("Valid Insurance")';
        this.addressProofCheck = '#transferModal label:has-text("Address Proof")';
        
        this.submitTransferBtn = '#transferForm button[type="submit"]';
    }

    async fillTransferForm(data) {
        await this.type(this.newOwnerInput, data.newOwner);
        await this.type(this.newFatherInput, data.newFather || 'Not Provided');
        if (data.newMobile) await this.type(this.newMobileInput, data.newMobile);
        if (data.newEmail) await this.type(this.newEmailInput, data.newEmail);
        if (data.newAddress) await this.type(this.newAddressInput, data.newAddress);
        await this.type(this.saleAmtInput, data.saleAmt || '50000');
        await this.type(this.saleDateInput, data.saleDate);
        
        // Click required checkboxes
        await this.click(this.form29Check);
        await this.click(this.rcCheck);
        await this.click(this.insuranceCheck);
        await this.click(this.addressProofCheck);
        
        // Submit and wait for the Success Receipt!
        await this.executeAndWaitForSuccess(
            async () => { await this.click(this.submitTransferBtn); },
            '#receiptModal'
        );
    }
    
}
