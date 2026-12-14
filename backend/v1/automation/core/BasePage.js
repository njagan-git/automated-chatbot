import path from 'path';

class BasePage {
    constructor(page) {
        this.page = page;
    }

    async navigate(urlOrPath) {
        // If it's a real website or a direct file URL, just navigate directly!
        if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://') || urlOrPath.startsWith('file:///')) {
            await this.page.goto(urlOrPath, { waitUntil: 'domcontentloaded' });
            return;
        }

        // If it's a local mock portal, convert it to a file URI
        const absolutePath = path.resolve(urlOrPath);
        const fileUri = 'file:///' + absolutePath.replace(/\\/g, '/');
        await this.page.goto(fileUri, { waitUntil: 'domcontentloaded' });
    }

    async type(selector, text) {
        await this.page.waitForSelector(selector, { state: 'visible', timeout: 5000 });
        await this.page.fill(selector, ''); // clear first
        await this.page.type(selector, text, { delay: 50 });
    }

    async click(selector) {
        await this.page.waitForSelector(selector, { state: 'visible', timeout: 5000 });
        await this.page.click(selector);
    }

    async forceClick(selector) {
        // Evaluate javascript to click hidden elements or elements that Playwright visibility checks block
        await this.page.evaluate((sel) => {
            document.querySelector(sel).click();
        }, selector);
    }

    async takeScreenshot(sessionId, stepName, selector = null) {
        let buffer;
        
        // UX OPTIMIZATION: If a specific CSS selector is passed, take a picture of ONLY that box!
        if (selector) {
            buffer = await this.page.locator(selector).screenshot();
        } else {
            // Otherwise, fallback to the massive full page screenshot
            buffer = await this.page.screenshot({ fullPage: true });
        }
        
        // Convert the raw memory buffer directly to a Base64 Data URI string
        // This avoids writing to the hard drive entirely!
        const base64Image = `data:image/png;base64,${buffer.toString('base64')}`;
        return base64Image;
    }

    async executeAndWaitForSuccess(actionFn, successSelector, errorSelector = null, errorTextSelector = null, timeout = 60000) {
        return new Promise(async (resolve, reject) => {
            // Listen for any Javascript alerts 
            const dialogHandler = async dialog => {
                const msg = dialog.message();
                await dialog.accept(); // Dismiss the alert
                reject(new Error(msg)); // Reject the search with the alert's message!
            };
            
            this.page.on('dialog', dialogHandler);

            try {
                // Execute whatever action was passed in (e.g. clicking a button, solving captcha)
                // Timeout Guard: Prevent infinite hanging if the underlying action (like navigation) stalls
                await Promise.race([
                    actionFn(),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Action execution timeout')), 60000))
                ]);
                
                if (errorSelector) {
                    const successPromise = this.page.waitForSelector(successSelector, { state: 'visible', timeout });
                    const errorPromise = this.page.waitForSelector(errorSelector, { state: 'visible', timeout });
                    
                    const result = await Promise.race([
                        successPromise.then(() => 'success'),
                        errorPromise.then(() => 'error')
                    ]);
                    
                    if (result === 'error') {
                        let errMsg = "An error occurred on the page.";
                        if (errorTextSelector) {
                            errMsg = await this.page.locator(errorTextSelector).textContent();
                        }
                        throw new Error(`Portal Error: ${errMsg.trim()}`);
                    }
                } else {
                    // Wait until the success element appears
                    await this.page.waitForSelector(successSelector, { state: 'visible', timeout });
                }
                
                resolve();
            } catch (err) {
                // If it timed out and no dialog was caught, it's a generic error
                if (err.name === 'TimeoutError') {
                    reject(new Error(`Timeout waiting for ${successSelector}. The action might have failed silently.`));
                } else {
                    reject(err);
                }
            } finally {
                this.page.off('dialog', dialogHandler); // Cleanup to prevent memory leaks!
            }
        });
    }

    async waitForTimeout(ms) {
        await this.page.waitForTimeout(ms);
    }
}

export default BasePage;
