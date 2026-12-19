
import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Ticket from "../models/Ticket.js";

// Check whether the logged-in user can access this ticket
const canAccessTicket = (ticket, user) => {
  if (user.role === "Admin") {
    return true;
  }

  if (ticket.createdBy.toString() === user.id) {
    return true;
  }

  if (
    ticket.assignedTo &&
    ticket.assignedTo.toString() === user.id
  ) {
    return true;
  }

  return false;
};


// @desc    Add a comment to a ticket
// @route   POST /api/tickets/:ticketId/comments
// @access  Ticket owner, assigned agent or Admin

export const addComment = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID"
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment message is required"
      });
    }

    if (message.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 2000 characters"
      });
    }

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot comment on this ticket"
      });
    }

    const comment = await Comment.create({
      ticket: ticketId,
      author: req.user.id,
      message: message.trim()
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate("author", "name email role");

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment: populatedComment
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// @desc    Get all comments of a ticket
// @route   GET /api/tickets/:ticketId/comments
// @access  Ticket owner, assigned agent or Admin

export const getComments = async (req, res) => {
  try {
    const { ticketId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID"
      });
    }

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot view this conversation"
      });
    }

    const comments = await Comment.find({ ticket: ticketId })
      .populate("author", "name email role")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: comments.length,
      comments
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
