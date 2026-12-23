
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./Reminders.css";

const API_URL = "http://localhost:5000/api/reminders";

const initialForm = {
  title: "",
  description: "",
  category: "Irrigation",
  dueDate: "",
  priority: "Medium"
};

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

const formatDate = (date) => {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getDateOnly = (date) => {
  const value = new Date(date);
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
};

const Reminders = () => {
  const { token } = useAuth();

  const [reminders, setReminders] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    overdue: 0,
    upcoming: 0,
    completed: 0
  });

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const authHeaders = useMemo(
    () => ({
      headers: { Authorization: `Bearer ${token}` }
    }),
    [token]
  );

  const loadReminders = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/my`, authHeaders);

      setReminders(response.data.reminders || []);
      setSummary(
        response.data.summary || {
          total: 0,
          pending: 0,
          overdue: 0,
          upcoming: 0,
          completed: 0
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your reminders."
      );
    } finally {
      setLoading(false);
    }
  }, [token, authHeaders]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    setError("");
    setMessage("");
    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEditForm = (reminder) => {
    setError("");
    setMessage("");
    setEditingId(reminder._id);
    setForm({
      title: reminder.title || "",
      description: reminder.description || "",
      category: reminder.category || "Other",
      dueDate: reminder.dueDate
        ? new Date(reminder.dueDate).toISOString().slice(0, 10)
        : "",
      priority: reminder.priority || "Medium"
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (form.title.trim().length < 3) {
      setError("Please enter a title with at least 3 characters.");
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
          authHeaders
        );
        setMessage("Reminder updated successfully.");
      } else {
        await axios.post(API_URL, payload, authHeaders);
        setMessage("Reminder created successfully.");
      }

      resetForm();
      await loadReminders();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save reminder."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (reminder) => {
    const newStatus =
      reminder.status === "Completed" ? "Pending" : "Completed";

    try {
      setActionId(reminder._id);
      setError("");
      setMessage("");

      await axios.patch(
        `${API_URL}/${reminder._id}/status`,
        { status: newStatus },
        authHeaders
      );

      setMessage(`Reminder marked as ${newStatus.toLowerCase()}.`);
      await loadReminders();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update reminder."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reminder?"
    );

    if (!confirmed) return;

    try {
      setActionId(id);
      setError("");
      setMessage("");

      await axios.delete(`${API_URL}/${id}`, authHeaders);

      setMessage("Reminder deleted successfully.");
      await loadReminders();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete reminder."
      );
    } finally {
      setActionId(null);
    }
  };

  const isOverdue = (reminder) => {
    if (reminder.status === "Completed") return false;

    return getDateOnly(reminder.dueDate) < getDateOnly(new Date());
  };

  const filteredReminders = reminders.filter((reminder) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      reminder.title?.toLowerCase().includes(searchText) ||
      reminder.description?.toLowerCase().includes(searchText);

    const matchesCategory =
      categoryFilter === "All" ||
      reminder.category === categoryFilter;

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Overdue" && isOverdue(reminder)) ||
      (statusFilter === "Pending" && reminder.status === "Pending" && !isOverdue(reminder)) ||
      (statusFilter === "Completed" && reminder.status === "Completed");

    const matchesPriority =
      priorityFilter === "All" ||
      reminder.priority === priorityFilter;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesStatus &&
      matchesPriority
    );
  });

  const getDueLabel = (reminder) => {
    if (reminder.status === "Completed") return "Completed";
    if (isOverdue(reminder)) return "Overdue";

    const today = getDateOnly(new Date());
    const due = getDateOnly(reminder.dueDate);

    if (due.getTime() === today.getTime()) return "Due Today";

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (due.getTime() === tomorrow.getTime()) return "Due Tomorrow";

    return "Upcoming";
  };

  const getDueClass = (reminder) => {
    if (reminder.status === "Completed") return "completed";
    if (isOverdue(reminder)) return "overdue";

    const label = getDueLabel(reminder);
    return label === "Due Today" ? "today" : "upcoming";
  };

  const getCategoryIcon = (category) => {
    const icons = {
      Irrigation: "bi-droplet-half",
      Fertilizer: "bi-moisture",
      Pesticide: "bi-shield-check",
      Sowing: "bi-flower1",
      Weeding: "bi-scissors",
      "Crop Monitoring": "bi-eye",
      Harvesting: "bi-basket",
      "Equipment Maintenance": "bi-tools",
      Other: "bi-bell"
    };

    return icons[category] || "bi-bell";
  };

  if (loading) {
    return (
      <div className="reminders-loading">
        <div className="spinner-border text-success" role="status" />
        <p>Loading your reminders...</p>
      </div>
    );
  }

  return (
    <div className="reminders-page">
      <div className="reminders-header">
        <div>
          <span className="reminders-eyebrow">
            FARM ACTIVITY ORGANIZER
          </span>
          <h1>My Reminders</h1>
          <p>
            Plan your farm activities and never miss an important task.
          </p>
        </div>

        <button className="reminder-add-btn" onClick={openAddForm}>
          <i className="bi bi-plus-lg" /> Add Reminder
        </button>
      </div>

      {message && (
        <div className="reminder-alert success-alert">
          <i className="bi bi-check-circle-fill" />
          {message}
          <button onClick={() => setMessage("")} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </div>
      )}

      {error && (
        <div className="reminder-alert error-alert">
          <i className="bi bi-exclamation-circle-fill" />
          {error}
          <button onClick={() => setError("")} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </div>
      )}

      <div className="reminder-stats">
        <div className="reminder-stat-card">
          <div className="reminder-stat-icon total-icon">
            <i className="bi bi-bell" />
          </div>
          <div>
            <span>Total Reminders</span>
            <h3>{summary.total}</h3>
          </div>
        </div>

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon pending-icon">
            <i className="bi bi-hourglass-split" />
          </div>
          <div>
            <span>Pending</span>
            <h3>{summary.pending}</h3>
          </div>
        </div>

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon overdue-icon">
            <i className="bi bi-exclamation-triangle" />
          </div>
          <div>
            <span>Overdue</span>
            <h3>{summary.overdue}</h3>
          </div>
        </div>

        <div className="reminder-stat-card">
          <div className="reminder-stat-icon completed-icon">
            <i className="bi bi-check-circle" />
          </div>
          <div>
            <span>Completed</span>
            <h3>{summary.completed}</h3>
          </div>
        </div>
      </div>

      {showForm && (
        <section className="reminder-form-card" id="reminder-form">
          <div className="reminder-form-heading">
            <div>
              <span className="reminders-eyebrow">REMINDER DETAILS</span>
              <h2>{editingId ? "Edit Reminder" : "Create New Reminder"}</h2>
            </div>

            <button
              type="button"
              className="reminder-close-btn"
              onClick={resetForm}
              aria-label="Close form"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Reminder Title *</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="e.g. Irrigate wheat field"
                  value={form.title}
                  onChange={handleChange}
                  minLength={3}
                  maxLength={100}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Activity Category *</label>
                <select
                  name="category"
                  className="form-select"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Due Date *</label>
                <input
                  type="date"
                  name="dueDate"
                  className="form-control"
                  value={form.dueDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Priority *</label>
                <select
                  name="priority"
                  className="form-select"
                  value={form.priority}
                  onChange={handleChange}
                  required
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="3"
                  placeholder="Add details about this farm activity..."
                  value={form.description}
                  onChange={handleChange}
                  maxLength={500}
                />
              </div>
            </div>

            <div className="reminder-form-actions">
              <button
                type="button"
                className="reminder-cancel-btn"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="reminder-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg" />
                    {editingId ? "Update Reminder" : "Save Reminder"}
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="reminder-list-section">
        <div className="reminder-list-heading">
          <div>
            <h2>All Farm Reminders</h2>
            <p>Manage and track your scheduled activities.</p>
          </div>
          <span className="reminder-count">
            {filteredReminders.length} {filteredReminders.length === 1 ? "reminder" : "reminders"}
          </span>
        </div>

        <div className="reminder-filters">
          <div className="reminder-search">
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Search reminders..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="form-select"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            className="form-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            className="form-select"
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {filteredReminders.length === 0 ? (
          <div className="reminder-empty-state">
            <div className="reminder-empty-icon">
              <i className="bi bi-calendar2-check" />
            </div>
            <h3>No reminders found</h3>
            <p>
              {reminders.length === 0
                ? "Create your first farm reminder to organize your activities."
                : "Try changing your search or filter settings."}
            </p>

            {reminders.length === 0 && (
              <button onClick={openAddForm} className="reminder-save-btn">
                <i className="bi bi-plus-lg" /> Create Reminder
              </button>
            )}
          </div>
        ) : (
          <div className="reminder-card-list">
            {filteredReminders.map((reminder) => (
              <article
                className={`reminder-item-card ${
                  reminder.status === "Completed" ? "is-completed" : ""
                }`}
                key={reminder._id}
              >
                <div className="reminder-item-icon">
                  <i className={`bi ${getCategoryIcon(reminder.category)}`} />
                </div>

                <div className="reminder-item-main">
                  <div className="reminder-item-topline">
                    <h3>{reminder.title}</h3>
                    <span className={`reminder-due-badge ${getDueClass(reminder)}`}>
                      {getDueLabel(reminder)}
                    </span>
                  </div>

                  {reminder.description && (
                    <p className="reminder-description">
                      {reminder.description}
                    </p>
                  )}

                  <div className="reminder-meta">
                    <span>
                      <i className="bi bi-calendar3" />
                      {formatDate(reminder.dueDate)}
                    </span>
                    <span>
                      <i className="bi bi-tag" />
                      {reminder.category}
                    </span>
                    <span className={`reminder-priority ${reminder.priority.toLowerCase()}`}>
                      <i className="bi bi-flag" />
                      {reminder.priority} Priority
                    </span>
                  </div>
                </div>

                <div className="reminder-item-actions">
                  <button
                    className={`reminder-complete-btn ${
                      reminder.status === "Completed" ? "undo-btn" : ""
                    }`}
                    onClick={() => handleStatusChange(reminder)}
                    disabled={actionId === reminder._id}
                    title={
                      reminder.status === "Completed"
                        ? "Mark as pending"
                        : "Mark as completed"
                    }
                  >
                    <i className={`bi ${
                      reminder.status === "Completed"
                        ? "bi-arrow-counterclockwise"
                        : "bi-check2"
                    }`} />
                    {reminder.status === "Completed" ? "Undo" : "Complete"}
                  </button>

                  <button
                    className="reminder-edit-btn"
                    onClick={() => openEditForm(reminder)}
                    title="Edit reminder"
                  >
                    <i className="bi bi-pencil-square" />
                  </button>

                  <button
                    className="reminder-delete-btn"
                    onClick={() => handleDelete(reminder._id)}
                    disabled={actionId === reminder._id}
                    title="Delete reminder"
                  >
                    <i className="bi bi-trash3" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Reminders;
