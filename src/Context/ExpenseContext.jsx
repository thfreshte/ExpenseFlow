
import { createContext, useState, useEffect } from "react";

export const ExpenseContext = createContext();

const defaultCategories = [
  { id: 1, name: "Food", type: "Expense" },
  { id: 2, name: "Transport", type: "Expense" },
  { id: 3, name: "Bills", type: "Expense" },
  { id: 4, name: "Entertainment", type: "Expense" },
  { id: 5, name: "Salary", type: "Income" },
  { id: 6, name: "Other", type: "Expense" },
];

const defaultWallets = [
  { id: 1, name: "Bank Account", type: "Bank", initialBalance: 0 },
  { id: 2, name: "Cash Wallet", type: "Cash", initialBalance: 0 },
  { id: 3, name: "Credit Card", type: "Credit Card", initialBalance: 0 },
];

export function ExpenseProvider({ children }) {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved ? JSON.parse(saved) : [];
  });

  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem("categories");
    return saved ? JSON.parse(saved) : defaultCategories;
  });

  const [wallets, setWallets] = useState(() => {
    const saved = localStorage.getItem("wallets");
    return saved ? JSON.parse(saved) : defaultWallets;
  });

  const [transfers, setTransfers] = useState(() => {
    const saved = localStorage.getItem("transfers");
    return saved ? JSON.parse(saved) : [];
  });

  // Reminders
  const [reminders, setReminders] = useState(() => {
    const saved = localStorage.getItem("reminders");
    return saved ? JSON.parse(saved) : [];
  });

  // Save data in localStorage
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("categories", JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem("wallets", JSON.stringify(wallets));
  }, [wallets]);

  useEffect(() => {
    localStorage.setItem("transfers", JSON.stringify(transfers));
  }, [transfers]);

  useEffect(() => {
    localStorage.setItem("reminders", JSON.stringify(reminders));
  }, [reminders]);

  // Transactions
  const addTransaction = (newTransaction) => {
    setTransactions((prev) => [newTransaction, ...prev]);
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) =>
      prev.filter((transaction) => transaction.id !== id)
    );
  };

  const updateTransaction = (updatedTransaction) => {
    setTransactions((prev) =>
      prev.map((transaction) =>
        transaction.id === updatedTransaction.id
          ? updatedTransaction
          : transaction
      )
    );
  };

  // Categories
  const addCategory = (newCategory) => {
    setCategories((prev) => [
      ...prev,
      { ...newCategory, id: Date.now() },
    ]);
  };

  const updateCategory = (updatedCategory) => {
    setCategories((prev) =>
      prev.map((category) =>
        category.id === updatedCategory.id ? updatedCategory : category
      )
    );
  };

  const deleteCategory = (id) => {
    setCategories((prev) =>
      prev.filter((category) => category.id !== id)
    );
  };

  // Wallets
  const addWallet = (newWallet) => {
    setWallets((prev) => [
      ...prev,
      {
        ...newWallet,
        id: Date.now(),
        initialBalance: Number(newWallet.initialBalance) || 0,
      },
    ]);
  };

  const updateWallet = (updatedWallet) => {
    setWallets((prev) =>
      prev.map((wallet) =>
        wallet.id === updatedWallet.id
          ? {
              ...updatedWallet,
              initialBalance: Number(updatedWallet.initialBalance) || 0,
            }
          : wallet
      )
    );
  };

  const deleteWallet = (id) => {
    const hasTransactions = transactions.some(
      (transaction) => transaction.walletId === id
    );

    const hasTransfers = transfers.some(
      (transfer) =>
        transfer.fromWalletId === id || transfer.toWalletId === id
    );

    if (hasTransactions || hasTransfers) return false;

    setWallets((prev) => prev.filter((wallet) => wallet.id !== id));
    return true;
  };

  // Transfers
  const addTransfer = (transfer) => {
    if (
      transfer.fromWalletId === transfer.toWalletId ||
      Number(transfer.amount) <= 0
    ) {
      return false;
    }

    setTransfers((prev) => [
      {
        ...transfer,
        id: Date.now(),
        amount: Number(transfer.amount),
      },
      ...prev,
    ]);

    return true;
  };

  const deleteTransfer = (id) => {
    setTransfers((prev) =>
      prev.filter((transfer) => transfer.id !== id)
    );
  };

  // Wallet Balance
  const getWalletBalance = (walletId) => {
    const wallet = wallets.find((item) => item.id === walletId);

    if (!wallet) return 0;

    const income = transactions
      .filter(
        (item) => item.walletId === walletId && item.type === "Income"
      )
      .reduce((total, item) => total + Number(item.amount), 0);

    const expenses = transactions
      .filter(
        (item) => item.walletId === walletId && item.type === "Expense"
      )
      .reduce((total, item) => total + Number(item.amount), 0);

    const outgoing = transfers
      .filter((item) => item.fromWalletId === walletId)
      .reduce((total, item) => total + Number(item.amount), 0);

    const incoming = transfers
      .filter((item) => item.toWalletId === walletId)
      .reduce((total, item) => total + Number(item.amount), 0);

    return (
      Number(wallet.initialBalance) +
      income -
      expenses -
      outgoing +
      incoming
    );
  };

  // Reminders
  const addReminder = (newReminder) => {
    setReminders((prev) => [
      { ...newReminder, id: Date.now() },
      ...prev,
    ]);
  };

  const deleteReminder = (id) => {
    setReminders((prev) =>
      prev.filter((reminder) => reminder.id !== id)
    );
  };

  // Summary
  const totalIncome = transactions
    .filter((item) => item.type === "Income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "Expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalBalance = totalIncome - totalExpenses;
  const savings = totalBalance;

  return (
    <ExpenseContext.Provider
      value={{
        transactions,
        addTransaction,
        deleteTransaction,
        updateTransaction,

        categories,
        addCategory,
        updateCategory,
        deleteCategory,

        wallets,
        addWallet,
        updateWallet,
        deleteWallet,
        getWalletBalance,

        transfers,
        addTransfer,
        deleteTransfer,

        reminders,
        addReminder,
        deleteReminder,

        totalIncome,
        totalExpenses,
        totalBalance,
        savings,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}
