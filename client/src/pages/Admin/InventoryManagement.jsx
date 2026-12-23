
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./InventoryManagement.css";

const API_URL = "http://localhost:5000/api/admin/inventory";

const categories = [
  "Seeds",
  "Fertilizer",
  "Pesticides",
  "Tools",
  "Equipment",
  "Irrigation",
  "Other"
];

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getStockClass = (condition) => {
  if (condition === "Out of Stock") return "inventory-out";
  if (condition === "Low Stock") return "inventory-low";
  return "inventory-good";
};

const InventoryManagement = () => {
  const { token } = useAuth();

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    totalItems: 0,
    totalStockValue: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    inStockCount: 0
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [stockStatus, setStockStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          search,
          category,
          stockStatus
        }
      });

      if (response.data.success) {
        setItems(response.data.items || []);
        setSummary(response.data.summary || {});
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load inventory records."
      );
    } finally {
      setLoading(false);
    }
  }, [token, search, category, stockStatus]);

  useEffect(() => {
    if (token) fetchInventory();
  }, [token, fetchInventory]);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setStockStatus("");
  };

  const hasFilters = Boolean(search || category || stockStatus);

  const handleViewDetails = async (item) => {
    try {
      const response = await axios.get(`${API_URL}/${item._id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setSelectedItem(response.data.item);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load item details."
      );
    }
  };

  return (
    <div className="admin-inventory-page">

      {/* Header */}
      <div className="admin-inventory-header">
        <div>
          <span className="inventory-eyebrow">
            <i className="bi bi-box-seam"></i>
            FARMER STOCK MANAGEMENT
          </span>

          <h1>Inventory Monitoring</h1>

          <p>
            Monitor agricultural stock, purchase values and inventory
            availability across all registered farmers.
          </p>
        </div>

        <button
          className="inventory-refresh-btn"
          onClick={fetchInventory}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i>
          {loading ? "Refreshing..." : "Refresh Inventory"}
        </button>
      </div>

      {error && (
        <div className="inventory-error">
          <i className="bi bi-exclamation-circle-fill"></i>
          <span>{error}</span>
          <button onClick={fetchInventory}>Retry</button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="inventory-stats-grid">

        <div className="inventory-stat-card">
          <div className="inventory-stat-top">
            <div className="inventory-stat-icon icon-total">
              <i className="bi bi-boxes"></i>
            </div>
            <span>Total Items</span>
          </div>
          <h2>{summary.totalItems || 0}</h2>
          <p>Items in current view</p>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-top">
            <div className="inventory-stat-icon icon-value">
              <i className="bi bi-currency-rupee"></i>
            </div>
            <span>Total Stock Value</span>
          </div>
          <h2>{formatCurrency(summary.totalStockValue)}</h2>
          <p>Based on quantity × purchase price</p>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-top">
            <div className="inventory-stat-icon icon-low">
              <i className="bi bi-exclamation-triangle"></i>
            </div>
            <span>Low Stock</span>
          </div>
          <h2>{summary.lowStockCount || 0}</h2>
          <p>Items at or below minimum stock</p>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-top">
            <div className="inventory-stat-icon icon-out">
              <i className="bi bi-x-octagon"></i>
            </div>
            <span>Out of Stock</span>
          </div>
          <h2>{summary.outOfStockCount || 0}</h2>
          <p>Items with zero quantity</p>
        </div>
      </div>

      {/* Stock overview */}
      <div className="inventory-overview-card">
        <div className="inventory-overview-heading">
          <div>
            <h2>Stock Availability</h2>
            <p>Inventory condition across the current selection</p>
          </div>
          <i className="bi bi-bar-chart-line"></i>
        </div>

        <div className="inventory-overview-grid">
          <div className="inventory-overview-item">
            <span className="overview-dot dot-green"></span>
            <div>
              <strong>{summary.inStockCount || 0}</strong>
              <small>In Stock</small>
            </div>
          </div>

          <div className="inventory-overview-item">
            <span className="overview-dot dot-orange"></span>
            <div>
              <strong>{summary.lowStockCount || 0}</strong>
              <small>Low Stock</small>
            </div>
          </div>

          <div className="inventory-overview-item">
            <span className="overview-dot dot-red"></span>
            <div>
              <strong>{summary.outOfStockCount || 0}</strong>
              <small>Out of Stock</small>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <section className="inventory-table-card">

        <div className="inventory-section-heading">
          <div>
            <h2>All Farmer Inventory</h2>
            <p>Review stock records submitted by registered farmers.</p>
          </div>

          <span className="inventory-record-count">
            {items.length} records
          </span>
        </div>

        {/* Filters */}
        <div className="inventory-filters">

          <div className="inventory-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search item, farmer or supplier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={stockStatus}
            onChange={(e) => setStockStatus(e.target.value)}
          >
            <option value="">All Stock Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

          {hasFilters && (
            <button
              className="inventory-clear-btn"
              onClick={clearFilters}
            >
              <i className="bi bi-x-circle"></i>
              Clear Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="inventory-loading">
            <div className="inventory-spinner"></div>
            <p>Loading inventory records...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="inventory-empty">
            <i className="bi bi-inboxes"></i>
            <h3>No Inventory Records Found</h3>
            <p>
              No farmer inventory items match your selected filters.
            </p>
            {hasFilters && (
              <button onClick={clearFilters}>Clear Filters</button>
            )}
          </div>
        ) : (
          <div className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Item Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Minimum Stock</th>
                  <th>Purchase Price</th>
                  <th>Stock Status</th>
                  <th>Expiry Date</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="inventory-farmer">
                        <div className="inventory-avatar">
                          {(item.farmer?.name || "F")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <strong>
                            {item.farmer?.name || "Unknown Farmer"}
                          </strong>
                          <small>
                            {item.farmer?.email || "Email unavailable"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong className="inventory-item-name">
                        {item.itemName}
                      </strong>
                      <small className="inventory-supplier">
                        {item.supplier || "No supplier"}
                      </small>
                    </td>

                    <td>
                      <span className="inventory-category">
                        {item.category}
                      </span>
                    </td>

                    <td>
                      <strong className="inventory-quantity">
                        {item.quantity} {item.unit}
                      </strong>
                    </td>

                    <td>
                      {item.minimumStock} {item.unit}
                    </td>

                    <td>
                      <strong>
                        {formatCurrency(item.purchasePrice)}
                      </strong>
                    </td>

                    <td>
                      <span className={`inventory-status ${getStockClass(item.stockCondition)}`}>
                        {item.stockCondition}
                      </span>
                    </td>

                    <td>{formatDate(item.expiryDate)}</td>

                    <td>
                      <button
                        className="inventory-view-btn"
                        onClick={() => handleViewDetails(item)}
                      >
                        <i className="bi bi-eye"></i>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Item Details Modal */}
      {selectedItem && (
        <div
          className="inventory-modal-overlay"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="inventory-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inventory-modal-header">
              <div>
                <span>INVENTORY ITEM DETAILS</span>
                <h2>{selectedItem.itemName}</h2>
              </div>

              <button onClick={() => setSelectedItem(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="inventory-modal-body">

              <div className="inventory-modal-status">
                <span className={`inventory-status ${getStockClass(selectedItem.stockCondition)}`}>
                  {selectedItem.stockCondition}
                </span>
                <strong>
                  {selectedItem.quantity} {selectedItem.unit}
                </strong>
              </div>

              <div className="inventory-detail-grid">
                <div>
                  <span>Farmer Name</span>
                  <strong>{selectedItem.farmer?.name || "Unknown Farmer"}</strong>
                </div>

                <div>
                  <span>Farmer Email</span>
                  <strong>{selectedItem.farmer?.email || "—"}</strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>{selectedItem.category}</strong>
                </div>

                <div>
                  <span>Minimum Stock</span>
                  <strong>
                    {selectedItem.minimumStock} {selectedItem.unit}
                  </strong>
                </div>

                <div>
                  <span>Purchase Price Per Unit</span>
                  <strong>{formatCurrency(selectedItem.purchasePrice)}</strong>
                </div>

                <div>
                  <span>Estimated Stock Value</span>
                  <strong>
                    {formatCurrency(
                      Number(selectedItem.quantity) *
                      Number(selectedItem.purchasePrice)
                    )}
                  </strong>
                </div>

                <div>
                  <span>Purchase Date</span>
                  <strong>{formatDate(selectedItem.purchaseDate)}</strong>
                </div>

                <div>
                  <span>Expiry Date</span>
                  <strong>{formatDate(selectedItem.expiryDate)}</strong>
                </div>

                <div>
                  <span>Supplier</span>
                  <strong>{selectedItem.supplier || "—"}</strong>
                </div>

                <div>
                  <span>Added On</span>
                  <strong>{formatDate(selectedItem.createdAt)}</strong>
                </div>
              </div>

              <div className="inventory-detail-notes">
                <span>Notes</span>
                <p>{selectedItem.notes || "No additional notes."}</p>
              </div>

              <div className="inventory-detail-id">
                <span>Inventory ID</span>
                <code>{selectedItem._id}</code>
              </div>
            </div>

            <div className="inventory-modal-footer">
              <button onClick={() => setSelectedItem(null)}>
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;
