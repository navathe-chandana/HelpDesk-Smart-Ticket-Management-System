
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  LogOut,
  Headset,
  RefreshCw,
  Users
} from "lucide-react";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/dashboard");
      setStats(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Supports both the top-level stats and Admin aggregation response.
  const getStatusCount = (status) => {
    const key = status.toLowerCase();

    const topLevelValue = stats?.[key];

    if (typeof topLevelValue === "number") {
      return topLevelValue;
    }

    const statusItem = stats?.statusStats?.find(
      (item) => item._id === status
    );

    return statusItem?.count ?? 0;
  };

  const cards = [
    {
      title: "Total Tickets",
      value: stats?.totalTickets ?? stats?.totalAssigned ?? 0,
      icon: Ticket,
      color: "blue"
    },
    {
      title: "Open Tickets",
      value: getStatusCount("Open"),
      icon: AlertCircle,
      color: "orange"
    },
    {
      title: "In Progress",
      value: getStatusCount("In Progress"),
      icon: Clock,
      color: "purple"
    },
    {
      title: "Resolved",
      value: getStatusCount("Resolved"),
      icon: CheckCircle,
      color: "green"
    }
  ];

  return (
    <div className="dashboard-page">

      {/* Header */}
      <header className="dashboard-header">
        <div className="brand">
          <Headset size={27} />
          <span>HelpDesk</span>
        </div>

        <div className="header-user">

          <button
            className="refresh-button"
            onClick={() => navigate("/tickets")}
          >
            <Ticket size={16} />
            Tickets
          </button>
          {user?.role === "Admin" && (
  <button
    className="refresh-button"
    onClick={() => navigate("/users")}
  >
    <Users size={16} />
    Manage Users
  </button>
)}

          {user?.role === "Admin" && (
            <button
              className="refresh-button"
              onClick={() => navigate("/admin")}
            >
              <Users size={16} />
              Manage Agents
            </button>
          )}

          <div>
            <strong>{user?.name}</strong>
            <small>{user?.role}</small>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>
      </header>

      {/* Dashboard Content */}
      <main className="dashboard-content">

        <div className="welcome-section">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome back, {user?.name}! Here's your support overview.
            </p>
          </div>

          <button
            className="refresh-button"
            onClick={fetchDashboard}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="dashboard-message">
            Loading dashboard...
          </p>
        ) : error ? (
          <div className="dashboard-error">
            <p>{error}</p>
            <button onClick={fetchDashboard}>
              Try again
            </button>
          </div>
        ) : (
          <>

            {/* Statistics Cards */}
            <section className="stats-grid">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div className="stat-card" key={card.title}>
                    <div className={`stat-icon ${card.color}`}>
                      <Icon size={23} />
                    </div>

                    <div>
                      <p>{card.title}</p>
                      <h2>{card.value}</h2>
                    </div>
                  </div>
                );
              })}
            </section>

            {/* Recent Tickets */}
            <section className="dashboard-panel">
              <h2>Recent Tickets</h2>

              {stats?.recentTickets?.length > 0 ? (
                <div className="ticket-list">
                  {stats.recentTickets.map((ticket) => (
                    <div
                      className="ticket-row"
                      key={ticket._id}
                    >
                      <div>
                        <strong>{ticket.title}</strong>

                        <small>
                          {ticket.category} · {ticket.priority} Priority
                        </small>
                      </div>

                      <span
                        className={`status status-${ticket.status
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {ticket.status}
                      </span>

                      <button
                        className="refresh-button"
                        onClick={() => navigate(`/tickets/${ticket._id}`)}
                      >
                        View
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-message">
                  No tickets available yet.
                </p>
              )}
            </section>

            {/* Admin Agent Workload */}
            {user?.role === "Admin" && (
              <section className="dashboard-panel">
                <h2>Agent Workload</h2>

                {stats?.agentWorkload?.length > 0 ? (
                  stats.agentWorkload.map((agent) => (
                    <div
                      className="ticket-row"
                      key={agent._id}
                    >
                      <strong>{agent.agentName}</strong>

                      <span>
                        {agent.totalTickets} assigned tickets
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="empty-message">
                    No agent workload data available.
                  </p>
                )}
              </section>
            )}

          </>
        )}

      </main>
    </div>
  );
};

export default Dashboard;
