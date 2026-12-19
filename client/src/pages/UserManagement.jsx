
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Search,
  ArrowLeft,
  RefreshCw,
  Mail,
  ShieldCheck
} from "lucide-react";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const UserManagement = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async (searchValue = search, roleValue = role) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (searchValue.trim()) {
        params.append("search", searchValue.trim());
      }

      if (roleValue) {
        params.append("role", roleValue);
      }

      const response = await API.get(
        `/admin/users?${params.toString()}`
      );

      setUsers(response.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers("", "");
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    fetchUsers(search, role);
  };

  const handleRoleChange = (event) => {
    const selectedRole = event.target.value;
    setRole(selectedRole);
    fetchUsers(search, selectedRole);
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
            <h1>User Management</h1>
            <p>View and search registered HelpDesk users.</p>
          </div>

          <button
            className="refresh-button"
            onClick={() => fetchUsers()}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Search and Filter */}
        <section className="admin-panel">

          <form className="user-search-form" onSubmit={handleSearch}>
            <div className="user-search-input">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={role}
              onChange={handleRoleChange}
            >
              <option value="">All Roles</option>
              <option value="Customer">Customer</option>
              <option value="Support Agent">Support Agent</option>
              <option value="Admin">Admin</option>
            </select>

            <button type="submit" className="primary-button">
              Search
            </button>

            <button
              type="button"
              className="refresh-button"
              onClick={() => {
                setSearch("");
                setRole("");
                fetchUsers("", "");
              }}
            >
              Reset
            </button>
          </form>

        </section>

        {/* User List */}
        <section className="admin-panel">

          <div className="agent-list-heading">
            <h2>
              <Users size={21} />
              Registered Users
            </h2>

            <span className="agent-count">
              {users.length} Users
            </span>
          </div>

          {error && (
            <div className="admin-error">
              {error}
            </div>
          )}

          {loading ? (
            <p className="admin-message">Loading users...</p>
          ) : users.length === 0 ? (
            <div className="admin-message">
              <Users size={35} />
              <h3>No users found</h3>
              <p>Try changing your search or role filter.</p>
            </div>
          ) : (
            <div className="user-table-wrapper">
              <table className="user-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Registered On</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div className="user-name-cell">
                          <div className="user-avatar">
                            {item.name?.charAt(0).toUpperCase()}
                          </div>

                          <strong>{item.name}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="user-email">
                          <Mail size={14} />
                          {item.email}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`user-role role-${item.role
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        >
                          {item.role}
                        </span>
                      </td>

                      <td>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </section>

      </main>
    </div>
  );
};

export default UserManagement;
