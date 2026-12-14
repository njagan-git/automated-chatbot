import BasePage from '../../core/BasePage.js';

export default class VahanNavigation extends BasePage {
    constructor(page) {
        super(page);
        // Navigation Locators
        this.navSearchBtn = 'text="Know Your Vehicle"';
        this.navServicesBtn = 'text="e-Services"';
        this.navNewRegBtn = 'text="New Vehicle Registration"';
        this.navTransferBtn = 'text="Transfer of Ownership"';
    }

    async openRegistrationForm() {
        await this.click(this.navServicesBtn);
        // Playwright natively waits for the dropdown animation to finish before clicking!
        await this.click(this.navNewRegBtn);
        // DETERMINISTIC WAIT: Wait until the New Registration Modal pops up
        await this.page.waitForSelector('#newRegModal', { state: 'visible' }); 
        //By adding that explicit check at the very end of VahanNavigation, we ensure that
        //  the class completely fulfills its Contract before passing the baton to the next class
    }

    async openTransferForm() {
        // Wait for the result card to appear (assuming a search just happened)
        await this.page.waitForSelector('#resultCard', { state: 'visible' });
        
        // Click the transfer button inside the result card
        await this.page.locator('#resultCard button:has-text("Transfer Ownership")').click();
        
        // DETERMINISTIC WAIT: Wait until Transfer Modal pops up
        await this.page.waitForSelector('#transferModal', { state: 'visible' });
    }
    
    async openSearch() {
        await this.click(this.navSearchBtn);
        // DETERMINISTIC WAIT: Wait until the search card is fully visible
        await this.page.waitForSelector('#searchCard', { state: 'visible' });
    }
}
