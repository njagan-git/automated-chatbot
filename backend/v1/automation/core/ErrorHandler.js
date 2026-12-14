export function formatAutomationError(error) {
    let cleanMessage = error.message.replace(/\u001b\[[0-9;]*m/g, ''); // Remove ANSI escape codes
    
    if (cleanMessage.includes('Timeout waiting for')) {
        cleanMessage = "The process timed out while waiting for a required element to appear on the screen.";
    } else if (cleanMessage.includes('Timeout') || cleanMessage.includes('waitForSelector')) {
        cleanMessage = "The process timed out while interacting with the portal.";
    } else if (cleanMessage.includes('ERR_FILE_NOT_FOUND') || cleanMessage.includes('ERR_CONNECTION_REFUSED')) {
        cleanMessage = "The government portal is currently unreachable or offline.";
    } else if (cleanMessage.includes('Navigation failed') || cleanMessage.includes('net::')) {
        cleanMessage = "There was a network error while connecting to the portal.";
    } else {
        // Just take the first line of the stack trace or error message
        cleanMessage = cleanMessage.split('\n')[0];
    }
    
    return cleanMessage;
}
