
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./Inventory.css";

const API_URL = "http://localhost:5000/api/inventory";

const categories = [
  "Seeds",
  "Fertilizer",
  "Pesticides",
  "Tools",
  "Equipment",
  "Irrigation",
  "Other"
];

const units = [
  "Kg",
  "Gram",
  "Litre",
  "Millilitre",
  "Packet",
  "Bag",
  "Piece",
  "Bottle",
  "Box",
  "Other"
];

const initialForm = {
  itemName: "",
  category: "Seeds",
  quantity: "",
  unit: "Kg",
  minimumStock: "5",
  purchasePrice: "0",
  purchaseDate: "",
  expiryDate: "",
  supplier: "",
  notes: ""
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value || 0);

const Inventory = () => {
  const { token } = useAuth();

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    totalItems: 0,
    lowStockCount: 0,
    totalQuantity: 0,
    totalStockValue: 0
  });

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [stockItem, setStockItem] = useState(null);
  const [stockAction, setStockAction] = useState("Add");
  const [stockQuantity, setStockQuantity] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`
    }),
    [token]
  );

  const loadInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/my`, { headers });

      setItems(response.data.items || []);
      setSummary(
        response.data.summary || {
          totalItems: 0,
          lowStockCount: 0,
          totalQuantity: 0,
          totalStockValue: 0
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load inventory."
      );
    } finally {
      setLoading(false);
    }
  }, [headers]);

  useEffect(() => {
    if (token) {
      loadInventory();
    } else {
      setLoading(false);
      setError("Please log in again to access your inventory.");
    }
  }, [token, loadInventory]);

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setShowForm(true);
    setStockItem(null);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEditForm = (item) => {
    setEditingId(item._id);

    setForm({
      itemName: item.itemName,
      category: item.category,
      quantity: String(item.quantity),
      unit: item.unit,
      minimumStock: String(item.minimumStock),
      purchasePrice: String(item.purchasePrice ?? 0),
      purchaseDate: item.purchaseDate
        ? new Date(item.purchaseDate).toISOString().split("T")[0]
        : "",
      expiryDate: item.expiryDate
        ? new Date(item.expiryDate).toISOString().split("T")[0]
        : "",
      supplier: item.supplier || "",
      notes: item.notes || ""
    });

    setShowForm(true);
    setStockItem(null);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...initialForm });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.itemName.trim().length < 2) {
      setError("Item name must contain at least 2 characters.");
      return;
    }

    if (form.quantity === "" || Number(form.quantity) < 0) {
      setError("Enter a valid quantity.");
      return;
    }

    if (
      form.minimumStock === "" ||
      Number(form.minimumStock) < 0
    ) {
      setError("Enter a valid minimum stock quantity.");
      return;
    }

    if (
      form.purchasePrice === "" ||
      Number(form.purchasePrice) < 0
    ) {
      setError("Enter a valid purchase price.");
      return;
    }

    if (
      form.purchaseDate &&
      form.expiryDate &&
      form.expiryDate < form.purchaseDate
    ) {
      setError("Expiry date cannot be before purchase date.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        itemName: form.itemName.trim(),
        quantity: Number(form.quantity),
        minimumStock: Number(form.minimumStock),
        purchasePrice: Number(form.purchasePrice)
      };

      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload, { headers });
        setSuccess("Inventory item updated successfully.");
      } else {
        await axios.post(API_URL, payload, { headers });
        setSuccess("Inventory item added successfully.");
      }

      closeForm();
      await loadInventory();

      setSuccess(
        editingId
          ? "Inventory item updated successfully."
          : "Inventory item added successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save inventory item."
      );
    } finally {
      setSaving(false);
    }
  };

  const openStockForm = (item, action) => {
    setStockItem(item);
    setStockAction(action);
    setStockQuantity("");
    setShowForm(false);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStockAdjustment = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const amount = Number(stockQuantity);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a quantity greater than zero.");
      return;
    }

    if (stockAction === "Use" && amount > stockItem.quantity) {
      setError(
        `Only ${stockItem.quantity} ${stockItem.unit} is currently available.`
      );
      return;
    }

    try {
      setSaving(true);

      const response = await axios.patch(
        `${API_URL}/${stockItem._id}/stock`,
        {
          action: stockAction,
          quantity: amount
        },
        { headers }
      );

      setSuccess(response.data.message);
      setStockItem(null);
      setStockQuantity("");
      await loadInventory();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update stock."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this inventory item?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await axios.delete(`${API_URL}/${id}`, { headers });

      setSuccess("Inventory item deleted successfully.");
      await loadInventory();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete inventory item."
      );
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.itemName.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.supplier?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;

    const isLowStock = item.quantity <= item.minimumStock;

    const matchesStock =
      stockFilter === "All" ||
      (stockFilter === "Low" && isLowStock) ||
      (stockFilter === "Available" && !isLowStock);

    return matchesSearch && matchesCategory && matchesStock;
  });

  const getStockStatus = (item) => {
    if (item.quantity <= 0) {
      return { label: "Out of Stock", className: "stock-out" };
    }

    if (item.quantity <= item.minimumStock) {
      return { label: "Low Stock", className: "stock-low" };
    }

    return { label: "In Stock", className: "stock-good" };
  };

  const closeStockForm = () => {
    setStockItem(null);
    setStockQuantity("");
  };

  if (loading) {
    return (
      <div className="inventory-loading">
        <div className="spinner-border text-success" role="status" />
        <p>Loading inventory...</p>
      </div>
    );
  }

  return (
    <div className="inventory-page">
      {/* Header */}
      <div className="inventory-header">
        <div>
          <span className="inventory-eyebrow">FARM RESOURCE MANAGEMENT</span>
          <h1>Inventory Management</h1>
          <p>
            Manage your farming supplies, monitor stock and record usage.
          </p>
        </div>

        <button className="inventory-add-btn" onClick={openAddForm}>
          <i className="bi bi-plus-lg"></i> Add New Item
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="inventory-alert inventory-alert-error">
          <i className="bi bi-exclamation-circle"></i>
          <span>{error}</span>
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="inventory-alert inventory-alert-success">
          <i className="bi bi-check-circle"></i>
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      {/* Summary */}
      <div className="inventory-summary-grid">
        <div className="inventory-summary-card">
          <div className="inventory-icon inventory-icon-green">
            <i className="bi bi-box-seam"></i>
          </div>
          <div>
            <span>Total Items</span>
            <h2>{summary.totalItems}</h2>
            <small>Different inventory items</small>
          </div>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-icon inventory-icon-orange">
            <i className="bi bi-exclamation-triangle"></i>
          </div>
          <div>
            <span>Low Stock Alerts</span>
            <h2>{summary.lowStockCount}</h2>
            <small>Items needing restocking</small>
          </div>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-icon inventory-icon-blue">
            <i className="bi bi-stack"></i>
          </div>
          <div>
            <span>Total Quantity</span>
            <h2>{Number(summary.totalQuantity).toLocaleString("en-IN")}</h2>
            <small>Combined units across items</small>
          </div>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-icon inventory-icon-purple">
            <i className="bi bi-currency-rupee"></i>
          </div>
          <div>
            <span>Estimated Stock Value</span>
            <h2>{money(summary.totalStockValue)}</h2>
            <small>Quantity × purchase price</small>
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {summary.lowStockCount > 0 && (
        <div className="inventory-low-alert">
          <div className="inventory-low-alert-icon">
            <i className="bi bi-exclamation-triangle-fill"></i>
          </div>

          <div>
            <strong>Low Stock Warning</strong>
            <p>
              You have {summary.lowStockCount} item(s) at or below their
              minimum stock level. Check your inventory and restock when needed.
            </p>
          </div>

          <button
            onClick={() => setStockFilter("Low")}
            type="button"
          >
            View Items
          </button>
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <section className="inventory-form-section">
          <div className="inventory-section-heading">
            <div>
              <h2>{editingId ? "Edit Inventory Item" : "Add Inventory Item"}</h2>
              <p>Enter the details of your farm supply.</p>
            </div>

            <button
              type="button"
              className="inventory-close-btn"
              onClick={closeForm}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="inventory-form-grid">
              <div className="inventory-field">
                <label>Item Name *</label>
                <input
                  type="text"
                  name="itemName"
                  value={form.itemName}
                  onChange={handleChange}
                  placeholder="e.g. Wheat Seeds"
                  minLength="2"
                  maxLength="100"
                  required
                />
              </div>

              <div className="inventory-field">
                <label>Category *</label>
                <select
                  name="category"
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

              <div className="inventory-field">
                <label>Available Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  placeholder="Enter quantity"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="inventory-field">
                <label>Unit *</label>
                <select
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  required
                >
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div className="inventory-field">
                <label>Minimum Stock Level *</label>
                <input
                  type="number"
                  name="minimumStock"
                  value={form.minimumStock}
                  onChange={handleChange}
                  placeholder="e.g. 5"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="inventory-field">
                <label>Purchase Price per Unit (₹)</label>
                <input
                  type="number"
                  name="purchasePrice"
                  value={form.purchasePrice}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="inventory-field">
                <label>Purchase Date</label>
                <input
                  type="date"
                  name="purchaseDate"
                  value={form.purchaseDate}
                  onChange={handleChange}
                />
              </div>

              <div className="inventory-field">
                <label>Expiry Date</label>
                <input
                  type="date"
                  name="expiryDate"
                  value={form.expiryDate}
                  onChange={handleChange}
                  min={form.purchaseDate || undefined}
                />
              </div>

              <div className="inventory-field">
                <label>Supplier Name</label>
                <input
                  type="text"
                  name="supplier"
                  value={form.supplier}
                  onChange={handleChange}
                  placeholder="Enter supplier name"
                  maxLength="100"
                />
              </div>

              <div className="inventory-field inventory-full-width">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="3"
                  maxLength="500"
                  placeholder="Add additional details..."
                />
              </div>
            </div>

            <div className="inventory-form-actions">
              <button
                type="button"
                className="inventory-cancel-btn"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="inventory-save-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : editingId ? "Update Item" : "Save Item"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Stock Adjustment Form */}
      {stockItem && (
        <section className="inventory-form-section stock-adjustment-section">
          <div className="inventory-section-heading">
            <div>
              <h2>{stockAction === "Add" ? "Add New Stock" : "Record Stock Usage"}</h2>
              <p>
                {stockItem.itemName} — Available: {stockItem.quantity}{" "}
                {stockItem.unit}
              </p>
            </div>

            <button
              type="button"
              className="inventory-close-btn"
              onClick={closeStockForm}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={handleStockAdjustment}>
            <div className="inventory-type-selector">
              <button
                type="button"
                className={stockAction === "Add" ? "selected-add" : ""}
                onClick={() => {
                  setStockAction("Add");
                  setStockQuantity("");
                  setError("");
                }}
              >
                <i className="bi bi-plus-circle"></i> Add Stock
              </button>

              <button
                type="button"
                className={stockAction === "Use" ? "selected-use" : ""}
                onClick={() => {
                  setStockAction("Use");
                  setStockQuantity("");
                  setError("");
                }}
              >
                <i className="bi bi-dash-circle"></i> Use Stock
              </button>
            </div>

            <div className="inventory-field stock-quantity-field">
              <label>Quantity ({stockItem.unit}) *</label>
              <input
                type="number"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                placeholder="Enter quantity"
                min="0.01"
                step="0.01"
                max={stockAction === "Use" ? stockItem.quantity : undefined}
                required
              />
            </div>

            <div className="inventory-form-actions">
              <button
                type="button"
                className="inventory-cancel-btn"
                onClick={closeStockForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="inventory-save-btn"
                disabled={saving}
              >
                {saving ? "Processing..." : "Confirm Stock Update"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Inventory Table */}
      <section className="inventory-table-section">
        <div className="inventory-section-heading">
          <div>
            <h2>My Farm Inventory</h2>
            <p>View, update and manage your available farming supplies.</p>
          </div>

          <span className="inventory-count">
            {filteredItems.length} Items
          </span>
        </div>

        <div className="inventory-filters">
          <div className="inventory-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search item or supplier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
          >
            <option value="All">All Stock</option>
            <option value="Low">Low / Out of Stock</option>
            <option value="Available">Above Minimum Level</option>
          </select>
        </div>

        {filteredItems.length === 0 ? (
          <div className="inventory-empty">
            <div className="inventory-empty-icon">
              <i className="bi bi-box-seam"></i>
            </div>

            <h3>No Inventory Items Found</h3>
            <p>
              {items.length === 0
                ? "Add your first farm supply to start managing your inventory."
                : "Try changing your search or filters."}
            </p>

            {items.length === 0 && (
              <button className="inventory-add-btn" onClick={openAddForm}>
                <i className="bi bi-plus-lg"></i> Add First Item
              </button>
            )}
          </div>
        ) : (
          <div className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Item Details</th>
                  <th>Category</th>
                  <th>Available Stock</th>
                  <th>Minimum Stock</th>
                  <th>Purchase Price</th>
                  <th>Stock Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => {
                  const status = getStockStatus(item);

                  return (
                    <tr key={item._id}>
                      <td>
                        <div className="inventory-item-name">
                          <strong>{item.itemName}</strong>
                          <small>
                            {item.supplier
                              ? `Supplier: ${item.supplier}`
                              : "No supplier added"}
                          </small>
                        </div>
                      </td>

                      <td>{item.category}</td>

                      <td>
                        <strong className="inventory-quantity">
                          {item.quantity} {item.unit}
                        </strong>
                      </td>

                      <td>
                        {item.minimumStock} {item.unit}
                      </td>

                      <td>{money(item.purchasePrice)} / {item.unit}</td>

                      <td>
                        <span className={`inventory-status ${status.className}`}>
                          {status.label}
                        </span>
                      </td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            type="button"
                            title="Add Stock"
                            className="action-add"
                            onClick={() => openStockForm(item, "Add")}
                          >
                            <i className="bi bi-plus-lg"></i>
                          </button>

                          <button
                            type="button"
                            title="Use Stock"
                            className="action-use"
                            onClick={() => openStockForm(item, "Use")}
                          >
                            <i className="bi bi-dash-lg"></i>
                          </button>

                          <button
                            type="button"
                            title="Edit"
                            className="action-edit"
                            onClick={() => openEditForm(item)}
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>

                          <button
                            type="button"
                            title="Delete"
                            className="action-delete"
                            onClick={() => handleDelete(item._id)}
                          >
                            <i className="bi bi-trash3"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Inventory;
