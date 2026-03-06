import express from "express"
import auth from "../middleware/authMiddleware.js"
import {Login, Logout, Me, Register} from "../controller/authController.js"

const authrouter = express.Router()

authrouter.post("/login", Login)
authrouter.post("/logout", Logout)
authrouter.get("/me", auth, Me)
authrouter.post("/register", Register)

export default authrouter
