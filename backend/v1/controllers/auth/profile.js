import PortalUser from "../../models/user.js";

export const getProfile = async (req, res) => {
    try {
        // req.user is attached by authMiddleware.js
        const user = await PortalUser.findById(req.user.id).select("-password -refreshToken");
        
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error("Profile Fetch Error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};


export const updateProfile = async (req, res) => {
    try {
        const { username, phoneno, gender, address } = req.body;

        // Build the update object dynamically so we only update provided fields
        const profileFields = {};
        if (username) profileFields.username = username;
        if (phoneno) profileFields.phoneno = phoneno;
        if (gender) profileFields.gender = gender;
        if (address) profileFields.address = address;

        // Find by ID and update, return the new document, strip the password
        const updatedUser = await PortalUser.findByIdAndUpdate(
            req.user.id,
            { $set: profileFields },
            { new: true, runValidators: true }
        ).select("-password -refreshToken");

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.status(200).json({ success: true, data: updatedUser, message: "Profile updated successfully" });
    } catch (error) {
        console.error("Profile Update Error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
