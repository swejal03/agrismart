
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./CropPlanning.css";

const API = "http://localhost:5000/api";

const initialForm = {
  farm: "",
  cropInformation: "",
  cropName: "",
  season: "Kharif",
  area: "",
  landUnit: "Acre",
  sowingDate: "",
  expectedHarvestDate: "",
  status: "Planned",
  notes: ""
};

const taskInitial = {
  title: "",
  description: "",
  category: "Irrigation",
  dueDate: ""
};

const getDate = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
};

const getError = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong. Please try again.";

const CropPlanning = () => {
  const { token } = useAuth();

  const [plans, setPlans] = useState([]);
  const [farms, setFarms] = useState([]);
  const [cropLibrary, setCropLibrary] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [taskForm, setTaskForm] = useState(taskInitial);

  const [editingId, setEditingId] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [calendarDate, setCalendarDate] = useState(new Date());

  const headers = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`
      }
    }),
    [token]
  );

  // Fetch all data required by the page
  const loadData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [planResponse, farmResponse, cropResponse] =
        await Promise.allSettled([
          axios.get(`${API}/crop-plans/my`, headers),
          axios.get(`${API}/farms`, headers),
          axios.get(`${API}/crop-information`, headers)
        ]);

      if (planResponse.status !== "fulfilled") {
        throw planResponse.reason;
      }

      const planData = planResponse.value.data;
      setPlans(planData.plans || []);

      if (farmResponse.status === "fulfilled") {
        const data = farmResponse.value.data;
        setFarms(data.farms || []);
      } else {
        setFarms([]);
      }

      if (cropResponse.status === "fulfilled") {
        const data = cropResponse.value.data;

        const crops =
          data.cropInformation ||
          data.cropInformations ||
          data.crops ||
          [];

        setCropLibrary(Array.isArray(crops) ? crops : []);
      } else {
        setCropLibrary([]);
      }
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, [token, headers]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Fetch one plan using its ID
  const fetchPlan = async (planId) => {
    const response = await axios.get(
      `${API}/crop-plans/${planId}`,
      headers
    );

    const updatedPlan = response.data.plan;

    setSelectedPlan(updatedPlan);

    setPlans((previous) =>
      previous.map((plan) =>
        plan._id === updatedPlan._id ? updatedPlan : plan
      )
    );

    return updatedPlan;
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  // Open create form
  const openCreateForm = () => {
    setForm({
      ...initialForm,
      farm: farms[0]?._id || ""
    });

    setEditingId(null);
    setShowForm(true);
    setShowTaskForm(false);
    setMessage("");
    setError("");
  };

  // Open edit form
  const openEditForm = (plan) => {
    setForm({
      farm: plan.farm?._id || plan.farm || "",
      cropInformation:
        plan.cropInformation?._id || plan.cropInformation || "",
      cropName: plan.cropName || "",
      season: plan.season || "Kharif",
      area: plan.area ?? "",
      landUnit: plan.landUnit || "Acre",
      sowingDate: getDate(plan.sowingDate),
      expectedHarvestDate: getDate(plan.expectedHarvestDate),
      status: plan.status || "Planned",
      notes: plan.notes || ""
    });

    setEditingId(plan._id);
    setShowForm(true);
    setShowTaskForm(false);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Select crop from crop information library
  const handleCropSelection = (id) => {
    const crop = cropLibrary.find((item) => item._id === id);

    setForm((previous) => ({
      ...previous,
      cropInformation: id,
      cropName: crop?.cropName || previous.cropName,
      season:
        crop?.season &&
        ["Kharif", "Rabi", "Zaid", "Year-round", "Multiple seasons"].includes(
          crop.season
        )
          ? crop.season
          : previous.season
    }));
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Create or update crop plan
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.farm) {
      setError("Please register or select a farm first.");
      return;
    }

    if (!form.cropName.trim()) {
      setError("Please enter a crop name.");
      return;
    }

    if (!form.area || Number(form.area) < 0.1) {
      setError("Cultivation area must be at least 0.1.");
      return;
    }

    if (
      !form.sowingDate ||
      !form.expectedHarvestDate ||
      form.expectedHarvestDate < form.sowingDate
    ) {
      setError(
        "Expected harvest date must be on or after the sowing date."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        cropName: form.cropName.trim(),
        area: Number(form.area),
        cropInformation: form.cropInformation || null
      };

      if (editingId) {
        await axios.put(
          `${API}/crop-plans/${editingId}`,
          payload,
          headers
        );

        setMessage("Crop plan updated successfully.");
      } else {
        await axios.post(
          `${API}/crop-plans`,
          payload,
          headers
        );

        setMessage("Crop plan created successfully.");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // Delete crop plan
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this crop plan?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      await axios.delete(
        `${API}/crop-plans/${id}`,
        headers
      );

      setPlans((previous) =>
        previous.filter((plan) => plan._id !== id)
      );

      if (selectedPlan?._id === id) {
        setSelectedPlan(null);
      }

      setMessage("Crop plan deleted successfully.");
      setError("");
    } catch (err) {
      setError(getError(err));
    } finally {
      setActionLoading(false);
    }
  };

  // Open Add Task form

const openTaskForm = async (plan) => {
  setError("");
  setMessage("");
  setShowForm(false);
  setTaskForm(taskInitial);
  setShowTaskForm(true);

  setSelectedPlan(plan);

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  try {
    setActionLoading(true);

    const response = await axios.get(
      `${API}/crop-plans/${plan._id}`,
      headers
    );

    const updatedPlan = response.data.plan;

    setSelectedPlan(updatedPlan);

    setPlans((previous) =>
      previous.map((item) =>
        item._id === updatedPlan._id ? updatedPlan : item
      )
    );
  } catch (err) {
    setError(getError(err));
  } finally {
    setActionLoading(false);
  }
};


  // Add farming task
  const handleAddTask = async (event) => {
    event.preventDefault();

    if (!selectedPlan?._id) {
      setError("Please select a crop plan first.");
      return;
    }

    if (!taskForm.title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    if (!taskForm.dueDate) {
      setError("Please select a task due date.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await axios.post(
        `${API}/crop-plans/${selectedPlan._id}/tasks`,
        {
          ...taskForm,
          title: taskForm.title.trim()
        },
        headers
      );

      await fetchPlan(selectedPlan._id);

      setTaskForm(taskInitial);
      setShowTaskForm(false);
      setMessage("Farming task added successfully.");

      await loadData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // View tasks for a crop plan
  const handleViewTasks = async (plan) => {
    setError("");
    setMessage("");
    setShowForm(false);
    setShowTaskForm(false);

    try {
      setActionLoading(true);

      await fetchPlan(plan._id);

      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth"
      });
    } catch (err) {
      setError(getError(err));
    } finally {
      setActionLoading(false);
    }
  };

  // Mark task as completed or pending
  const toggleTask = async (plan, task) => {
    const newStatus =
      task.status === "Completed" ? "Pending" : "Completed";

    try {
      setActionLoading(true);
      setError("");

      await axios.patch(
        `${API}/crop-plans/${plan._id}/tasks/${task._id}`,
        { status: newStatus },
        headers
      );

      await fetchPlan(plan._id);
      await loadData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setActionLoading(false);
    }
  };

  // Delete farming task
  const deleteTask = async (plan, task) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this farming task?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      await axios.delete(
        `${API}/crop-plans/${plan._id}/tasks/${task._id}`,
        headers
      );

      await fetchPlan(plan._id);
      await loadData();

      setMessage("Task deleted successfully.");
    } catch (err) {
      setError(getError(err));
    } finally {
      setActionLoading(false);
    }
  };

  // Search and filter crop plans
  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      const matchesStatus =
        filter === "All" || plan.status === filter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        plan.cropName?.toLowerCase().includes(searchText) ||
        plan.farm?.farmName?.toLowerCase().includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [plans, filter, search]);

  // Task statistics
  const allTasks = plans.flatMap((plan) =>
    (plan.tasks || []).map((task) => ({
      ...task,
      cropName: plan.cropName,
      planId: plan._id,
      plan
    }))
  );

  const pendingTasks = allTasks.filter(
    (task) => task.status === "Pending"
  );

  const completedTasks = allTasks.filter(
    (task) => task.status === "Completed"
  );

  const overdueTasks = pendingTasks.filter(
    (task) =>
      new Date(task.dueDate) <
      new Date(new Date().toDateString())
  );

  // Calendar
  const calendarYear = calendarDate.getFullYear();
  const calendarMonth = calendarDate.getMonth();

  const firstDay = new Date(
    calendarYear,
    calendarMonth,
    1
  ).getDay();

  const daysInMonth = new Date(
    calendarYear,
    calendarMonth + 1,
    0
  ).getDate();

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    )
  ];

  const getEventsForDay = (day) => {
    if (!day) return [];

    const key = [
      calendarYear,
      String(calendarMonth + 1).padStart(2, "0"),
      String(day).padStart(2, "0")
    ].join("-");

    const events = [];

    plans.forEach((plan) => {
      if (getDate(plan.sowingDate) === key) {
        events.push({
          label: `${plan.cropName} sowing`,
          type: "sowing"
        });
      }

      if (getDate(plan.expectedHarvestDate) === key) {
        events.push({
          label: `${plan.cropName} harvest`,
          type: "harvest"
        });
      }

      (plan.tasks || []).forEach((task) => {
        if (getDate(task.dueDate) === key) {
          events.push({
            label: task.title,
            type:
              task.status === "Completed"
                ? "completed"
                : "task"
          });
        }
      });
    });

    return events;
  };

  const changeMonth = (amount) => {
    setCalendarDate(
      new Date(
        calendarYear,
        calendarMonth + amount,
        1
      )
    );
  };

  const statusClass = (status) =>
    `plan-status ${(status || "planned").toLowerCase()}`;

  const stats = [
    {
      label: "Total Plans",
      value: plans.length,
      icon: "bi-calendar-check",
      color: "green"
    },
    {
      label: "Active Crops",
      value: plans.filter((plan) =>
        ["Planted", "Growing"].includes(plan.status)
      ).length,
      icon: "bi-flower1",
      color: "blue"
    },
    {
      label: "Pending Tasks",
      value: pendingTasks.length,
      icon: "bi-clock-history",
      color: "orange"
    },
    {
      label: "Completed Tasks",
      value: completedTasks.length,
      icon: "bi-check-circle",
      color: "purple"
    }
  ];

  if (loading) {
    return (
      <div className="crop-planning-page">
        <div className="crop-planning-loading">
          <div className="spinner-border text-success"></div>
          <p>Loading your crop plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="crop-planning-page">
      {/* Page Header */}
      <div className="crop-planning-header">
        <div>
          <span className="crop-planning-eyebrow">
            SMART FARM MANAGEMENT
          </span>

          <h2>Crop Planning & Calendar</h2>

          <p>
            Plan your cultivation, organize farming activities
            and track progress.
          </p>
        </div>

        <button
          type="button"
          className="cp-primary-btn"
          onClick={openCreateForm}
        >
          <i className="bi bi-plus-lg"></i>
          Create Crop Plan
        </button>
      </div>

      {/* Alerts */}
      {message && (
        <div className="cp-alert success">
          <i className="bi bi-check-circle-fill"></i>
          {message}

          <button
            type="button"
            onClick={() => setMessage("")}
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="cp-alert danger">
          <i className="bi bi-exclamation-circle-fill"></i>
          {error}

          <button
            type="button"
            onClick={() => setError("")}
          >
            ×
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="cp-stats-grid">
        {stats.map((item) => (
          <div className="cp-stat-card" key={item.label}>
            <div className={`cp-stat-icon ${item.color}`}>
              <i className={`bi ${item.icon}`}></i>
            </div>

            <div>
              <h3>{item.value}</h3>
              <p>{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Overdue Tasks */}
      {overdueTasks.length > 0 && (
        <div className="cp-overdue-alert">
          <i className="bi bi-exclamation-triangle-fill"></i>

          <div>
            <strong>
              {overdueTasks.length} overdue farming task(s)
            </strong>
            <p>Please review your pending activities.</p>
          </div>
        </div>
      )}

      {/* Create / Edit Crop Plan */}
      {showForm && (
        <div className="cp-form-card">
          <div className="cp-form-heading">
            <div>
              <h4>
                {editingId
                  ? "Update Crop Plan"
                  : "Create New Crop Plan"}
              </h4>

              <p>Enter your cultivation details below.</p>
            </div>

            <button
              type="button"
              className="cp-close-btn"
              onClick={resetForm}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          {farms.length === 0 ? (
            <div className="cp-empty-state">
              <i className="bi bi-house"></i>
              <h5>No registered farm found</h5>
              <p>
                Please add your farm before creating a crop plan.
              </p>

              <a href="/farmer/farm" className="cp-primary-btn">
                Go to My Farm
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="cp-form-grid">
                <div className="cp-field">
                  <label>Select Farm *</label>

                  <select
                    name="farm"
                    value={form.farm}
                    onChange={handleFormChange}
                    required
                    disabled={!!editingId}
                  >
                    <option value="">Choose your farm</option>

                    {farms.map((farm) => (
                      <option value={farm._id} key={farm._id}>
                        {farm.farmName} - {farm.district}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="cp-field">
                  <label>Select Crop from Library</label>

                  <select
                    value={form.cropInformation}
                    onChange={(event) =>
                      handleCropSelection(event.target.value)
                    }
                  >
                    <option value="">Choose crop (optional)</option>

                    {cropLibrary.map((crop) => (
                      <option value={crop._id} key={crop._id}>
                        {crop.cropName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="cp-field">
                  <label>Crop Name *</label>

                  <input
                    name="cropName"
                    value={form.cropName}
                    onChange={handleFormChange}
                    placeholder="e.g. Wheat, Sugarcane, Soybean"
                    minLength="2"
                    maxLength="80"
                    required
                  />
                </div>

                <div className="cp-field">
                  <label>Season *</label>

                  <select
                    name="season"
                    value={form.season}
                    onChange={handleFormChange}
                    required
                  >
                    {[
                      "Kharif",
                      "Rabi",
                      "Zaid",
                      "Year-round",
                      "Multiple seasons"
                    ].map((season) => (
                      <option value={season} key={season}>
                        {season}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="cp-field">
                  <label>Cultivation Area *</label>

                  <input
                    type="number"
                    name="area"
                    value={form.area}
                    onChange={handleFormChange}
                    min="0.1"
                    step="0.01"
                    placeholder="Enter area"
                    required
                  />
                </div>

                <div className="cp-field">
                  <label>Land Unit *</label>

                  <select
                    name="landUnit"
                    value={form.landUnit}
                    onChange={handleFormChange}
                  >
                    <option value="Acre">Acre</option>
                    <option value="Hectare">Hectare</option>
                  </select>
                </div>

                <div className="cp-field">
                  <label>Sowing Date *</label>

                  <input
                    type="date"
                    name="sowingDate"
                    value={form.sowingDate}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="cp-field">
                  <label>Expected Harvest Date *</label>

                  <input
                    type="date"
                    name="expectedHarvestDate"
                    value={form.expectedHarvestDate}
                    onChange={handleFormChange}
                    min={form.sowingDate || undefined}
                    required
                  />
                </div>

                {editingId && (
                  <div className="cp-field">
                    <label>Crop Status</label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleFormChange}
                    >
                      {[
                        "Planned",
                        "Planted",
                        "Growing",
                        "Harvested",
                        "Cancelled"
                      ].map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="cp-field full">
                  <label>Additional Notes</label>

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleFormChange}
                    rows="3"
                    maxLength="1000"
                    placeholder="Add details about your cultivation plan..."
                  />
                </div>
              </div>

              <div className="cp-form-actions">
                <button
                  type="button"
                  className="cp-secondary-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="cp-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Plan"
                    : "Save Crop Plan"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Add Task Form */}
      {showTaskForm && selectedPlan && (
        <div className="cp-form-card">
          <div className="cp-form-heading">
            <div>
              <h4>Add Farming Activity</h4>
              <p>For {selectedPlan.cropName}</p>
            </div>

            <button
              type="button"
              className="cp-close-btn"
              onClick={() => setShowTaskForm(false)}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={handleAddTask}>
            <div className="cp-form-grid">
              <div className="cp-field">
                <label>Task Title *</label>

                <input
                  value={taskForm.title}
                  onChange={(event) =>
                    setTaskForm((previous) => ({
                      ...previous,
                      title: event.target.value
                    }))
                  }
                  placeholder="e.g. Apply fertilizer"
                  minLength="2"
                  maxLength="100"
                  required
                />
              </div>

              <div className="cp-field">
                <label>Activity Type *</label>

                <select
                  value={taskForm.category}
                  onChange={(event) =>
                    setTaskForm((previous) => ({
                      ...previous,
                      category: event.target.value
                    }))
                  }
                >
                  {[
                    "Sowing",
                    "Irrigation",
                    "Fertilizer",
                    "Pesticide",
                    "Weeding",
                    "Monitoring",
                    "Harvesting",
                    "Other"
                  ].map((category) => (
                    <option value={category} key={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="cp-field">
                <label>Due Date *</label>

                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(event) =>
                    setTaskForm((previous) => ({
                      ...previous,
                      dueDate: event.target.value
                    }))
                  }
                  required
                />
              </div>

              <div className="cp-field full">
                <label>Description</label>

                <textarea
                  rows="3"
                  maxLength="500"
                  value={taskForm.description}
                  onChange={(event) =>
                    setTaskForm((previous) => ({
                      ...previous,
                      description: event.target.value
                    }))
                  }
                  placeholder="Describe the farming activity..."
                />
              </div>
            </div>

            <div className="cp-form-actions">
              <button
                type="button"
                className="cp-secondary-btn"
                onClick={() => setShowTaskForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="cp-primary-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Add Activity"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Farming Calendar */}
      <section className="cp-calendar-card">
        <div className="cp-section-heading">
          <div>
            <h4>Farming Calendar</h4>
            <p>
              View sowing, harvesting and scheduled activities.
            </p>
          </div>

          <div className="cp-calendar-controls">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              <i className="bi bi-chevron-left"></i>
            </button>

            <strong>
              {calendarDate.toLocaleString("en-IN", {
                month: "long",
                year: "numeric"
              })}
            </strong>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>

        <div className="cp-calendar-grid">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <div className="cp-calendar-weekday" key={day}>
                {day}
              </div>
            )
          )}

          {calendarCells.map((day, index) => (
            <div className="cp-calendar-day" key={index}>
              {day && (
                <>
                  <span className="cp-day-number">{day}</span>

                  <div className="cp-day-events">
                    {getEventsForDay(day)
                      .slice(0, 2)
                      .map((event, eventIndex) => (
                        <span
                          className={`cp-calendar-event ${event.type}`}
                          key={eventIndex}
                          title={event.label}
                        >
                          {event.label}
                        </span>
                      ))}

                    {getEventsForDay(day).length > 2 && (
                      <small>
                        +{getEventsForDay(day).length - 2} more
                      </small>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="cp-calendar-legend">
          <span><i className="sowing"></i> Sowing</span>
          <span><i className="harvest"></i> Harvest</span>
          <span><i className="task"></i> Pending task</span>
          <span><i className="completed"></i> Completed task</span>
        </div>
      </section>

      {/* My Crop Plans */}
      <section className="cp-plans-section">
        <div className="cp-section-heading">
          <div>
            <h4>My Crop Plans</h4>
            <p>
              Manage and monitor all your cultivation plans.
            </p>
          </div>

          <button
            type="button"
            className="cp-outline-btn"
            onClick={loadData}
          >
            <i className="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>

        {/* Search and Filter */}
        <div className="cp-filter-row">
          <div className="cp-search-box">
            <i className="bi bi-search"></i>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search crop or farm..."
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            {[
              "All",
              "Planned",
              "Planted",
              "Growing",
              "Harvested",
              "Cancelled"
            ].map((status) => (
              <option value={status} key={status}>
                {status} Plans
              </option>
            ))}
          </select>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="cp-empty-state">
            <i className="bi bi-calendar2-plus"></i>

            <h5>No crop plans found</h5>

            <p>
              Create your first crop plan to organize your farming
              activities.
            </p>

            <button
              type="button"
              className="cp-primary-btn"
              onClick={openCreateForm}
            >
              Create Crop Plan
            </button>
          </div>
        ) : (
          <div className="cp-plan-grid">
            {filteredPlans.map((plan) => {
              const pending = (plan.tasks || []).filter(
                (task) => task.status === "Pending"
              ).length;

              const completed = (plan.tasks || []).filter(
                (task) => task.status === "Completed"
              ).length;

              const totalTasks = pending + completed;

              return (
                <article className="cp-plan-card" key={plan._id}>
                  <div className="cp-plan-top">
                    <div className="cp-plan-icon">
                      <i className="bi bi-flower1"></i>
                    </div>

                    <span className={statusClass(plan.status)}>
                      {plan.status}
                    </span>
                  </div>

                  <h5>{plan.cropName}</h5>

                  <p className="cp-plan-farm">
                    <i className="bi bi-geo-alt"></i>
                    {plan.farm?.farmName || "Registered farm"}
                  </p>

                  <div className="cp-plan-details">
                    <div>
                      <span>Season</span>
                      <strong>{plan.season}</strong>
                    </div>

                    <div>
                      <span>Area</span>
                      <strong>
                        {plan.area} {plan.landUnit}
                      </strong>
                    </div>

                    <div>
                      <span>Sowing</span>
                      <strong>{getDate(plan.sowingDate)}</strong>
                    </div>

                    <div>
                      <span>Expected Harvest</span>
                      <strong>
                        {getDate(plan.expectedHarvestDate)}
                      </strong>
                    </div>
                  </div>

                  <div className="cp-task-progress">
                    <div>
                      <span>Activity progress</span>
                      <strong>
                        {completed}/{totalTasks}
                      </strong>
                    </div>

                    <div className="cp-progress-track">
                      <div
                        style={{
                          width: `${
                            totalTasks
                              ? (completed / totalTasks) * 100
                              : 0
                          }%`
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Plan Action Buttons */}
                  <div className="cp-plan-actions">
                    <button
                      type="button"
                      onClick={() => openTaskForm(plan)}
                      disabled={actionLoading}
                    >
                      <i className="bi bi-plus-circle"></i>
                      Add Task
                    </button>

                    <button
                      type="button"
                      onClick={() => handleViewTasks(plan)}
                      disabled={actionLoading}
                    >
                      <i className="bi bi-list-check"></i>
                      View Tasks
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(plan)}
                      aria-label="Edit plan"
                    >
                      <i className="bi bi-pencil-square"></i>
                    </button>

                    <button
                      type="button"
                      className="delete"
                      onClick={() => handleDelete(plan._id)}
                      aria-label="Delete plan"
                      disabled={actionLoading}
                    >
                      <i className="bi bi-trash3"></i>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Selected Plan Tasks */}
      {selectedPlan && !showTaskForm && (
        <section className="cp-task-panel">
          <div className="cp-section-heading">
            <div>
              <h4>
                {selectedPlan.cropName} — Farming Activities
              </h4>

              <p>
                Manage the tasks for this crop plan.
              </p>
            </div>

            <button
              type="button"
              className="cp-close-btn"
              onClick={() => setSelectedPlan(null)}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          {(selectedPlan.tasks || []).length === 0 ? (
            <p className="cp-no-tasks">
              No activities added yet. Add your first task.
            </p>
          ) : (
            <div className="cp-task-list">
              {selectedPlan.tasks.map((task) => (
                <div className="cp-task-row" key={task._id}>
                  <button
                    type="button"
                    className={`cp-task-check ${
                      task.status === "Completed" ? "checked" : ""
                    }`}
                    onClick={() => toggleTask(selectedPlan, task)}
                    aria-label="Toggle task status"
                    disabled={actionLoading}
                  >
                    <i className="bi bi-check-lg"></i>
                  </button>

                  <div className="cp-task-content">
                    <strong
                      className={
                        task.status === "Completed" ? "task-done" : ""
                      }
                    >
                      {task.title}
                    </strong>

                    <span>
                      {task.category} · Due {getDate(task.dueDate)}
                    </span>

                    {task.description && (
                      <p>{task.description}</p>
                    )}
                  </div>

                  <span
                    className={`cp-task-status ${(
                      task.status || "Pending"
                    ).toLowerCase()}`}
                  >
                    {task.status}
                  </span>

                  <button
                    type="button"
                    className="cp-task-delete"
                    onClick={() => deleteTask(selectedPlan, task)}
                    disabled={actionLoading}
                    aria-label="Delete task"
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default CropPlanning;
