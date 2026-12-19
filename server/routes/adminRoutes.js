import express from "express";

import {
  createAgent,
  getAgents,
  getUsers
} from "../controllers/adminController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All admin routes require authentication and Admin role
router.use(protect);
router.use(authorizeRoles("Admin"));

router.post("/agents", createAgent);
router.get("/agents", getAgents);
router.get("/users", getUsers);

export default router;