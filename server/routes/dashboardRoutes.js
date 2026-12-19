
import express from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All dashboard requests require authentication
router.get("/", protect, getDashboardStats);

export default router;
