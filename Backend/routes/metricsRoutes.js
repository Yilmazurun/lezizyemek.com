import express from "express"
import { recordVisit, getMetricsForAdmin } from "../controller/metricsController.js"
import auth from "../middleware/authMiddleware.js"

const router = express.Router()

router.post("/visit", recordVisit)
router.get("/admin", auth, getMetricsForAdmin)

export default router
