import express from "express";
import authMiddleware from "../middleware/auth-middleware.js";
import { sendOtpToUser } from "../controllers/auth/sendOtp.js";
import { verfiyEmail } from "../middleware/verifyEmail.js";
import { registerUser } from "../controllers/auth/registerUser.js";
import { loginUser } from "../controllers/auth/loginUser.js";
import { refreshAccessToken } from "../controllers/auth/refreshTokenController.js";
import { getProfile, updateProfile } from "../controllers/auth/profile.js";
import { resetPassword } from "../controllers/auth/resetPassword.js";
import { logoutUser } from "../controllers/auth/logoutUser.js";
import { rateLimit } from 'express-rate-limit';

const router = express.Router();

// Strict Rate Limiter: max 5 requests per 15 minutes for Auth/OTP routes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: { error: 'Too many authentication attempts, please try again after 15 minutes.' }
});
router.post("/sendOtp", authLimiter, sendOtpToUser);
router.post("/register", authLimiter, verfiyEmail, registerUser);
router.post("/login", authLimiter, loginUser);
router.post("/logout", authMiddleware, logoutUser);
router.post("/refresh-token", refreshAccessToken);
router.post("/reset-password", authLimiter, verfiyEmail, resetPassword);
router.get("/profile", authMiddleware, getProfile);
router.patch("/profile", authMiddleware, updateProfile);

export default router;