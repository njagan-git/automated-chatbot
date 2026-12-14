import fs from 'fs/promises'; 

export const convertImageToBase64 = async (imagePath) => { 
    try {
        const imageBuffer = await fs.readFile(imagePath);
        const base64String = `data:image/png;base64,${imageBuffer.toString('base64')}`;
        
        // delete AFTER you've successfully converted and have the string
        await fs.unlink(imagePath);
        
        return base64String;
    } catch (error) {
        return null; 
    }
};