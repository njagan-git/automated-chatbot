import BasePage from '../../core/BasePage.js';

export default class EidNavigation extends BasePage {
    constructor(page) {
        super(page);
        
        // Use the direct local file path so we don't need a frontend server running
        this.url = process.env.EID_MOCK_URL || 'https://mock-eid-portal.vercel.app/';
        
        // Locators
        this.navRegister = '#navRegister';
        this.mainRegisterBtn = '#mainRegisterButton';
        this.navSearch = '#navSearch';
    }

    async open() {
        await this.navigate(this.url);
        // Wait for the home view to be active
        await this.page.waitForSelector('#homeView.active', { state: 'visible', timeout: 10000 });
    }

    async goToRegister() {
        // Can click either the nav button or main button
        await this.forceClick(this.mainRegisterBtn);
        // Wait for register view to become active
        await this.page.waitForSelector('#registerView.active', { state: 'visible' });
    }

    async goToSearch() {
        // Since it's in a dropdown in the UI, we evaluate a click since the mock might not require hover for automation
        await this.forceClick(this.navSearch);
        // Wait for search view to become active
        await this.page.waitForSelector('#searchView.active', { state: 'visible' });
    }
}
