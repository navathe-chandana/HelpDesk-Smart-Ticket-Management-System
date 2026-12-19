
import mongoose from "mongoose";
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";

// 1. CREATE TICKET
export const createTicket = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority
    } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required"
      });
    }

    if (title.trim().length < 5 || description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Title must be at least 5 characters and description at least 10"
      });
    }

    const ticket = await Ticket.create({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      createdBy: req.user.id
    });

    return res.status(201).json({
      success: true,
      message: "Ticket created successfully",
      ticket
    });

  } catch (error) {
    console.error("Create ticket error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create ticket"
    });
  }
};


// 2. GET TICKETS WITH SEARCH, FILTER AND PAGINATION
export const getTickets = async (req, res) => {
  try {
    const {
      status,
      priority,
      search,
      page = 1,
      limit = 10
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

    const filter = {};

    // Restrict results based on user role
    if (req.user.role === "Customer") {
      filter.createdBy = req.user.id;
    } else if (req.user.role === "Support Agent") {
      filter.assignedTo = req.user.id;
    }
    // Admin can view all tickets.

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (search?.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } }
      ];
    }

    const total = await Ticket.countDocuments(filter);

    const tickets = await Ticket.find(filter)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    return res.status(200).json({
      success: true,
      count: tickets.length,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      tickets
    });

  } catch (error) {
    console.error("Get tickets error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch tickets"
    });
  }
};


// 3. GET SINGLE TICKET
export const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID"
      });
    }

    const ticket = await Ticket.findById(id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    const isAdmin = req.user.role === "Admin";

    const isOwner =
      ticket.createdBy._id.toString() === req.user.id;

    const isAssignedAgent =
      ticket.assignedTo &&
      ticket.assignedTo._id.toString() === req.user.id;

    if (!isAdmin && !isOwner && !isAssignedAgent) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this ticket"
      });
    }

    return res.status(200).json({
      success: true,
      ticket
    });

  } catch (error) {
    console.error("Get ticket error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch ticket"
    });
  }
};


// 4. UPDATE TICKET
export const updateTicket = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID"
      });
    }

    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    const isAdmin = req.user.role === "Admin";
    const isOwner = ticket.createdBy.toString() === req.user.id;
    const isAssignedAgent =
      ticket.assignedTo?.toString() === req.user.id;

    const updates = req.body;

    // Customer can edit only their own Open tickets.
    if (req.user.role === "Customer") {
      if (!isOwner || ticket.status !== "Open") {
        return res.status(403).json({
          success: false,
          message: "You can edit only your own open tickets"
        });
      }

      const allowedFields = [
        "title",
        "description",
        "category",
        "priority"
      ];

      for (const key of Object.keys(updates)) {
        if (!allowedFields.includes(key)) {
          return res.status(400).json({
            success: false,
            message: `You cannot update ${key}`
          });
        }
      }
    }

    // Support agents can update status of assigned tickets.
    else if (req.user.role === "Support Agent") {
      if (!isAssignedAgent) {
        return res.status(403).json({
          success: false,
          message: "You can update only tickets assigned to you"
        });
      }

      const allowedFields = ["status"];

      for (const key of Object.keys(updates)) {
        if (!allowedFields.includes(key)) {
          return res.status(400).json({
            success: false,
            message: `You cannot update ${key}`
          });
        }
      }
    }

    // Admin can update general ticket fields and status.
    else if (isAdmin) {
      const allowedFields = [
        "title",
        "description",
        "category",
        "priority",
        "status"
      ];

      for (const key of Object.keys(updates)) {
        if (!allowedFields.includes(key)) {
          return res.status(400).json({
            success: false,
            message: `You cannot update ${key} here`
          });
        }
      }
    }

    // Validate update values before saving
    const validFields = {
      title: updates.title?.trim(),
      description: updates.description?.trim(),
      category: ["Technical", "Billing", "Account", "General", "Other"],
      priority: ["Low", "Medium", "High", "Critical"],
      status: ["Open", "In Progress", "Resolved", "Closed"]
    };

    if ("title" in updates) {
      if (!validFields.title || validFields.title.length < 5 || validFields.title.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Title must contain 5 to 100 characters"
        });
      }
      ticket.title = validFields.title;
    }

    if ("description" in updates) {
      if (!validFields.description || validFields.description.length < 10 || validFields.description.length > 2000) {
        return res.status(400).json({
          success: false,
          message: "Description must contain 10 to 2000 characters"
        });
      }
      ticket.description = validFields.description;
    }

    if ("category" in updates) {
      if (!validFields.category.includes(updates.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category"
        });
      }
      ticket.category = updates.category;
    }

    if ("priority" in updates) {
      if (!validFields.priority.includes(updates.priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority"
        });
      }
      ticket.priority = updates.priority;
    }

    if ("status" in updates) {
      if (!validFields.status.includes(updates.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status"
        });
      }
      ticket.status = updates.status;
    }

    await ticket.save();

    return res.status(200).json({
      success: true,
      message: "Ticket updated successfully",
      ticket
    });

  } catch (error) {
    console.error("Update ticket error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update ticket"
    });
  }
};


// 5. ASSIGN TICKET TO SUPPORT AGENT (ADMIN ONLY)
export const assignTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid agent ID"
      });
    }

    const [ticket, agent] = await Promise.all([
      Ticket.findById(id),
      User.findById(agentId)
    ]);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    if (!agent || agent.role !== "Support Agent") {
      return res.status(400).json({
        success: false,
        message: "Selected user is not a Support Agent"
      });
    }

    ticket.assignedTo = agent._id;

    // A newly assigned ticket moves to In Progress.
    if (ticket.status === "Open") {
      ticket.status = "In Progress";
    }

    await ticket.save();

    await ticket.populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      message: "Ticket assigned successfully",
      ticket
    });

  } catch (error) {
    console.error("Assign ticket error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to assign ticket"
    });
  }
};


// 6. DELETE TICKET
export const deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID"
      });
    }

    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    const isAdmin = req.user.role === "Admin";
    const isOwner = ticket.createdBy.toString() === req.user.id;

    if (!isAdmin && !(isOwner && ticket.status === "Open")) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this ticket"
      });
    }

    await ticket.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Ticket deleted successfully"
    });

  } catch (error) {
    console.error("Delete ticket error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete ticket"
    });
  }
};
