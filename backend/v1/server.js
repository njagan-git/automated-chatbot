import 'dotenv/config'; // MUST BE VERY FIRST IMPORT
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';
import './config/redis.js'; // Initialize Redis globally on boot
import automationRoutes from './routes/automationRoutes.js';
import brainRoutes from './routes/brainRoutes.js';
import authRoutes from './routes/auth-routes.js';
import { rateLimit } from 'express-rate-limit';

connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin:  process.env.frontend_url ||  'http://localhost:5173', // Must match frontend exactly for credentials
    credentials: true
})); 
app.use(cookieParser());
app.use(express.json()); 


// Global Rate Limiter: max 200 requests per 15 minutes per IP
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    message: { error: 'Too many requests from this IP, please try again later.' }
});
app.use(globalLimiter);

app.use('/v1/api/automation', automationRoutes);
app.use('/v1/api/brain', brainRoutes);
app.use('/v1/api/portal-auth', authRoutes);

// Fix for ES6 Modules __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve the frontend statically so the user doesn't need Live Server
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));

// Start the server
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
