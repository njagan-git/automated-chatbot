import User from "../../models/user.js"; 
import bcrypt from "bcryptjs";
import generateTokens from "../../utils/generateTokens.js";
import redisClient from "../../config/redis.js";

export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const checkExistingUser = await User.findOne({ email });
    if (checkExistingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists. Please try another email.",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newlyCreatedUser = new User({
      username,
      email,
      password: hashedPassword,
    });
    
    // Generate tokens (newlyCreatedUser._id is already created in memory by Mongoose!)
    const { accessToken, refreshToken } = generateTokens(newlyCreatedUser);

    // Attach the refresh token and do a single database save
    newlyCreatedUser.refreshToken = refreshToken;
    await newlyCreatedUser.save();

    // SUCCESS! Now we can safely delete the OTP record from Redis so it can't be reused.
    if (redisClient) {
        await redisClient.del(`otp_${email}`);
    }
    // Set refresh token in HttpOnly cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully!",
      accessToken,
      user: {
        id: newlyCreatedUser._id,
        name: newlyCreatedUser.username,
        email: newlyCreatedUser.email
      }
    });

  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occurred! Please try again",
    });
  }
};
