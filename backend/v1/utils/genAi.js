import { GoogleGenerativeAI } from '@google/generative-ai';
// Initialize Google AI
export const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);