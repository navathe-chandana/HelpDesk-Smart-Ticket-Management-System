
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  RefreshCw,
  User,
  MessageSquare,
  Ticket,
  UserCheck
} from "lucide-react";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const TicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [agents, setAgents] = useState([]);

  const [message, setMessage] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);

  const isAdmin = user?.role === "Admin";
  const isAgent = user?.role === "Support Agent";

  // Fetch ticket details
  const fetchTicket = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(`/tickets/${id}`);
      const ticketData = response.data.ticket ?? response.data;

      setTicket(ticketData);
      setNewStatus(ticketData.status || "Open");
      setSelectedAgent(ticketData.assignedTo?._id || "");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load ticket details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch comments for this ticket
  const fetchComments = async () => {
    try {
      const response = await API.get(`/tickets/${id}/comments`);
      setComments(response.data.comments ?? response.data ?? []);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to load comments."
      );
    }
  };

  // Fetch available agents (Admin only)
  const fetchAgents = async () => {
    if (!isAdmin) return;

    try {
      const response = await API.get("/admin/agents");
      setAgents(response.data.agents ?? response.data ?? []);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to load support agents."
      );
    }
  };

  useEffect(() => {
    fetchTicket();
    fetchComments();
    fetchAgents();
  }, [id, user?.role]);

  // Add a comment
  const handleAddComment = async (event) => {
    event.preventDefault();

    if (!message.trim()) {
      setActionError("Please enter a comment.");
      return;
    }

    try {
      setSending(true);
      setActionError("");

      await API.post(`/tickets/${id}/comments`, {
        message: message.trim()
      });

      setMessage("");
      await fetchComments();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to add comment."
      );
    } finally {
      setSending(false);
    }
  };

  // Update ticket status
  const handleUpdateStatus = async () => {
    try {
      setUpdating(true);
      setActionError("");

      await API.put(`/tickets/${id}`, {
        status: newStatus
      });

      await fetchTicket();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to update ticket status."
      );
    } finally {
      setUpdating(false);
    }
  };

  // Assign ticket to a support agent (Admin only)
  const handleAssignAgent = async () => {
    if (!selectedAgent) {
      setActionError("Please select a support agent.");
      return;
    }

    try {
      setUpdating(true);
      setActionError("");

      await API.patch(`/tickets/${id}/assign`, {
        agentId: selectedAgent
      });

      await fetchTicket();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to assign support agent."
      );
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString();
  };

  if (loading) {
    return <div className="details-message">Loading ticket details...</div>;
  }

  if (error) {
    return (
      <div className="details-message">
        <p>{error}</p>
        <button onClick={() => navigate("/tickets")}>
          Back to Tickets
        </button>
      </div>
    );
  }

  if (!ticket) {
    return <div className="details-message">Ticket not found.</div>;
  }

  return (
    <div className="ticket-details-page">
      <header className="tickets-header">
        <div className="brand">
          <Ticket size={26} />
          <span>HelpDesk</span>
        </div>

        <button
          className="details-back-button"
          onClick={() => navigate("/tickets")}
        >
          <ArrowLeft size={17} />
          All Tickets
        </button>
      </header>

      <main className="ticket-details-content">
        <button
          className="back-link"
          onClick={() => navigate("/tickets")}
        >
          <ArrowLeft size={16} />
          Back to tickets
        </button>

        <section className="details-panel">
          <div className="details-title-row">
            <div>
              <p className="details-label">SUPPORT TICKET</p>
              <h1>{ticket.title}</h1>
              <p className="details-date">
                Created {formatDate(ticket.createdAt)}
              </p>
            </div>

            <span
              className={`status ${ticket.status
                .toLowerCase()
                .replace(" ", "-")}`}
            >
              {ticket.status}
            </span>
          </div>

          <div className="details-description">
            <h3>Description</h3>
            <p>{ticket.description}</p>
          </div>

          <div className="details-info-grid">
            <div>
              <span>Category</span>
              <strong>{ticket.category}</strong>
            </div>

            <div>
              <span>Priority</span>
              <strong>{ticket.priority}</strong>
            </div>

            <div>
              <span>Created By</span>
              <strong>{ticket.createdBy?.name || "Unknown"}</strong>
            </div>

            <div>
              <span>Assigned Agent</span>
              <strong>{ticket.assignedTo?.name || "Not assigned"}</strong>
            </div>
          </div>
        </section>

        {actionError && (
          <div className="details-error">
            {actionError}
          </div>
        )}

        {/* Admin: Assign support agent */}
        {isAdmin && (
          <section className="details-panel">
            <h2>
              <UserCheck size={20} />
              Assign Support Agent
            </h2>

            <div className="assignment-row">
              <select
                value={selectedAgent}
                onChange={(event) => setSelectedAgent(event.target.value)}
              >
                <option value="">Select an agent</option>

                {agents.map((agent) => (
                  <option key={agent._id} value={agent._id}>
                    {agent.name} ({agent.email})
                  </option>
                ))}
              </select>

              <button
                className="primary-button"
                onClick={handleAssignAgent}
                disabled={updating || !selectedAgent}
              >
                {updating ? "Assigning..." : "Assign Agent"}
              </button>
            </div>
          </section>
        )}

        {/* Admin and Support Agent: Update status */}
        {(isAdmin || isAgent) && (
          <section className="details-panel">
            <h2>
              <RefreshCw size={20} />
              Update Ticket Status
            </h2>

            <div className="assignment-row">
              <select
                value={newStatus}
                onChange={(event) => setNewStatus(event.target.value)}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>

              <button
                className="primary-button"
                onClick={handleUpdateStatus}
                disabled={updating || newStatus === ticket.status}
              >
                {updating ? "Updating..." : "Update Status"}
              </button>
            </div>
          </section>
        )}

        {/* Conversation */}
        <section className="details-panel conversation-panel">
          <h2>
            <MessageSquare size={21} />
            Conversation
          </h2>

          {comments.length === 0 ? (
            <p className="empty-message">
              No comments yet. Start the conversation below.
            </p>
          ) : (
            <div className="comments-list">
              {comments.map((comment) => (
                <article className="comment-item" key={comment._id}>
                  <div className="comment-avatar">
                    <User size={18} />
                  </div>

                  <div className="comment-content">
                    <div className="comment-heading">
                      <strong>
                        {comment.author?.name || "User"}
                      </strong>

                      <span>
                        {comment.author?.role || ""}
                      </span>
                    </div>

                    <p>{comment.message}</p>

                    <small>{formatDate(comment.createdAt)}</small>
                  </div>
                </article>
              ))}
            </div>
          )}

          <form className="comment-form" onSubmit={handleAddComment}>
            <textarea
              rows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write your message..."
              maxLength={2000}
              required
            />

            <button
              type="submit"
              className="primary-button"
              disabled={sending || !message.trim()}
            >
              <Send size={16} />
              {sending ? "Sending..." : "Send Message"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};

export default TicketDetails;
