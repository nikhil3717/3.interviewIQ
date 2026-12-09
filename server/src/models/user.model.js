
import mongoose, { Types } from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true

  },
  email: {
    type: String,
    unique: true,
    required: true
  },
  credits: {
    type: Number,
    default: 100
  }
}, { timestamps: true })

const UserModel = mongoose.model("User", userSchema)

export default UserModel