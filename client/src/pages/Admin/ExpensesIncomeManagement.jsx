
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./ExpensesIncomeManagement.css";

const API_URL = "http://localhost:5000/api/admin/expenses";

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    : "—";

const ExpensesIncomeManagement = () => {
  const { token } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    profit: 0,
    totalTransactions: 0,
    incomeCount: 0,
    expenseCount: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          search,
          type,
          category,
          startDate,
          endDate
        }
      });

      if (response.data.success) {
        setTransactions(response.data.transactions || []);
        setSummary(response.data.summary || {});
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load financial records. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [token, search, type, category, startDate, endDate]);

  useEffect(() => {
    if (token) fetchTransactions();
  }, [token, fetchTransactions]);

  const clearFilters = () => {
    setSearch("");
    setType("");
    setCategory("");
    setStartDate("");
    setEndDate("");
  };

  const profitIsPositive = summary.profit >= 0;

  const categoryOptions = [
    "Seeds",
    "Fertilizer",
    "Pesticides",
    "Labour",
    "Irrigation",
    "Equipment",
    "Machinery",
    "Transportation",
    "Crop Sale",
    "Other"
  ];

  const hasFilters = search || type || category || startDate || endDate;

  return (
    <div className="admin-finance-page">
      <div className="admin-finance-header">
        <div>
          <span className="admin-finance-eyebrow">
            <i className="bi bi-wallet2"></i> FARMER FINANCIAL MANAGEMENT
          </span>
          <h1>Expenses & Income</h1>
          <p>
            Monitor financial transactions and understand the overall
            financial activity recorded by farmers.
          </p>
        </div>

        <button
          className="finance-refresh-btn"
          onClick={fetchTransactions}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise"></i>
          {loading ? "Refreshing..." : "Refresh Records"}
        </button>
      </div>

      {error && (
        <div className="finance-error">
          <i className="bi bi-exclamation-circle"></i>
          {error}
          <button onClick={fetchTransactions}>Retry</button>
        </div>
      )}

      {/* Financial summary */}
      <div className="finance-summary-grid">
        <div className="finance-summary-card income-card">
          <div className="finance-card-top">
            <div className="finance-icon">
              <i className="bi bi-graph-up-arrow"></i>
            </div>
            <span>Total Income</span>
          </div>
          <h2>{formatCurrency(summary.totalIncome)}</h2>
          <p>{summary.incomeCount || 0} income records</p>
        </div>

        <div className="finance-summary-card expense-card">
          <div className="finance-card-top">
            <div className="finance-icon">
              <i className="bi bi-graph-down-arrow"></i>
            </div>
            <span>Total Expenses</span>
          </div>
          <h2>{formatCurrency(summary.totalExpenses)}</h2>
          <p>{summary.expenseCount || 0} expense records</p>
        </div>

        <div className={`finance-summary-card ${profitIsPositive ? "profit-card" : "loss-card"}`}>
          <div className="finance-card-top">
            <div className="finance-icon">
              <i className={`bi ${profitIsPositive ? "bi-cash-coin" : "bi-exclamation-triangle"}`}></i>
            </div>
            <span>Net {profitIsPositive ? "Profit" : "Loss"}</span>
          </div>
          <h2>{formatCurrency(Math.abs(summary.profit || 0))}</h2>
          <p>
            {profitIsPositive
              ? "Income is higher than expenses"
              : "Expenses are higher than income"}
          </p>
        </div>

        <div className="finance-summary-card records-card">
          <div className="finance-card-top">
            <div className="finance-icon">
              <i className="bi bi-receipt"></i>
            </div>
            <span>Total Records</span>
          </div>
          <h2>{summary.totalTransactions || 0}</h2>
          <p>Transactions in current view</p>
        </div>
      </div>

      {/* Filters */}
      <section className="finance-content-card">
        <div className="finance-section-heading">
          <div>
            <h2>Farmer Transactions</h2>
            <p>Search and review submitted financial records.</p>
          </div>
          <span className="finance-record-count">
            {transactions.length} records
          </span>
        </div>

        <div className="finance-filters">
          <div className="finance-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search farmer, email, title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All Types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categoryOptions.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Start date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />

          <input
            type="date"
            aria-label="End date"
            min={startDate || undefined}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />

          {hasFilters && (
            <button className="finance-clear-btn" onClick={clearFilters}>
              <i className="bi bi-x-circle"></i> Clear
            </button>
          )}
        </div>

        {/* Transactions table */}
        {loading ? (
          <div className="finance-loading">
            <div className="finance-spinner"></div>
            <p>Loading farmer financial records...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="finance-empty">
            <i className="bi bi-receipt-cutoff"></i>
            <h3>No transactions found</h3>
            <p>
              No financial records match the selected filters.
            </p>
            {hasFilters && (
              <button onClick={clearFilters}>Clear Filters</button>
            )}
          </div>
        ) : (
          <div className="finance-table-wrapper">
            <table className="finance-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Date</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="finance-farmer-cell">
                        <div className="finance-avatar">
                          {(item.farmer?.name || "F").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{item.farmer?.name || "Unknown Farmer"}</strong>
                          <small>{item.farmer?.email || "Email unavailable"}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong className="finance-transaction-title">
                        {item.title}
                      </strong>
                      <small className="finance-description">
                        {item.description || "No description"}
                      </small>
                    </td>

                    <td>
                      <span className="finance-category">
                        {item.category}
                      </span>
                    </td>

                    <td>
                      <span className={`finance-type ${item.type === "Income" ? "type-income" : "type-expense"}`}>
                        {item.type}
                      </span>
                    </td>

                    <td>
                      <strong className={item.type === "Income" ? "amount-income" : "amount-expense"}>
                        {formatCurrency(item.amount)}
                      </strong>
                    </td>

                    <td>{item.paymentMethod || "Cash"}</td>
                    <td>{formatDate(item.date)}</td>

                    <td>
                      <button
                        className="finance-view-btn"
                        onClick={() => setSelectedTransaction(item)}
                        title="View transaction details"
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

      {/* Transaction details modal */}
      {selectedTransaction && (
        <div
          className="finance-modal-overlay"
          onClick={() => setSelectedTransaction(null)}
        >
          <div
            className="finance-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="finance-modal-header">
              <div>
                <span>TRANSACTION DETAILS</span>
                <h2>{selectedTransaction.title}</h2>
              </div>
              <button onClick={() => setSelectedTransaction(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="finance-modal-body">
              <div className="finance-detail-amount">
                <span>{selectedTransaction.type}</span>
                <strong className={selectedTransaction.type === "Income" ? "amount-income" : "amount-expense"}>
                  {formatCurrency(selectedTransaction.amount)}
                </strong>
              </div>

              <div className="finance-detail-grid">
                <div>
                  <span>Farmer Name</span>
                  <strong>{selectedTransaction.farmer?.name || "Unknown Farmer"}</strong>
                </div>
                <div>
                  <span>Farmer Email</span>
                  <strong>{selectedTransaction.farmer?.email || "—"}</strong>
                </div>
                <div>
                  <span>Category</span>
                  <strong>{selectedTransaction.category}</strong>
                </div>
                <div>
                  <span>Payment Method</span>
                  <strong>{selectedTransaction.paymentMethod || "Cash"}</strong>
                </div>
                <div>
                  <span>Transaction Date</span>
                  <strong>{formatDate(selectedTransaction.date)}</strong>
                </div>
                <div>
                  <span>Created At</span>
                  <strong>{formatDate(selectedTransaction.createdAt)}</strong>
                </div>
              </div>

              <div className="finance-detail-description">
                <span>Description</span>
                <p>{selectedTransaction.description || "No description provided."}</p>
              </div>

              <div className="finance-detail-id">
                <span>Transaction ID</span>
                <code>{selectedTransaction._id}</code>
              </div>
            </div>

            <div className="finance-modal-footer">
              <button onClick={() => setSelectedTransaction(null)}>
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensesIncomeManagement;
