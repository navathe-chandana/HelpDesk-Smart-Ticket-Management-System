
import express from "express";

import {
  addComment,
  getComments
} from "../controllers/commentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Every comment route requires login
router.use(protect);

// Add a comment
router.post("/:ticketId/comments", addComment);

// Get ticket conversation
router.get("/:ticketId/comments", getComments);

export default router;
