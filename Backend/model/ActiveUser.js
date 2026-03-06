import mongoose from "mongoose"

const ActiveUserSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  lastSeen: { type: Date, default: Date.now },
  ip: { type: String }
})

export default mongoose.model("ActiveUser", ActiveUserSchema)
