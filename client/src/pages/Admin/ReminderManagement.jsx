
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./ReminderManagement.css";

const API_URL = "http://localhost:5000/api/admin/reminders";

const categories = [
  "Irrigation",
  "Fertilizer",
  "Pesticide",
  "Sowing",
  "Weeding",
  "Crop Monitoring",
  "Harvesting",
  "Equipment Maintenance",
  "Other"
];

const emptyForm = {
  farmer: "",
  title: "",
  description: "",
  category: "Other",
  dueDate: "",
  priority: "Medium",
  status: "Pending"
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const toDateInput = (value) => {
  if (!value) return "";

  const date = new Date(value);
  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return local.toISOString().slice(0, 10);
};

const ReminderManagement = () => {
  const { token } = useAuth();

  const [reminders, setReminders] = useState([]);
  const [farmers, setFarmers] = useState([]);

  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    overdue: 0,
    upcoming: 0
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`
    }),
    [token]
  );

  // Fetch farmers
  const fetchFarmers = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API_URL}/farmers`,
        { headers }
      );

      setFarmers(response.data.farmers || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load farmers."
      );
    }
  }, [headers]);

  // Fetch reminders
  const fetchReminders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (search.trim()) params.search = search.trim();
      if (categoryFilter) params.category = categoryFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (statusFilter) params.status = statusFilter;

      const response = await axios.get(API_URL, {
        headers,
        params
      });

      setReminders(response.data.reminders || []);

      setSummary(
        response.data.summary || {
          total: 0,
          pending: 0,
          completed: 0,
          overdue: 0,
          upcoming: 0
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load reminders."
      );
    } finally {
      setLoading(false);
    }
  }, [
    headers,
    search,
    categoryFilter,
    priorityFilter,
    statusFilter
  ]);

  useEffect(() => {
    fetchFarmers();
  }, [fetchFarmers]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  // Form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Open add form
  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (reminder) => {
    setEditingId(reminder._id);

    setForm({
      farmer: reminder.farmer?._id || "",
      title: reminder.title || "",
      description: reminder.description || "",
      category: reminder.category || "Other",
      dueDate: toDateInput(reminder.dueDate),
      priority: reminder.priority || "Medium",
      status: reminder.status || "Pending"
    });

    setError("");
    setSuccess("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Close form
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  // Submit form
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.farmer) {
      setError("Please select a farmer.");
      return;
    }

    if (form.title.trim().length < 3) {
      setError("Title must contain at least 3 characters.");
      return;
    }

    if (!form.dueDate) {
      setError("Please select a due date.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim()
      };

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          payload,
          { headers }
        );

        setSuccess("Reminder updated successfully.");
      } else {
        await axios.post(
          API_URL,
          payload,
          { headers }
        );

        setSuccess("Reminder assigned successfully.");
      }

      closeForm();
      await fetchReminders();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save reminder."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete reminder
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reminder?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await axios.delete(`${API_URL}/${id}`, {
        headers
      });

      setSuccess("Reminder deleted successfully.");
      await fetchReminders();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete reminder."
      );
    }
  };

  // Update status
  const handleStatusChange = async (reminder, status) => {
    try {
      setError("");

      await axios.put(
        `${API_URL}/${reminder._id}`,
        { status },
        { headers }
      );

      setSuccess(`Reminder marked as ${status.toLowerCase()}.`);

      await fetchReminders();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update status."
      );
    }
  };

  // Overdue check
  const isOverdue = (reminder) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return (
      reminder.status === "Pending" &&
      new Date(reminder.dueDate) < today
    );
  };

  return (
    <div className="admin-reminders-page">

      {/* Header */}
      <div className="reminders-heading">
        <div>
          <span className="reminders-eyebrow">
            FARMER ACTIVITY MANAGEMENT
          </span>

          <h1>Reminders Management</h1>

          <p>
            Create, assign and monitor farming reminders for registered farmers.
          </p>
        </div>

        <button
          className="reminder-primary-btn"
          onClick={openAddForm}
        >
          <i className="bi bi-plus-circle-fill"></i>
          Create Reminder
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="reminder-alert error">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}
        </div>
      )}

      {success && (
        <div className="reminder-alert success">
          <i className="bi bi-check-circle-fill"></i>
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="reminder-stat-grid">

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon total">
            <i className="bi bi-bell-fill"></i>
          </div>
          <div>
            <span>Total Reminders</span>
            <strong>{summary.total}</strong>
          </div>
        </div>

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon pending">
            <i className="bi bi-hourglass-split"></i>
          </div>
          <div>
            <span>Pending</span>
            <strong>{summary.pending}</strong>
          </div>
        </div>

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon overdue">
            <i className="bi bi-exclamation-circle-fill"></i>
          </div>
          <div>
            <span>Overdue</span>
            <strong>{summary.overdue}</strong>
          </div>
        </div>

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon completed">
            <i className="bi bi-check-circle-fill"></i>
          </div>
          <div>
            <span>Completed</span>
            <strong>{summary.completed}</strong>
          </div>
        </div>

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon upcoming">
            <i className="bi bi-calendar-check-fill"></i>
          </div>
          <div>
            <span>Upcoming</span>
            <strong>{summary.upcoming}</strong>
          </div>
        </div>

      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <section className="reminder-form-panel">

          <div className="reminder-form-heading">
            <div>
              <h2>
                {editingId ? "Edit Reminder" : "Create Farmer Reminder"}
              </h2>

              <p>
                Assign a farming task and due date to a farmer.
              </p>
            </div>

            <button
              className="reminder-close-btn"
              onClick={closeForm}
              type="button"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="reminder-form-grid">

              <div className="reminder-field">
                <label>Select Farmer *</label>

                <select
                  name="farmer"
                  value={form.farmer}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose farmer</option>

                  {farmers.map((farmer) => (
                    <option key={farmer._id} value={farmer._id}>
                      {farmer.name} ({farmer.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="reminder-field">
                <label>Reminder Title *</label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Irrigate wheat field"
                  minLength="3"
                  maxLength="100"
                  required
                />
              </div>

              <div className="reminder-field">
                <label>Category</label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="reminder-field">
                <label>Due Date *</label>

                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="reminder-field">
                <label>Priority</label>

                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>

              {editingId && (
                <div className="reminder-field">
                  <label>Status</label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option>Pending</option>
                    <option>Completed</option>
                  </select>
                </div>
              )}

              <div className="reminder-field full">
                <label>Description</label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  maxLength="500"
                  placeholder="Enter instructions or additional details..."
                />

                <small>
                  {form.description.length}/500 characters
                </small>
              </div>

            </div>

            <div className="reminder-form-actions">
              <button
                type="button"
                className="reminder-cancel-btn"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="reminder-primary-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Assign Reminder"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Reminder List */}
      <section className="reminder-list-panel">

        <div className="reminder-list-heading">
          <div>
            <h2>All Farmer Reminders</h2>
            <p>Review and monitor reminders across registered farmers.</p>
          </div>

          <span className="reminder-record-count">
            {reminders.length} records
          </span>
        </div>

        {/* Filters */}
        <div className="reminder-filters">

          <div className="reminder-search">
            <i className="bi bi-search"></i>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, farmer or email..."
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
          >
            <option value="">All Priorities</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All Statuses</option>
            <option>Pending</option>
            <option>Completed</option>
          </select>

        </div>

        {/* Table */}
        {loading ? (
          <div className="reminder-empty-state">
            <div className="spinner-border text-success"></div>
            <p>Loading reminders...</p>
          </div>
        ) : reminders.length === 0 ? (
          <div className="reminder-empty-state">
            <i className="bi bi-bell-slash"></i>
            <h3>No reminders found</h3>
            <p>Create a reminder or change your search filters.</p>
          </div>
        ) : (
          <div className="reminder-table-wrapper">
            <table className="reminder-table">

              <thead>
                <tr>
                  <th>Reminder</th>
                  <th>Farmer</th>
                  <th>Category</th>
                  <th>Due Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {reminders.map((reminder) => (
                  <tr key={reminder._id}>

                    <td>
                      <strong>{reminder.title}</strong>
                      <small>
                        {reminder.description || "No description"}
                      </small>
                    </td>

                    <td>
                      <strong>
                        {reminder.farmer?.name || "Farmer unavailable"}
                      </strong>
                      <small>
                        {reminder.farmer?.email || "—"}
                      </small>
                    </td>

                    <td>{reminder.category}</td>

                    <td>
                      <span className={isOverdue(reminder) ? "overdue-date" : ""}>
                        {formatDate(reminder.dueDate)}
                      </span>

                      {isOverdue(reminder) && (
                        <small className="overdue-label">Overdue</small>
                      )}
                    </td>

                    <td>
                      <span className={`priority-badge ${reminder.priority?.toLowerCase()}`}>
                        {reminder.priority}
                      </span>
                    </td>

                    <td>
                      <select
                        className={`status-select ${reminder.status?.toLowerCase()}`}
                        value={reminder.status}
                        onChange={(event) =>
                          handleStatusChange(reminder, event.target.value)
                        }
                      >
                        <option>Pending</option>
                        <option>Completed</option>
                      </select>
                    </td>

                    <td>
                      <div className="reminder-action-buttons">
                        <button
                          title="Edit"
                          onClick={() => openEditForm(reminder)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>

                        <button
                          title="Delete"
                          className="delete"
                          onClick={() => handleDelete(reminder._id)}
                        >
                          <i className="bi bi-trash3"></i>
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>
    </div>
  );
};

export default ReminderManagement;
