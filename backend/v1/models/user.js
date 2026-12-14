import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    phoneno: {
      type: String, 
    },
    gender: {
        type :String,
    },
    address: {
        type:String,
    },
    refreshToken: {
        type: String,
        default: null
    }
  },
  { timestamps: true }
);

// We are registering this model as "PortalUser" to avoid conflicts
export default mongoose.model("PortalUser", UserSchema);
