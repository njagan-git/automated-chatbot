import PortalUser from "../../models/user.js";
import redisClient from "../../config/redis.js";
import bcrypt from "bcryptjs";

export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({ success: false, message: "Please provide email, OTP, and new password" });
        }
        
        // 1. Find the user
        const user = await PortalUser.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // 2. Hash the new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        // 3. Delete the OTP from Redis so it cannot be reused
        await redisClient.del(`otp_${email}`);

        res.status(200).json({ success: true, message: "Password reset successfully! You can now log in." });

    } catch (error) {
        console.error("Reset Password Error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
