
import { useContext, useState, useEffect } from "react";

import { ExpenseContext } from "../../context/ExpenseContext";
import { AuthContext } from "../../context/AuthContext";
import LoginRequired from "../LoginRequired/LoginRequired";

function AddTransaction({ editingTransaction, setEditingTransaction }) {
  const {
    addTransaction,
    updateTransaction,
    categories,
  } = useContext(ExpenseContext);

  const { isAuthenticated } = useContext(AuthContext);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("Expense");
  const [date, setDate] = useState("");

  const [showLoginRequired, setShowLoginRequired] = useState(false);

  const filteredCategories = categories.filter(
    (item) => item.type === type
  );

  useEffect(() => {
    if (editingTransaction) {
      setTitle(editingTransaction.title);
      setAmount(editingTransaction.amount);
      setCategory(editingTransaction.category);
      setType(editingTransaction.type);
      setDate(editingTransaction.date);
    }
  }, [editingTransaction]);

  // Reset category when transaction type changes
  useEffect(() => {
    if (category) {
      const categoryExists = filteredCategories.some(
        (item) => item.name === category
      );

      if (!categoryExists) {
        setCategory("");
      }
    }
  }, [type, categories]);

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("");
    setType("Expense");
    setDate("");
    setEditingTransaction(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Check login status
    if (!isAuthenticated) {
      setShowLoginRequired(true);
      return;
    }

    if (!category) return;

    const transactionData = {
      id: editingTransaction
        ? editingTransaction.id
        : Date.now(),
      title,
      amount: Number(amount),
      category,
      type,
      date,
    };

    if (editingTransaction) {
      updateTransaction(transactionData);
    } else {
      addTransaction(transactionData);
    }

    resetForm();
  };

  // Show login warning
  if (showLoginRequired) {
    return <LoginRequired />;
  }

  return (
    <div className="bg-surface p-6 rounded-xl border border-muted-blue/20 mt-8">
      <h2 className="text-lg font-semibold text-cream mb-6">
        {editingTransaction ? "Edit Transaction" : "Add New Transaction"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        {/* Title */}
        <div>
          <label className="block text-sm text-muted-blue mb-2">
            Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter transaction title"
            required
            className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
          />
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm text-muted-blue mb-2">
            Amount
          </label>

          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter transaction amount"
            required
            className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
          />
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm text-muted-blue mb-2">
            Type
          </label>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
          >
            <option value="Expense">Expense</option>
            <option value="Income">Income</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm text-muted-blue mb-2">
            Category
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
          >
            <option value="">Select category</option>

            {filteredCategories.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm text-muted-blue mb-2">
            Date
          </label>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-end gap-3">
          <button
            type="submit"
            className="flex-1 bg-coral text-white p-3 rounded-lg font-semibold hover:opacity-90 transition"
          >
            {editingTransaction ? "Update Transaction" : "Add Transaction"}
          </button>

          {editingTransaction && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-muted-blue/20 text-cream p-3 rounded-lg hover:opacity-80 transition"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default AddTransaction;
