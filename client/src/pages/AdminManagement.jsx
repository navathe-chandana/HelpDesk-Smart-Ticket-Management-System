
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  UserPlus,
  ArrowLeft,
  RefreshCw,
  Mail,
  ShieldCheck
} from "lucide-react";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const AdminManagement = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  // Fetch all support agents
  const fetchAgents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/agents");

      setAgents(response.data.agents || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load support agents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  // Handle form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Create a new support agent
  const handleCreateAgent = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await API.post("/admin/agents", formData);

      setSuccess("Support agent created successfully!");

      setFormData({
        name: "",
        email: "",
        password: ""
      });

      await fetchAgents();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create support agent."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (user?.role !== "Admin") {
    return (
      <div className="admin-page">
        <div className="admin-access-denied">
          <ShieldCheck size={40} />
          <h2>Access Denied</h2>
          <p>Only administrators can access this page.</p>
          <button
            className="primary-button"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">

      <header className="tickets-header">
        <div className="brand">
          <Users size={26} />
          <span>HelpDesk</span>
        </div>

        <div className="tickets-header-user">
          <span>{user?.name}</span>
          <button onClick={() => navigate("/dashboard")}>
            Dashboard
          </button>
        </div>
      </header>

      <main className="admin-content">

        <button
          className="back-link"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="admin-title">
          <div>
            <h1>Admin Management</h1>
            <p>Manage your HelpDesk support team.</p>
          </div>

          <button
            className="refresh-button"
            onClick={fetchAgents}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        {success && (
          <div className="admin-success">
            {success}
          </div>
        )}

        {/* Create Agent Form */}
        <section className="admin-panel">
          <h2>
            <UserPlus size={21} />
            Create Support Agent
          </h2>

          <form
            className="agent-form"
            onSubmit={handleCreateAgent}
          >
            <div>
              <label>Agent Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter agent name"
                minLength={2}
                maxLength={50}
                required
              />
            </div>

            <div>
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="agent@helpdesk.com"
                required
              />
            </div>

            <div>
              <label>Temporary Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={submitting}
            >
              <UserPlus size={17} />
              {submitting ? "Creating..." : "Create Agent"}
            </button>
          </form>
        </section>

        {/* Agent List */}
        <section className="admin-panel">
          <div className="agent-list-heading">
            <h2>
              <Users size={21} />
              Support Agents
            </h2>

            <span className="agent-count">
              {agents.length} Agents
            </span>
          </div>

          {loading ? (
            <p className="admin-message">Loading agents...</p>
          ) : agents.length === 0 ? (
            <div className="admin-message">
              <Users size={35} />
              <h3>No agents found</h3>
              <p>Create your first support agent using the form above.</p>
            </div>
          ) : (
            <div className="agent-list">
              {agents.map((agent) => (
                <div className="agent-item" key={agent._id}>
                  <div className="agent-avatar">
                    <Users size={20} />
                  </div>

                  <div className="agent-info">
                    <strong>{agent.name}</strong>

                    <span>
                      <Mail size={14} />
                      {agent.email}
                    </span>

                    <small>
                      Joined: {agent.createdAt
                        ? new Date(agent.createdAt).toLocaleDateString()
                        : "Not available"}
                    </small>
                  </div>

                  <span className="agent-role">
                    Support Agent
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
};

export default AdminManagement;
