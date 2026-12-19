
import User from "../models/User.js";

// @desc    Create a Support Agent
// @route   POST /api/admin/agents
// @access  Admin only

export const createAgent = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    if (name.trim().length < 2 || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters and password at least 8"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "A user with this email already exists"
      });
    }

    const agent = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "Support Agent"
    });

    res.status(201).json({
      success: true,
      message: "Support Agent created successfully",
      agent: {
        id: agent._id,
        name: agent.name,
        email: agent.email,
        role: agent.role
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// @desc    Get all Support Agents
// @route   GET /api/admin/agents
// @access  Admin only

export const getAgents = async (req, res) => {
  try {
    const agents = await User.find({
      role: "Support Agent"
    }).select("name email role createdAt");

    res.status(200).json({
      success: true,
      count: agents.length,
      agents
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
// Get all registered users with search and role filters
export const getUsers = async (req, res) => {
    try {
      const { search = "", role = "" } = req.query;
  
      const filter = {};
  
      // Filter by role when provided
      if (role && ["Customer", "Support Agent", "Admin"].includes(role)) {
        filter.role = role;
      }
  
      // Search by name or email
      if (search.trim()) {
        const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  
        filter.$or = [
          { name: { $regex: escapedSearch, $options: "i" } },
          { email: { $regex: escapedSearch, $options: "i" } }
        ];
      }
  
      const users = await User.find(filter)
        .select("name email role createdAt")
        .sort({ createdAt: -1 });
  
      return res.status(200).json({
        success: true,
        count: users.length,
        users
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Unable to fetch users.",
        error: error.message
      });
    }
  };