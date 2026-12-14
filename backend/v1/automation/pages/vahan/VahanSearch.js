import BasePage from '../../core/BasePage.js';
import CaptchaHelper from './CaptchaHelper.js';

export default class VahanSearch extends BasePage {
    constructor(page) {
        super(page);
        
        // Locators
        this.regNoInput = '#regNumber';
        this.stateSelect = '#stateSelect';
        this.searchBtn = '#vehicleSearchForm button[type="submit"]'; // Search Vehicle Button
        
        // COMPOSITION: We inject the CaptchaHelper tool into this class!
        this.captchaTool = new CaptchaHelper(page);
    }

    async fillDetails(regNo, stateCode) {
        await this.type(this.regNoInput, regNo.toUpperCase());
        await this.page.selectOption(this.stateSelect, stateCode.toUpperCase());
    }

    async submitSearch(captchaText) {
        await this.executeAndWaitForSuccess(
            async () => {
                // We use our helper tool to solve the captcha!
                await this.captchaTool.solve(captchaText);
                // Click search
                await this.click(this.searchBtn);
            },
            '#resultCard'
        );
    }
}
