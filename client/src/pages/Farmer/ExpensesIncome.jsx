
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/useAuth.js";
import "./ExpensesIncome.css";

const API_URL = "http://localhost:5000/api/transactions";

const categories = [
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

const paymentMethods = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Cheque",
  "Other"
];

const initialForm = {
  type: "Expense",
  title: "",
  category: "Seeds",
  amount: "",
  date: new Date().toISOString().split("T")[0],
  paymentMethod: "Cash",
  description: ""
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount || 0);

const ExpensesIncome = () => {
  const { token } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    profit: 0,
    totalTransactions: 0
  });

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterMonth, setFilterMonth] = useState("All");

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`
    }),
    [token]
  );

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/my`, { headers });

      setTransactions(response.data.transactions || []);
      setSummary(
        response.data.summary || {
          totalIncome: 0,
          totalExpenses: 0,
          profit: 0,
          totalTransactions: 0
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your financial records."
      );
    } finally {
      setLoading(false);
    }
  }, [headers]);

  useEffect(() => {
    if (token) {
      loadTransactions();
    } else {
      setLoading(false);
      setError("Please log in again to access your financial records.");
    }
  }, [token, loadTransactions]);

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setError("");
    setSuccess("");
    setShowForm(true);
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

  const handleTypeChange = (type) => {
    setForm((previous) => ({
      ...previous,
      type,
      category: type === "Income" ? "Crop Sale" : "Seeds"
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim() || form.title.trim().length < 2) {
      setError("Please enter a title with at least 2 characters.");
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }

    if (!form.date) {
      setError("Please select a transaction date.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        title: form.title.trim(),
        amount: Number(form.amount)
      };

      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload, { headers });
        setSuccess("Transaction updated successfully.");
      } else {
        await axios.post(API_URL, payload, { headers });
        setSuccess("Transaction added successfully.");
      }

      closeForm();
      await loadTransactions();
      setSuccess(
        editingId
          ? "Transaction updated successfully."
          : "Transaction added successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save transaction. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (transaction) => {
    setEditingId(transaction._id);

    setForm({
      type: transaction.type,
      title: transaction.title,
      category: transaction.category,
      amount: String(transaction.amount),
      date: new Date(transaction.date).toISOString().split("T")[0],
      paymentMethod: transaction.paymentMethod || "Cash",
      description: transaction.description || ""
    });

    setError("");
    setSuccess("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await axios.delete(`${API_URL}/${id}`, { headers });

      setSuccess("Transaction deleted successfully.");
      await loadTransactions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete transaction."
      );
    }
  };

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.title.toLowerCase().includes(search.toLowerCase()) ||
      transaction.category.toLowerCase().includes(search.toLowerCase()) ||
      transaction.description?.toLowerCase().includes(search.toLowerCase());

    const matchesType =
      filterType === "All" || transaction.type === filterType;

    const transactionMonth = new Date(transaction.date)
      .toISOString()
      .slice(0, 7);

    const matchesMonth =
      filterMonth === "All" || transactionMonth === filterMonth;

    return matchesSearch && matchesType && matchesMonth;
  });

  const availableMonths = [
    ...new Set(
      transactions.map((transaction) =>
        new Date(transaction.date).toISOString().slice(0, 7)
      )
    )
  ].sort().reverse();

  const getMonthLabel = (month) =>
    new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric"
    });

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlyTransactions = transactions.filter(
    (item) => new Date(item.date).toISOString().slice(0, 7) === currentMonth
  );

  const monthlyIncome = monthlyTransactions
    .filter((item) => item.type === "Income")
    .reduce((total, item) => total + item.amount, 0);

  const monthlyExpenses = monthlyTransactions
    .filter((item) => item.type === "Expense")
    .reduce((total, item) => total + item.amount, 0);

  if (loading) {
    return (
      <div className="finance-loading">
        <div className="spinner-border text-success" role="status" />
        <p>Loading financial records...</p>
      </div>
    );
  }

  return (
    <div className="finance-page">
      <div className="finance-header">
        <div>
          <span className="finance-eyebrow">FARM FINANCIAL MANAGEMENT</span>
          <h1>Expenses & Income</h1>
          <p>Track your farming expenses, earnings and overall profitability.</p>
        </div>

        <button className="finance-add-btn" onClick={openAddForm}>
          <i className="bi bi-plus-lg"></i> Add Transaction
        </button>
      </div>

      {error && (
        <div className="finance-alert finance-alert-error">
          <i className="bi bi-exclamation-circle"></i>
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="finance-alert finance-alert-success">
          <i className="bi bi-check-circle"></i>
          {success}
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      {/* Financial Summary */}
      <div className="finance-summary-grid">
        <div className="finance-summary-card income-card">
          <div className="finance-card-icon">
            <i className="bi bi-graph-up-arrow"></i>
          </div>
          <div>
            <span>Total Income</span>
            <h2>{formatCurrency(summary.totalIncome)}</h2>
            <small>All recorded earnings</small>
          </div>
        </div>

        <div className="finance-summary-card expense-card">
          <div className="finance-card-icon">
            <i className="bi bi-graph-down-arrow"></i>
          </div>
          <div>
            <span>Total Expenses</span>
            <h2>{formatCurrency(summary.totalExpenses)}</h2>
            <small>All recorded spending</small>
          </div>
        </div>

        <div className="finance-summary-card profit-card">
          <div className="finance-card-icon">
            <i className="bi bi-wallet2"></i>
          </div>
          <div>
            <span>Net Profit / Loss</span>
            <h2 className={summary.profit < 0 ? "negative-value" : ""}>
              {formatCurrency(summary.profit)}
            </h2>
            <small>
              {summary.profit >= 0 ? "Overall profit" : "Overall loss"}
            </small>
          </div>
        </div>

        <div className="finance-summary-card records-card">
          <div className="finance-card-icon">
            <i className="bi bi-receipt"></i>
          </div>
          <div>
            <span>Total Transactions</span>
            <h2>{summary.totalTransactions}</h2>
            <small>Income and expense entries</small>
          </div>
        </div>
      </div>

      {/* Monthly Overview */}
      <section className="finance-month-section">
        <div className="finance-section-heading">
          <div>
            <h2>Monthly Overview</h2>
            <p>Your financial activity for {getMonthLabel(currentMonth)}</p>
          </div>
          <span className="finance-month-badge">
            <i className="bi bi-calendar3"></i> This Month
          </span>
        </div>

        <div className="finance-month-grid">
          <div className="finance-month-box">
            <span>Monthly Income</span>
            <strong className="income-text">
              + {formatCurrency(monthlyIncome)}
            </strong>
          </div>

          <div className="finance-month-box">
            <span>Monthly Expenses</span>
            <strong className="expense-text">
              - {formatCurrency(monthlyExpenses)}
            </strong>
          </div>

          <div className="finance-month-box">
            <span>Monthly Balance</span>
            <strong className={
              monthlyIncome - monthlyExpenses < 0
                ? "expense-text"
                : "income-text"
            }>
              {formatCurrency(monthlyIncome - monthlyExpenses)}
            </strong>
          </div>
        </div>
      </section>

      {/* Add/Edit Form */}
      {showForm && (
        <section className="finance-form-section">
          <div className="finance-section-heading">
            <div>
              <h2>{editingId ? "Edit Transaction" : "Add New Transaction"}</h2>
              <p>Enter the details of your farming transaction.</p>
            </div>

            <button
              className="finance-close-btn"
              onClick={closeForm}
              type="button"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="finance-type-selector">
              <button
                type="button"
                className={form.type === "Expense" ? "selected-expense" : ""}
                onClick={() => handleTypeChange("Expense")}
              >
                <i className="bi bi-arrow-up-right-circle"></i>
                Expense
              </button>

              <button
                type="button"
                className={form.type === "Income" ? "selected-income" : ""}
                onClick={() => handleTypeChange("Income")}
              >
                <i className="bi bi-arrow-down-left-circle"></i>
                Income
              </button>
            </div>

            <div className="finance-form-grid">
              <div className="finance-field">
                <label>Transaction Title *</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Purchased wheat seeds"
                  minLength="2"
                  maxLength="100"
                  required
                />
              </div>

              <div className="finance-field">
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

              <div className="finance-field">
                <label>Amount (₹) *</label>
                <input
                  type="number"
                  name="amount"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="finance-field">
                <label>Transaction Date *</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  max={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="finance-field">
                <label>Payment Method</label>
                <select
                  name="paymentMethod"
                  value={form.paymentMethod}
                  onChange={handleChange}
                >
                  {paymentMethods.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <div className="finance-field finance-full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Add additional transaction details..."
                  rows="3"
                  maxLength="500"
                />
              </div>
            </div>

            <div className="finance-form-actions">
              <button
                type="button"
                className="finance-cancel-btn"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="finance-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg"></i>
                    {editingId ? "Update Transaction" : "Save Transaction"}
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Transaction List */}
      <section className="finance-transactions-section">
        <div className="finance-section-heading">
          <div>
            <h2>Transaction History</h2>
            <p>View and manage all your financial records.</p>
          </div>
          <span className="finance-record-count">
            {filteredTransactions.length} Records
          </span>
        </div>

        <div className="finance-filters">
          <div className="finance-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>

          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          >
            <option value="All">All Months</option>
            {availableMonths.map((month) => (
              <option key={month} value={month}>
                {getMonthLabel(month)}
              </option>
            ))}
          </select>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="finance-empty">
            <div className="finance-empty-icon">
              <i className="bi bi-receipt-cutoff"></i>
            </div>
            <h3>No Transactions Found</h3>
            <p>
              {transactions.length === 0
                ? "Start recording your farming income and expenses."
                : "Try changing your search or filters."}
            </p>

            {transactions.length === 0 && (
              <button onClick={openAddForm} className="finance-add-btn">
                <i className="bi bi-plus-lg"></i> Add First Transaction
              </button>
            )}
          </div>
        ) : (
          <div className="finance-table-wrapper">
            <table className="finance-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Payment</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction._id}>
                    <td>
                      <div className="finance-transaction-title">
                        <strong>{transaction.title}</strong>
                        {transaction.description && (
                          <small>{transaction.description}</small>
                        )}
                      </div>
                    </td>

                    <td>{transaction.category}</td>

                    <td>
                      {new Date(transaction.date).toLocaleDateString("en-IN")}
                    </td>

                    <td>{transaction.paymentMethod}</td>

                    <td>
                      <span
                        className={`finance-type-badge ${
                          transaction.type === "Income"
                            ? "badge-income"
                            : "badge-expense"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>

                    <td
                      className={
                        transaction.type === "Income"
                          ? "income-text finance-amount"
                          : "expense-text finance-amount"
                      }
                    >
                      {transaction.type === "Income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </td>

                    <td>
                      <div className="finance-action-buttons">
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => handleEdit(transaction)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>

                        <button
                          type="button"
                          title="Delete"
                          className="delete-action"
                          onClick={() => handleDelete(transaction._id)}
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

export default ExpensesIncome;
