import express from "express"
import { homeTarif, TarifOlustur, getRecipeBySlug, saveRecipe, unsaveRecipe, getSavedRecipes, checkIfSaved, pendingRecipes, approveRecipe, deleteRecipe, searchRecipes, getRecipesByCategory, getStats, getRecentRecipes } from "../controller/recipesController.js"
import auth from "../middleware/authMiddleware.js"
import upload from "../middleware/uploadMiddleware.js"

const reciperouter = express.Router()

reciperouter.get("/", homeTarif)
reciperouter.get("/search", searchRecipes)  
reciperouter.get("/stats", getStats) 
reciperouter.get("/recent", getRecentRecipes) 
reciperouter.get("/category/:category", getRecipesByCategory) 
reciperouter.get("/favorites", auth, getSavedRecipes)
reciperouter.post("/create", auth, upload.single("image"), TarifOlustur)

reciperouter.get("/pending", auth, pendingRecipes)
reciperouter.post("/:id/approve", auth, approveRecipe)
reciperouter.post("/:id/delete", auth, deleteRecipe)
reciperouter.delete("/:id", auth, deleteRecipe)

reciperouter.post("/:slug/save", auth, saveRecipe)
reciperouter.post("/:slug/unsave", auth, unsaveRecipe)
reciperouter.get("/:slug/check", auth, checkIfSaved)
reciperouter.get("/:slug", getRecipeBySlug)

export default reciperouter