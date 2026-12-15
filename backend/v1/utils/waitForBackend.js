
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function waitForBackend(url, timeout = 120000) {
    if (!url) {
        throw new Error('Mock backend URL is not configured');
    }

    const deadline = Date.now() + timeout;

    console.log(`[Readiness] Checking ${url}`);

    while (Date.now() < deadline) {
        try {
            const response = await fetch(url, {
                method: 'GET',
                signal: AbortSignal.timeout(
                    Math.min(15000, deadline - Date.now())
                ),
                redirect: 'error'
            });

            const body = await response.text();

            const isExpress = response.headers
                .get('x-powered-by') === 'Express';

            if (
                response.status === 404 &&
                isExpress &&
                body.includes('Cannot GET /')
            ) {
                console.log(`[Readiness] Backend is ready: ${url}`);
                return;
            }

        } catch (error) {
            console.log(`[Readiness] Waiting: ${error.message}`);
        }

        const remaining = deadline - Date.now();

        if (remaining > 0) {
            await sleep(Math.min(3000, remaining));
        }
    }

    throw new Error(
        'Mock backend is unavailable. Please try again shortly.'
    );
}
