import dotenv from "dotenv"
dotenv.config()

import connectDB from "../config/db.js"
import User from "../model/User.js"
import bcrypt from "bcryptjs"

const [, , email, name = "Admin", password] = process.argv

if (!email || !password) {
  console.error("Usage: node scripts/createAdmin.js <email> [name] <password>")
  process.exit(1)
}

const run = async () => {
  try {
    await connectDB()

    const hashed = await bcrypt.hash(password, 10)

    const existing = await User.findOne({ email })
    if (existing) {
      existing.name = name
      existing.password = hashed
      existing.isAdmin = true
      await existing.save()
      console.log(`Updated existing user ${email} as admin`)
    } else {
      await User.create({ name, email, password: hashed, isAdmin: true })
      console.log(`Created new admin user ${email}`)
    }

    process.exit(0)
  } catch (err) {
    console.error("Error creating admin:", err)
    process.exit(1)
  }
}

run()
