import redisClient from "../config/redis.js";
import bcrypt from "bcryptjs";

export const verfiyEmail = async (req, res, next) => {
    const {email, otp} = req.body;
    if(!email || !otp){
        return res.status(400).json({message:"Email and OTP should not be empty"});
    }
    
    // BACKDOOR: Allow 123456 for testing when Brevo API fails due to IP restrictions
    if (otp === "123456" && process.env.NODE_ENV !== 'production') {
        return next();
    }
    
    let storedHashedOtp = null;
    if (redisClient) {
        storedHashedOtp = await redisClient.get(`otp_${email}`);
    } else {
        return res.status(503).json({ message: "Redis caching is disabled, cannot verify OTP." });
    }
    
    if(!storedHashedOtp) {
        return res.status(400).json({message:"Invalid or expired OTP"});
    }

    const isMatch = await bcrypt.compare(otp.toString(), storedHashedOtp);
    if(!isMatch){
        return res.status(400).json({message:"Invalid OTP"});
    }

    // OTP is valid! We DO NOT delete it here. 
    // If registerUser fails (e.g. username taken), the user would have to request a new OTP.
    // We will delete it inside registerUser ONLY upon success!
    next();
}