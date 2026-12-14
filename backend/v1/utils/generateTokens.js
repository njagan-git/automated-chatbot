import jwt from "jsonwebtoken";

const generateTokens = (user) => {
    // Payload for both tokens
    const payload = {
        user: {
            id: user._id,
            email: user.email,
            name: user.username
        }
    };

    // Generate Access Token (expires in 15 minutes)
    const accessToken = jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );

    // Generate Refresh Token (expires in 7 days)
    const refreshToken = jwt.sign(
        payload,
        process.env.REFRESH_TOKEN_SECRET , 
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
};

export default generateTokens;
