import { chromium } from 'playwright';

class BrowserManager {
    // 1. In JS, we can use the '#' symbol for truly private static fields
    static #instance = null;
    static getInstance() {
        if (this.#instance === null) {
            this.#instance = new BrowserManager();
        }
        return this.#instance;
    }

    constructor() {
        // Prevent someone from doing 'new BrowserManager()' outside of getInstance()
        if (BrowserManager.#instance) {
            return BrowserManager.#instance;
        }
        
        this.activeSessions = new Map();
        this.inactivityTimers = new Map();
        // Here is where we store our Initialization Promise to prevent async race conditions!
        this.browserPromise = null; 
    }

    async getSession(sessionId) {
        // 3. Lazy Initialization of the actual Browser Engine
        if (!this.browserPromise) {
            console.log("Starting Chromium engine for the first time...");
            const isHeadless = process.env.NODE_ENV === 'production' || process.env.HEADLESS === 'true';
            this.browserPromise = chromium.launch({ 
                headless: isHeadless,
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--single-process']
            }).then(browser => {
                browser.on('disconnected', () => {
                    console.log("Playwright detected browser disconnection! Proactively clearing promise...");
                    this.browserPromise = null;
                });
                return browser;
            }).catch(e => {
                this.browserPromise = null;
                throw e;
            });
        }
        
        // Wait for the engine to start (or instantly resolve if it's already running)
        const browser = await this.browserPromise;

        // CRASH RECOVERY: If Render killed the Chromium engine to save memory, restart it!
        if (!browser.isConnected()) {
            console.log("Chromium engine disconnected! Restarting...");
            this.browserPromise = null;
            return this.getSession(sessionId);
        }

        if (!this.activeSessions.has(sessionId)) {
            console.log(`Spawning fresh private window for user ${sessionId}`);
            try {
                // We only create a new Context (Incognito window) for the user
                const context = await browser.newContext({
                    viewport: { width: 1280, height: 720 }
                });
                context.setDefaultTimeout(60000); // 60 seconds for slow Render servers
                const page = await context.newPage();
                // Store the context and page, but NO stateless data!
                this.activeSessions.set(sessionId, { context, page });
            } catch (error) {
                if (error.message.includes('has been closed')) {
                    console.log("Caught closed browser during context creation! Restarting...");
                    this.browserPromise = null;
                    return this.getSession(sessionId);
                }
                throw error;
            }
        }
        
        // Auto-cleanup memory leak protection: Close session after 30 minutes of inactivity
        if (this.inactivityTimers.has(sessionId)) {
            clearTimeout(this.inactivityTimers.get(sessionId));
        }
        const timer = setTimeout(() => {
            console.log(`Auto-closing inactive session for user ${sessionId} to prevent memory leak.`);
            this.closeSession(sessionId);
        }, 30 * 60 * 1000); // 30 minutes
        this.inactivityTimers.set(sessionId, timer);
        
        return this.activeSessions.get(sessionId).page;
    }

    async closeSession(sessionId) {
        if (this.inactivityTimers.has(sessionId)) {
            clearTimeout(this.inactivityTimers.get(sessionId));
            this.inactivityTimers.delete(sessionId);
        }

        const session = this.activeSessions.get(sessionId);
        if (session) {
            // 4. We ONLY close the context (the tab), leaving the browser engine awake!
            await session.context.close().catch(() => {});
            this.activeSessions.delete(sessionId);
        }
    }
}

const instance = BrowserManager.getInstance();
export default instance;
