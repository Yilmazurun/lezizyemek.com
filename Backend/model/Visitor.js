import mongoose from "mongoose"

const VisitorSchema = new mongoose.Schema({
  ip: { type: String, required: true, unique: true },
  firstSeen: { type: Date, default: Date.now },
  lastSeen: { type: Date, default: Date.now }
})

export default mongoose.model("Visitor", VisitorSchema)
