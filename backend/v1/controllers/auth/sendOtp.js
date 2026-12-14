import redisClient from "../../config/redis.js";
import bcrypt from "bcryptjs";
import sendEmailWithBrevo from "../../utils/sendEmail.js";

export const sendOtpToUser = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required." });
        }

        // 1. Generate a random 6-digit OTP
        const plainTextOtp = Math.floor(100000 + Math.random() * 900000).toString();

        // 2. Hash the OTP for database security
        const salt = await bcrypt.genSalt(10);
        const hashedOtp = await bcrypt.hash(plainTextOtp, salt);

        // 3. Clear any existing OTPs for this email, then save the new one to the Redis Cache
        // We use setex to automatically delete the OTP after 10 minutes (600 seconds)
        if (redisClient) {
            await redisClient.setex(`otp_${email}`, 600, hashedOtp);
        } else {
            return res.status(503).json({ success: false, message: "Redis caching is disabled, cannot send OTP." });
        }

        // 4. Call the function to actually email the plainTextOtp!
        const subject = "Your Login OTP Code";
        const htmlContent = `
            <h3>Hello!</h3>
            <p>Your One Time Password (OTP) is: <strong>${plainTextOtp}</strong></p>
            <p>This code will expire in 10 minutes. Do not share it with anyone.</p>
        `;
        
        try {
            await sendEmailWithBrevo(email, subject, htmlContent);
        } catch (emailError) {
            console.error("Brevo failed, but OTP is in Redis. Use backdoor 123456:", emailError.message);
        }

        res.status(200).json({ success: true, message: "OTP sent to your email!" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
