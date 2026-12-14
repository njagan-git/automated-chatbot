import BrowserManager from './core/BrowserManager.js';
import EidNavigation from './pages/eid/EidNavigation.js';
import EidSearch from './pages/eid/EidSearch.js';
import { formatAutomationError } from './core/ErrorHandler.js';

export async function searchEid(taskData) {
    const { eidNumber } = taskData;
    
    // We create a one-off session ID for searching
    const currentSessionId = `eid_search_${eidNumber}_${Date.now()}`;

    try {
        const browserManager = BrowserManager;
        const page = await browserManager.getSession(currentSessionId);
        
        const nav = new EidNavigation(page);
        const search = new EidSearch(page);

        console.log(`[${currentSessionId}] Navigating to E-ID Search...`);
        await nav.open();
        await nav.goToSearch();

        console.log(`[${currentSessionId}] Executing Search for E-ID: ${eidNumber}...`);
        await search.searchEid(eidNumber);

        // Take a screenshot of the search results
        const screenshotPath = await search.takeScreenshot(currentSessionId, 'eid_search_results', search.resultsCard);

        // Close the session since this is a 1-step flow
        await browserManager.closeSession(currentSessionId);

        return {
            success: true,
            task: 'eid_search',
            status: 'completed',
            fields: [],
            screenshot: screenshotPath,
            message: 'E-ID Search completed successfully!',
            sessionData: {}
        };

    } catch (error) {
        console.error(`[${currentSessionId}] E-ID Search Error:`, error);
        await BrowserManager.closeSession(currentSessionId).catch(() => {});
        return {
            success: false,
            message: formatAutomationError(error)
        };
    }
}
