
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Ticket,
  RefreshCw,
  Eye
} from "lucide-react";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Tickets = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
    priority: "Medium"
  });

  // Fetch tickets with optional filters
  const fetchTickets = async (filters = {}) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (filters.search?.trim()) {
        params.append("search", filters.search.trim());
      }

      if (filters.status) {
        params.append("status", filters.status);
      }

      if (filters.priority) {
        params.append("priority", filters.priority);
      }

      const response = await API.get(`/tickets?${params.toString()}`);

      const ticketData = response.data.tickets ?? response.data;

      setTickets(Array.isArray(ticketData) ? ticketData : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load tickets when page opens
  useEffect(() => {
    fetchTickets();
  }, []);

  // Apply search and filters
  const handleSearch = (event) => {
    event.preventDefault();

    fetchTickets({
      search,
      status,
      priority
    });
  };

  // Reset all filters
  const handleReset = () => {
    setSearch("");
    setStatus("");
    setPriority("");
    fetchTickets();
  };

  // Handle form input changes
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Create a new ticket
  const handleCreateTicket = async (event) => {
    event.preventDefault();

    try {
      setFormLoading(true);
      setFormError("");

      await API.post("/tickets", formData);

      setFormData({
        title: "",
        description: "",
        category: "General",
        priority: "Medium"
      });

      setShowForm(false);

      await fetchTickets({
        search,
        status,
        priority
      });
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to create ticket."
      );
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusClass = (ticketStatus) => {
    return ticketStatus.toLowerCase().replace(" ", "-");
  };

  return (
    <div className="tickets-page">

      <header className="tickets-header">
        <div className="brand">
          <Ticket size={26} />
          <span>HelpDesk</span>
        </div>

        <div className="tickets-header-user">
          <span>{user?.name}</span>

          <button onClick={() => navigate("/dashboard")}>
            Dashboard
          </button>
        </div>
      </header>

      <main className="tickets-content">

        <div className="tickets-title-row">
          <div>
            <h1>Support Tickets</h1>
            <p>Manage and track support requests.</p>
          </div>

          {user?.role === "Customer" && (
            <button
              className="primary-button"
              onClick={() => {
                setShowForm(!showForm);
                setFormError("");
              }}
            >
              <Plus size={18} />
              Create Ticket
            </button>
          )}
        </div>

        {/* Ticket creation form */}
        {showForm && (
          <section className="ticket-form-panel">
            <h2>Create a Support Ticket</h2>

            {formError && (
              <p className="form-error">{formError}</p>
            )}

            <form onSubmit={handleCreateTicket}>
              <label>Ticket Title</label>

              <input
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Example: Unable to log in"
                minLength={5}
                maxLength={100}
                required
              />

              <label>Description</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Explain the issue you are facing..."
                minLength={10}
                maxLength={2000}
                rows={4}
                required
              />

              <div className="ticket-form-grid">
                <div>
                  <label>Category</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option>General</option>
                    <option>Technical</option>
                    <option>Billing</option>
                    <option>Account</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label>Priority</label>

                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
              </div>

              <div className="ticket-form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={formLoading}
                >
                  {formLoading ? "Creating..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Search and filters */}
        <form className="ticket-filters" onSubmit={handleSearch}>
          <div className="search-box">
            <Search size={18} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tickets..."
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>

          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          <button type="submit" className="filter-button">
            <Search size={16} />
            Apply
          </button>

          <button
            type="button"
            className="filter-button"
            onClick={handleReset}
          >
            <RefreshCw size={16} />
            Reset
          </button>
        </form>

        {/* Ticket list */}
        <section className="tickets-table-panel">

          {loading ? (
            <p className="tickets-message">Loading tickets...</p>
          ) : error ? (
            <div className="tickets-error">
              <p>{error}</p>
              <button onClick={() => fetchTickets({ search, status, priority })}>
                Try again
              </button>
            </div>
          ) : tickets.length === 0 ? (
            <div className="tickets-empty">
              <Ticket size={35} />
              <h3>No tickets found</h3>
              <p>Create a ticket or change your search filters.</p>
            </div>
          ) : (
            <div className="tickets-list">
              {tickets.map((ticket) => (
                <article className="ticket-item" key={ticket._id}>

                  <div className="ticket-item-main">
                    <h3>{ticket.title}</h3>

                    <p>
                      {ticket.category} · {ticket.priority} Priority
                    </p>

                    <small>
                      Created by: {ticket.createdBy?.name || "Unknown"}
                    </small>
                  </div>

                  <div className="ticket-item-side">
                    <span
                      className={`status ${getStatusClass(ticket.status)}`}
                    >
                      {ticket.status}
                    </span>

                    <button
                      className="view-ticket-button"
                      onClick={() => navigate(`/tickets/${ticket._id}`)}
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </div>

                </article>
              ))}
            </div>
          )}

        </section>
      </main>
    </div>
  );
};

export default Tickets;
