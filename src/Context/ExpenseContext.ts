
import {
  createContext,
  createElement,
  useState,
  useEffect,
  useContext,
  type ReactNode,
} from "react";

import { AuthContext } from "./AuthContext";

// Types
type ID = number | string;
type Frequency = "Weekly" | "Monthly" | "Yearly";
type TransactionType = "Income" | "Expense";

interface Transaction {
  id: ID;
  title: string;
  amount: number | string;
  category: string;
  type: TransactionType;
  date: string;
  walletId: ID;
  [key: string]: unknown;
}

interface Category {
  id: ID;
  name: string;
  type: TransactionType;
}

interface Wallet {
  id: ID;
  name: string;
  type: string;
  initialBalance: number;
}

interface Transfer {
  id: ID;
  fromWalletId: ID;
  toWalletId: ID;
  amount: number | string;
  [key: string]: unknown;
}

interface Reminder {
  id: ID;
  title: string;
  amount: number | string;
  frequency: Frequency;
  dueDate: string;
  walletId: ID;
  lastPaidDate?: string;
  description?: string;
  [key: string]: unknown;
}

interface NewWallet {
  name: string;
  type: string;
  initialBalance: number | string;
}

interface NewCategory {
  name: string;
  type: TransactionType;
}

interface NewReminder {
  title: string;
  amount: number | string;
  frequency: Frequency;
  dueDate: string;
  walletId: ID;
  description?: string;
}

interface ExpenseData {
  userId: ID | null;
  transactions: Transaction[];
  categories: Category[];
  wallets: Wallet[];
  transfers: Transfer[];
  reminders: Reminder[];
}

interface ExpenseContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Transaction) => boolean;
  deleteTransaction: (id: ID) => boolean;
  updateTransaction: (transaction: Transaction) => boolean;

  categories: Category[];
  addCategory: (category: NewCategory) => boolean;
  updateCategory: (category: Category) => boolean;
  deleteCategory: (id: ID) => boolean;

  wallets: Wallet[];
  addWallet: (wallet: NewWallet) => boolean;
  updateWallet: (wallet: Wallet) => boolean;
  deleteWallet: (id: ID) => boolean;
  getWalletBalance: (walletId: ID) => number;

  transfers: Transfer[];
  addTransfer: (transfer: Omit<Transfer, "id">) => boolean;
  deleteTransfer: (id: ID) => boolean;

  reminders: Reminder[];
  addReminder: (reminder: NewReminder) => boolean;
  deleteReminder: (id: ID) => boolean;
  markReminderPaid: (id: ID) => boolean;

  totalIncome: number;
  totalExpenses: number;
  totalBalance: number;
  savings: number;
}

interface ExpenseProviderProps {
  children: ReactNode;
}

// Default data
const defaultCategories: Category[] = [
  { id: 1, name: "Food", type: "Expense" },
  { id: 2, name: "Transport", type: "Expense" },
  { id: 3, name: "Bills", type: "Expense" },
  { id: 4, name: "Entertainment", type: "Expense" },
  { id: 5, name: "Salary", type: "Income" },
  { id: 6, name: "Other", type: "Expense" },
];

const defaultWallets: Wallet[] = [
  { id: 1, name: "Bank Account", type: "Bank", initialBalance: 0 },
  { id: 2, name: "Cash Wallet", type: "Cash", initialBalance: 0 },
  { id: 3, name: "Credit Card", type: "Credit Card", initialBalance: 0 },
];

const emptyData: ExpenseData = {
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
const getNextDueDate = (
  date: string,
  frequency: Frequency
): string => {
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
const readStorage = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch (error) {
    console.error(`Reading ${key} failed:`, error);
    return fallback;
  }
};

export const ExpenseContext =
  createContext<ExpenseContextType | null>(null);

export function ExpenseProvider({
  children,
}: ExpenseProviderProps) {
  const auth = useContext(AuthContext);

  if (!auth) {
    throw new Error(
      "ExpenseProvider must be used inside AuthProvider."
    );
  }

  const { user, isLoading } = auth;
  const currentUserId = user?.id ?? null;

  const [data, setData] = useState<ExpenseData>(emptyData);

  // Load the current user's data
  useEffect(() => {
    if (isLoading) return;

    if (!currentUserId) {
      setData(emptyData);
      return;
    }

    const userId = currentUserId;

    const getUserKey = (key: string) =>
      `expenseflow_${userId}_${key}`;

    const migrationKey = "expenseflow_legacy_migrated";

    const migratedData: Partial<ExpenseData> = {};

    if (!localStorage.getItem(migrationKey)) {
      legacyKeys.forEach((key) => {
        const oldData = readStorage<unknown>(key, null);

        if (oldData !== null) {
          (migratedData as Record<string, unknown>)[key] = oldData;
        }
      });

      localStorage.setItem(migrationKey, "true");
    }

    const loadedData: ExpenseData = {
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
  }, [currentUserId, isLoading]);

  // Save the current user's data
  useEffect(() => {
    if (isLoading || !currentUserId) return;

    if (data.userId !== currentUserId) return;

    const saveUserData = (key: string, value: unknown) => {
      localStorage.setItem(
        `expenseflow_${currentUserId}_${key}`,
        JSON.stringify(value)
      );
    };

    saveUserData("transactions", data.transactions);
    saveUserData("categories", data.categories);
    saveUserData("wallets", data.wallets);
    saveUserData("transfers", data.transfers);
    saveUserData("reminders", data.reminders);
  }, [data, currentUserId, isLoading]);

  // Only expose data belonging to the logged-in user
  const activeData =
    currentUserId && data.userId === currentUserId
      ? data
      : emptyData;

  // Check whether the current user can modify data
  const canModifyData = (): boolean => {
    return (
      !isLoading &&
      Boolean(currentUserId) &&
      data.userId === currentUserId
    );
  };

  // Transactions
  const addTransaction = (newTransaction: Transaction): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        transactions: [
          newTransaction,
          ...prev.transactions,
        ],
      };
    });

    return true;
  };

  const deleteTransaction = (id: ID): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        transactions: prev.transactions.filter(
          (transaction) => transaction.id !== id
        ),
      };
    });

    return true;
  };

  const updateTransaction = (
    updatedTransaction: Transaction
  ): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        transactions: prev.transactions.map((transaction) =>
          transaction.id === updatedTransaction.id
            ? updatedTransaction
            : transaction
        ),
      };
    });

    return true;
  };

  // Categories
  const addCategory = (newCategory: NewCategory): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        categories: [
          ...prev.categories,
          { ...newCategory, id: Date.now() },
        ],
      };
    });

    return true;
  };

  const updateCategory = (updatedCategory: Category): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        categories: prev.categories.map((category) =>
          category.id === updatedCategory.id
            ? updatedCategory
            : category
        ),
      };
    });

    return true;
  };

  const deleteCategory = (id: ID): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        categories: prev.categories.filter(
          (category) => category.id !== id
        ),
      };
    });

    return true;
  };

  // Wallets
  const addWallet = (newWallet: NewWallet): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        wallets: [
          ...prev.wallets,
          {
            ...newWallet,
            id: Date.now(),
            initialBalance: Number(newWallet.initialBalance) || 0,
          },
        ],
      };
    });

    return true;
  };

  const updateWallet = (updatedWallet: Wallet): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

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

    return true;
  };

  const deleteWallet = (id: ID): boolean => {
    if (!canModifyData()) return false;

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
      if (prev.userId !== currentUserId) return prev;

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
  const addTransfer = (
    transfer: Omit<Transfer, "id">
  ): boolean => {
    if (!canModifyData()) return false;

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
      if (prev.userId !== currentUserId) return prev;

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

  const deleteTransfer = (id: ID): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        transfers: prev.transfers.filter(
          (transfer) => transfer.id !== id
        ),
      };
    });

    return true;
  };

  // Wallet Balance
  const getWalletBalance = (walletId: ID): number => {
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
      income - expenses - outgoing + incoming
    );
  };

  // Reminders
  const addReminder = (newReminder: NewReminder): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        reminders: [
          { ...newReminder, id: Date.now() },
          ...prev.reminders,
        ],
      };
    });

    return true;
  };

  const deleteReminder = (id: ID): boolean => {
    if (!canModifyData()) return false;

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

      return {
        ...prev,
        reminders: prev.reminders.filter(
          (reminder) => reminder.id !== id
        ),
      };
    });

    return true;
  };

  // Mark reminder as paid
  const markReminderPaid = (id: ID): boolean => {
    if (!canModifyData()) return false;

    const reminder = activeData.reminders.find(
      (item) => item.id === id
    );

    if (!reminder) return false;

    const selectedWalletId = Number(reminder.walletId);

    const walletExists = activeData.wallets.some(
      (wallet) => Number(wallet.id) === selectedWalletId
    );

    if (!walletExists) {
      alert("The selected wallet could not be found.");
      return false;
    }

    const amount = Number(reminder.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please check the reminder amount.");
      return false;
    }

    const today = new Date();

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const newTransaction: Transaction = {
      id: Date.now(),
      title: reminder.title,
      amount,
      category: "Bills",
      type: "Expense",
      date: todayString,
      walletId: selectedWalletId,
    };

    setData((prev) => {
      if (prev.userId !== currentUserId) return prev;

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

    return true;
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

  const contextValue: ExpenseContextType = {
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
  };

  return createElement(
    ExpenseContext.Provider,
    { value: contextValue },
    children
  );
}
