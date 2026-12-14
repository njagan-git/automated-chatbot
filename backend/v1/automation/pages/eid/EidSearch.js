import BasePage from '../../core/BasePage.js';

export default class EidSearch extends BasePage {
    constructor(page) {
        super(page);
        
        // Locators
        this.eidInput = '#eid-number-search';
        this.searchBtn = '#searchButton';
        this.resultsCard = '#resultsCard';
    }

    async searchEid(eidNumber) {
        await this.type(this.eidInput, eidNumber);
        
        await this.executeAndWaitForSuccess(
            () => this.click(this.searchBtn),
            this.resultsCard,
            '#searchErrorBox',
            '#searchErrorMessage'
        );
    }
}
