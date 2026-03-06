import "./config/env.js";
import express from "express";
import connectDB from "./config/db.js";
import recipesrouter from "./routes/recipeRoutes.js";
import cors from "cors";
import cookieParser from "cookie-parser"
import authrouter from "./routes/authRouter.js";
import metricsRouter from "./routes/metricsRoutes.js";
import sitemapRouter from "./routes/sitemapRouter.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(cookieParser()) //cookie okuma için

// backend frontend bağlantısı
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true //cookie
}));

//body parser için
app.use(express.json());

// artık claudinary'e gidiyor ama sonrası için kalsın
app.use("/images", express.static(path.join(__dirname, "public/images")));

app.use("/api/recipes",recipesrouter)
app.use("/auth",authrouter)
app.use("/api/metrics", metricsRouter)
app.use("/", sitemapRouter)


// MongoDB'ye bağlan
connectDB();
app.listen(3000,()=>{
    console.log("Sunucu çalıştı")
})