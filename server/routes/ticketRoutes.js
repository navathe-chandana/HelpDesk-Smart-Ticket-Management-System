
import express from "express";

import {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  assignTicket,
  deleteTicket
} from "../controllers/ticketController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All ticket routes require authentication
router.use(protect);

// Create a ticket: Customers only
router.post(
  "/",
  authorizeRoles("Customer"),
  createTicket
);

// Get tickets based on logged-in user's role
router.get("/", getTickets);

// Get one ticket
router.get("/:id", getTicketById);

// Update ticket according to role
router.put("/:id", updateTicket);

// Assign a ticket: Admin only
router.patch(
  "/:id/assign",
  authorizeRoles("Admin"),
  assignTicket
);

// Delete ticket: Controller checks ownership
router.delete("/:id", deleteTicket);

export default router;
