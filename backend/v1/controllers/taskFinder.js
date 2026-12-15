import { genAI } from '../utils/genAi.js';
import { aiPrompt } from '../utils/prompts.js';

export const taskFinder = async (req, res) => {
    try {
        const model = genAI.getGenerativeModel({ 
            model: "gemini-3.1-flash-lite",
            generationConfig: { responseMimeType: "application/json" }
        });
        
        const userInput = req.body.text;
        if (!userInput) {
            return res.status(400).json({ msg: 'No text provided' });
        }

        const fullPrompt = aiPrompt + `\nUser: "${userInput}"`;

        // Timeout Guard: Prevent infinite hanging if Gemini is slow or rate-limited
        const result = await Promise.race([
            model.generateContent(fullPrompt),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Gemini API Timeout')), 30000))
        ]);
        const responseText = await result.response.text();
        
        let jsonResponse;
        try {
            jsonResponse = JSON.parse(responseText);
        } catch (parseError) {
            console.error('Failed to parse Gemini response as JSON:', responseText);
            return res.status(500).json({ 
                task: 'unknown',
                status: 'requires_input',
                message: 'AI returned an invalid format. Please try again.',
                fields: [],
                sessionData: {}
            });
        }
        
        console.log(' AI Brain Processed:');
        console.log('   Input:', userInput);
        console.log('   Output:', jsonResponse);
        
        res.json(jsonResponse);

    } catch (error) {
        console.error('AI Brain Error:', error.message);
        res.status(500).json({ 
            task: 'unknown',
            status: 'requires_input',
            message: `Sorry, my AI brain had an error: ${error.message}. Please try again.`,
            fields: [],
            sessionData: {},
            errorDetail: error.message
        });
    }
};
