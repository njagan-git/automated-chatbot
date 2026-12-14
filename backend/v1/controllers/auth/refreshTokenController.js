import User from "../../models/user.js";
import jwt from "jsonwebtoken";
import generateTokens from "../../utils/generateTokens.js";

export const refreshAccessToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({ success: false, message: "Refresh token is missing" });
        }

        // Verify the token
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

        // Find the user and verify the token matches the one in the DB
        const user = await User.findById(decoded.user.id);
        
        if (!user) {
            return res.status(401).json({ success: false, message: "User not found" });
        }

        if (user.refreshToken !== refreshToken) {
            return res.status(403).json({ success: false, message: "Refresh token has been revoked or is invalid" });
        }

        // Token is valid and matches DB! Generate a new set of tokens.
        const tokens = generateTokens(user);

        // Update the new refresh token in the database
        user.refreshToken = tokens.refreshToken;
        await user.save();

        // Set new refresh token in HttpOnly cookie
        res.cookie('refreshToken', tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'none',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.status(200).json({
            success: true,
            message: "Tokens refreshed successfully",
            accessToken: tokens.accessToken
        });

    } catch (error) {
        console.error(error);
        return res.status(403).json({ success: false, message: "Invalid or expired refresh token" });
    }
};
