
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";

// @desc    Get dashboard statistics based on logged-in user's role
// @route   GET /api/dashboard
// @access  Authenticated users

export const getDashboardStats = async (req, res) => {
  try {
    const { id, role } = req.user;

    // ADMIN DASHBOARD
    if (role === "Admin") {
      const [
        totalTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        closedTickets,
        criticalTickets,
        totalCustomers,
        totalAgents,
        statusStats,
        priorityStats,
        agentWorkload,
        recentTickets
      ] = await Promise.all([
        Ticket.countDocuments(),

        Ticket.countDocuments({ status: "Open" }),

        Ticket.countDocuments({ status: "In Progress" }),

        Ticket.countDocuments({ status: "Resolved" }),

        Ticket.countDocuments({ status: "Closed" }),

        Ticket.countDocuments({ priority: "Critical" }),

        User.countDocuments({ role: "Customer" }),

        User.countDocuments({ role: "Support Agent" }),

        Ticket.aggregate([
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 }
            }
          }
        ]),

        Ticket.aggregate([
          {
            $group: {
              _id: "$priority",
              count: { $sum: 1 }
            }
          }
        ]),

        Ticket.aggregate([
          {
            $match: {
              assignedTo: { $ne: null }
            }
          },
          {
            $group: {
              _id: "$assignedTo",
              totalAssigned: { $sum: 1 },
              openTickets: {
                $sum: {
                  $cond: [{ $eq: ["$status", "Open"] }, 1, 0]
                }
              },
              inProgressTickets: {
                $sum: {
                  $cond: [{ $eq: ["$status", "In Progress"] }, 1, 0]
                }
              },
              resolvedTickets: {
                $sum: {
                  $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0]
                }
              }
            }
          },
          {
            $lookup: {
              from: "users",
              localField: "_id",
              foreignField: "_id",
              as: "agent"
            }
          },
          {
            $unwind: "$agent"
          },
          {
            $project: {
              _id: 0,
              agentId: "$agent._id",
              name: "$agent.name",
              email: "$agent.email",
              totalAssigned: 1,
              openTickets: 1,
              inProgressTickets: 1,
              resolvedTickets: 1
            }
          }
        ]),

        Ticket.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .populate("createdBy", "name email")
          .populate("assignedTo", "name email")
      ]);

      return res.status(200).json({
        success: true,
        role: "Admin",
        stats: {
          totalTickets,
          openTickets,
          inProgressTickets,
          resolvedTickets,
          closedTickets,
          criticalTickets,
          totalCustomers,
          totalAgents
        },
        charts: {
          statusStats,
          priorityStats
        },
        agentWorkload,
        recentTickets
      });
    }

    // SUPPORT AGENT DASHBOARD
    if (role === "Support Agent") {
      const filter = { assignedTo: id };

      const [
        totalAssigned,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        closedTickets,
        recentTickets
      ] = await Promise.all([
        Ticket.countDocuments(filter),

        Ticket.countDocuments({
          ...filter,
          status: "Open"
        }),

        Ticket.countDocuments({
          ...filter,
          status: "In Progress"
        }),

        Ticket.countDocuments({
          ...filter,
          status: "Resolved"
        }),

        Ticket.countDocuments({
          ...filter,
          status: "Closed"
        }),

        Ticket.find(filter)
          .sort({ updatedAt: -1 })
          .limit(5)
          .populate("createdBy", "name email")
      ]);

      return res.status(200).json({
        success: true,
        role: "Support Agent",
        stats: {
          totalAssigned,
          openTickets,
          inProgressTickets,
          resolvedTickets,
          closedTickets
        },
        recentTickets
      });
    }

    // CUSTOMER DASHBOARD
    if (role === "Customer") {
      const filter = { createdBy: id };

      const [
        totalTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        closedTickets,
        recentTickets
      ] = await Promise.all([
        Ticket.countDocuments(filter),

        Ticket.countDocuments({
          ...filter,
          status: "Open"
        }),

        Ticket.countDocuments({
          ...filter,
          status: "In Progress"
        }),

        Ticket.countDocuments({
          ...filter,
          status: "Resolved"
        }),

        Ticket.countDocuments({
          ...filter,
          status: "Closed"
        }),

        Ticket.find(filter)
          .sort({ createdAt: -1 })
          .limit(5)
          .populate("assignedTo", "name email")
      ]);

      return res.status(200).json({
        success: true,
        role: "Customer",
        stats: {
          totalTickets,
          openTickets,
          inProgressTickets,
          resolvedTickets,
          closedTickets
        },
        recentTickets
      });
    }

    return res.status(403).json({
      success: false,
      message: "Unsupported user role"
    });

  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard statistics"
    });
  }
};
