
import { useState } from "react";
import "./TransactionForm.css";

function TransactionForm({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    type: "Expense",
    title: "",
    amount: "",
    category: "",
    date: "",
    description: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.amount ||
      !formData.category ||
      !formData.date
    ) {
      return;
    }

    onSubmit({
      ...formData,
      amount: Number(formData.amount),
      id: Date.now(),
    });

    onClose();
  };

  return (
    <div className="transaction-modal-overlay">
      <div className="transaction-modal">

        <div className="transaction-modal-header">
          <div>
            <h2>Add Transaction</h2>
            <p>Enter your transaction details</p>
          </div>

          <button type="button" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="transaction-type">
            <button
              type="button"
              className={formData.type === "Income" ? "active income" : ""}
              onClick={() =>
                setFormData({ ...formData, type: "Income" })
              }
            >
              Income
            </button>

            <button
              type="button"
              className={formData.type === "Expense" ? "active expense" : ""}
              onClick={() =>
                setFormData({ ...formData, type: "Expense" })
              }
            >
              Expense
            </button>
          </div>

          <div className="transaction-form-group">
            <label>Title</label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Grocery shopping"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="transaction-form-group">
            <label>Amount</label>
            <input
              type="number"
              name="amount"
              placeholder="Enter amount"
              min="1"
              value={formData.amount}
              onChange={handleChange}
            />
          </div>

          <div className="transaction-form-group">
            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select category</option>
              <option value="Food">Food</option>
              <option value="Shopping">Shopping</option>
              <option value="Transport">Transport</option>
              <option value="Salary">Salary</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="transaction-form-group">
            <label>Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
            />
          </div>

          <div className="transaction-form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Add a note (optional)"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="transaction-form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="save-btn">
              Save Transaction
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default TransactionForm;
