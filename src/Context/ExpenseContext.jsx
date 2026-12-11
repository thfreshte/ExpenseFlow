
import {
  createContext,
  useState,
  useEffect,
  useContext,
} from "react";

import { AuthContext } from "./AuthContext";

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

const emptyData = {
  userId: null,
  transactions: [],
  categories: defaultCategories,
  wallets: defaultWallets,
  transfers: [],
  reminders: [],
};

const legacyKeys = [
  "transactions",
  "categories",
  "wallets",
  "transfers",
  "reminders",
];

// Calculate next reminder date
const getNextDueDate = (date, frequency) => {
  const currentDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(currentDate.getTime())) return date;

  const day = currentDate.getDate();

  if (frequency === "Weekly") {
    currentDate.setDate(currentDate.getDate() + 7);
  }

  if (frequency === "Monthly") {
    const nextMonth = currentDate.getMonth() + 1;
    const year = currentDate.getFullYear();

    const lastDayOfMonth = new Date(
      year,
      nextMonth + 1,
      0
    ).getDate();

    currentDate.setFullYear(
      year,
      nextMonth,
      Math.min(day, lastDayOfMonth)
    );
  }

  if (frequency === "Yearly") {
    const year = currentDate.getFullYear() + 1;
    const month = currentDate.getMonth();

    const lastDayOfMonth = new Date(
      year,
      month + 1,
      0
    ).getDate();

    currentDate.setFullYear(
      year,
      month,
      Math.min(day, lastDayOfMonth)
    );
  }

  const year = currentDate.getFullYear();
  const month = String(currentDate.getMonth() + 1).padStart(2, "0");
  const nextDay = String(currentDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${nextDay}`;
};

// Safely read JSON from localStorage
const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Reading ${key} failed:`, error);
    return fallback;
  }
};

export function ExpenseProvider({ children }) {
  const { user, isLoading } = useContext(AuthContext);

  const [data, setData] = useState(emptyData);

  // Load the current user's data
  useEffect(() => {
    if (isLoading) return;

    if (!user?.id) {
      setData(emptyData);
      return;
    }

    const userId = user.id;

    const getUserKey = (key) =>
      `expenseflow_${userId}_${key}`;

    // Migrate old shared data to the first logged-in user
    const migrationKey = "expenseflow_legacy_migrated";

    let migratedData = {};

    if (!localStorage.getItem(migrationKey)) {
      legacyKeys.forEach((key) => {
        const oldData = readStorage(key, null);

        if (oldData !== null) {
          migratedData[key] = oldData;
        }
      });

      localStorage.setItem(migrationKey, "true");
    }

    const loadedData = {
      userId,

      transactions: readStorage(
        getUserKey("transactions"),
        migratedData.transactions || []
      ),

      categories: readStorage(
        getUserKey("categories"),
        migratedData.categories || defaultCategories
      ),

      wallets: readStorage(
        getUserKey("wallets"),
        migratedData.wallets || defaultWallets
      ),

      transfers: readStorage(
        getUserKey("transfers"),
        migratedData.transfers || []
      ),

      reminders: readStorage(
        getUserKey("reminders"),
        migratedData.reminders || []
      ),
    };

    setData(loadedData);
  }, [user?.id, isLoading]);

  // Save the current user's data
  useEffect(() => {
    if (isLoading || !user?.id) return;

    // Prevent saving another user's previous data
    if (data.userId !== user.id) return;

    const saveUserData = (key, value) => {
      localStorage.setItem(
        `expenseflow_${user.id}_${key}`,
        JSON.stringify(value)
      );
    };

    saveUserData("transactions", data.transactions);
    saveUserData("categories", data.categories);
    saveUserData("wallets", data.wallets);
    saveUserData("transfers", data.transfers);
    saveUserData("reminders", data.reminders);
  }, [data, user?.id, isLoading]);

  // Only expose data belonging to the logged-in user
  const activeData =
    user?.id && data.userId === user.id
      ? data
      : emptyData;

  // Transactions
  const addTransaction = (newTransaction) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        transactions: [
          newTransaction,
          ...prev.transactions,
        ],
      };
    });
  };

  const deleteTransaction = (id) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        transactions: prev.transactions.filter(
          (transaction) => transaction.id !== id
        ),
      };
    });
  };

  const updateTransaction = (updatedTransaction) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        transactions: prev.transactions.map((transaction) =>
          transaction.id === updatedTransaction.id
            ? updatedTransaction
            : transaction
        ),
      };
    });
  };

  // Categories
  const addCategory = (newCategory) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        categories: [
          ...prev.categories,
          { ...newCategory, id: Date.now() },
        ],
      };
    });
  };

  const updateCategory = (updatedCategory) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        categories: prev.categories.map((category) =>
          category.id === updatedCategory.id
            ? updatedCategory
            : category
        ),
      };
    });
  };

  const deleteCategory = (id) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        categories: prev.categories.filter(
          (category) => category.id !== id
        ),
      };
    });
  };

  // Wallets
  const addWallet = (newWallet) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        wallets: [
          ...prev.wallets,
          {
            ...newWallet,
            id: Date.now(),
            initialBalance:
              Number(newWallet.initialBalance) || 0,
          },
        ],
      };
    });
  };

  const updateWallet = (updatedWallet) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        wallets: prev.wallets.map((wallet) =>
          Number(wallet.id) === Number(updatedWallet.id)
            ? {
                ...updatedWallet,
                initialBalance:
                  Number(updatedWallet.initialBalance) || 0,
              }
            : wallet
        ),
      };
    });
  };

  const deleteWallet = (id) => {
    const hasTransactions = activeData.transactions.some(
      (transaction) =>
        Number(transaction.walletId) === Number(id)
    );

    const hasTransfers = activeData.transfers.some(
      (transfer) =>
        Number(transfer.fromWalletId) === Number(id) ||
        Number(transfer.toWalletId) === Number(id)
    );

    const hasReminders = activeData.reminders.some(
      (reminder) =>
        Number(reminder.walletId) === Number(id)
    );

    if (hasTransactions || hasTransfers || hasReminders) {
      return false;
    }

    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        wallets: prev.wallets.filter(
          (wallet) => Number(wallet.id) !== Number(id)
        ),
      };
    });

    return true;
  };

  // Transfers
  const addTransfer = (transfer) => {
    const fromWalletId = Number(transfer.fromWalletId);
    const toWalletId = Number(transfer.toWalletId);
    const amount = Number(transfer.amount);

    if (
      fromWalletId === toWalletId ||
      amount <= 0 ||
      !Number.isFinite(amount)
    ) {
      return false;
    }

    const fromWalletExists = activeData.wallets.some(
      (wallet) => Number(wallet.id) === fromWalletId
    );

    const toWalletExists = activeData.wallets.some(
      (wallet) => Number(wallet.id) === toWalletId
    );

    if (!fromWalletExists || !toWalletExists) {
      return false;
    }

    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        transfers: [
          {
            ...transfer,
            id: Date.now(),
            fromWalletId,
            toWalletId,
            amount,
          },
          ...prev.transfers,
        ],
      };
    });

    return true;
  };

  const deleteTransfer = (id) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        transfers: prev.transfers.filter(
          (transfer) => transfer.id !== id
        ),
      };
    });
  };

  // Wallet Balance
  const getWalletBalance = (walletId) => {
    const selectedWalletId = Number(walletId);

    const wallet = activeData.wallets.find(
      (item) => Number(item.id) === selectedWalletId
    );

    if (!wallet) return 0;

    const income = activeData.transactions
      .filter(
        (item) =>
          Number(item.walletId) === selectedWalletId &&
          item.type === "Income"
      )
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );

    const expenses = activeData.transactions
      .filter(
        (item) =>
          Number(item.walletId) === selectedWalletId &&
          item.type === "Expense"
      )
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );

    const outgoing = activeData.transfers
      .filter(
        (item) =>
          Number(item.fromWalletId) === selectedWalletId
      )
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );

    const incoming = activeData.transfers
      .filter(
        (item) =>
          Number(item.toWalletId) === selectedWalletId
      )
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );

    return (
      Number(wallet.initialBalance || 0) +
      income -
      expenses -
      outgoing +
      incoming
    );
  };

  // Reminders
  const addReminder = (newReminder) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        reminders: [
          { ...newReminder, id: Date.now() },
          ...prev.reminders,
        ],
      };
    });
  };

  const deleteReminder = (id) => {
    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,
        reminders: prev.reminders.filter(
          (reminder) => reminder.id !== id
        ),
      };
    });
  };

  // Mark reminder as paid
  const markReminderPaid = (id) => {
    const reminder = activeData.reminders.find(
      (item) => item.id === id
    );

    if (!reminder) return;

    const selectedWalletId = Number(reminder.walletId);

    const walletExists = activeData.wallets.some(
      (wallet) => Number(wallet.id) === selectedWalletId
    );

    if (!walletExists) {
      alert("The selected wallet could not be found.");
      return;
    }

    const amount = Number(reminder.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please check the reminder amount.");
      return;
    }

    const today = new Date();

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const newTransaction = {
      id: Date.now(),
      title: reminder.title,
      amount,
      category: "Bills",
      type: "Expense",
      date: todayString,
      walletId: selectedWalletId,
    };

    setData((prev) => {
      if (prev.userId !== user?.id) return prev;

      return {
        ...prev,

        transactions: [
          newTransaction,
          ...prev.transactions,
        ],

        reminders: prev.reminders.map((item) => {
          if (item.id !== id) return item;

          let nextDueDate = getNextDueDate(
            item.dueDate,
            item.frequency
          );

          while (nextDueDate <= todayString) {
            const updatedDate = getNextDueDate(
              nextDueDate,
              item.frequency
            );

            if (updatedDate === nextDueDate) break;

            nextDueDate = updatedDate;
          }

          return {
            ...item,
            dueDate: nextDueDate,
            lastPaidDate: todayString,
          };
        }),
      };
    });
  };

  // Summary
  const totalIncome = activeData.transactions
    .filter((item) => item.type === "Income")
    .reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

  const totalExpenses = activeData.transactions
    .filter((item) => item.type === "Expense")
    .reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

  const totalBalance = totalIncome - totalExpenses;
  const savings = totalBalance;

  return (
    <ExpenseContext.Provider
      value={{
        transactions: activeData.transactions,
        addTransaction,
        deleteTransaction,
        updateTransaction,

        categories: activeData.categories,
        addCategory,
        updateCategory,
        deleteCategory,

        wallets: activeData.wallets,
        addWallet,
        updateWallet,
        deleteWallet,
        getWalletBalance,

        transfers: activeData.transfers,
        addTransfer,
        deleteTransfer,

        reminders: activeData.reminders,
        addReminder,
        deleteReminder,
        markReminderPaid,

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
