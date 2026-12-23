
import { Routes, Route, Navigate } from "react-router-dom";
import { useContext, useEffect } from "react";
import { useSelector } from "react-redux";

import { AuthContext } from "./context/AuthContext";
import { ExpenseContext } from "./context/ExpenseContext";

import SignIn from "./pages/SignIn/SignIn";
import SignUp from "./pages/SignUp/SignUp";
import Dashboard from "./pages/Dashboard/Dashboard";
import TransactionsPage from "./pages/Transactions/TransactionsPage";
import Categories from "./pages/Categories/Categories";
import Reports from "./pages/Reports/Reports";
import Settings from "./pages/Settings/Settings";
import Wallets from "./pages/Wallets/Wallets";
import Reminders from "./pages/Reminders/Reminders";

import Loading from "./components/Loading/Loading";

function App() {
  const { isLoading, isAuthenticated, user } =
    useContext(AuthContext);

  const { reminders } = useContext(ExpenseContext);

  const theme = useSelector((state) => state.ui.theme);

  // Apply selected theme
  useEffect(() => {
    document.documentElement.classList.toggle(
      "light-theme",
      theme === "light"
    );
  }, [theme]);

  // Global reminder notifications
  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    const notificationPreferenceKey =
      `expenseflow_${user.id}_notifications_enabled`;

    const checkReminders = () => {
      if (
        typeof Notification === "undefined" ||
        Notification.permission !== "granted"
      ) {
        return;
      }

      // Stop notifications if the user disabled them
      if (
        localStorage.getItem(notificationPreferenceKey) === "false"
      ) {
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      reminders.forEach((reminder) => {
        if (!reminder.id || !reminder.dueDate) return;

        const dueDate = new Date(
          `${reminder.dueDate}T00:00:00`
        );

        if (Number.isNaN(dueDate.getTime())) return;

        const difference = Math.round(
          (dueDate - today) / (1000 * 60 * 60 * 24)
        );

        let status;
        let notificationTitle;
        let notificationBody;

        if (difference < 0) {
          status = "overdue";
          notificationTitle = "Overdue Payment!";
          notificationBody =
            `${reminder.title} is overdue. ` +
            `Amount: ${Number(reminder.amount).toLocaleString("en-US")}`;
        } else if (difference === 0) {
          status = "due-today";
          notificationTitle = "Payment Due Today";
          notificationBody =
            `${reminder.title} is due today. ` +
            `Amount: ${Number(reminder.amount).toLocaleString("en-US")}`;
        } else if (difference <= 3) {
          status = "upcoming";
          notificationTitle = "Upcoming Payment";
          notificationBody =
            `${reminder.title} is due in ${difference} days. ` +
            `Amount: ${Number(reminder.amount).toLocaleString("en-US")}`;
        } else {
          return;
        }

        const notificationKey =
          `expenseflow_reminder_${user.id}_${reminder.id}_` +
          `${reminder.dueDate}_${status}`;

        if (localStorage.getItem(notificationKey)) {
          return;
        }

        try {
          new Notification(notificationTitle, {
            body: notificationBody,
            icon: "/vite.svg",
            tag: notificationKey,
          });

          localStorage.setItem(notificationKey, "shown");
        } catch (error) {
          console.error("Reminder notification failed:", error);
        }
      });
    };

    checkReminders();

    const intervalId = window.setInterval(
      checkReminders,
      60 * 1000
    );

    window.addEventListener("focus", checkReminders);

    document.addEventListener(
      "visibilitychange",
      checkReminders
    );

    window.addEventListener(
      "expenseflow:notification-permission-changed",
      checkReminders
    );

    return () => {
      window.clearInterval(intervalId);

      window.removeEventListener(
        "focus",
        checkReminders
      );

      document.removeEventListener(
        "visibilitychange",
        checkReminders
      );

      window.removeEventListener(
        "expenseflow:notification-permission-changed",
        checkReminders
      );
    };
  }, [reminders, isAuthenticated, user?.id]);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />

      <Route path="/signin" element={<SignIn />} />

      <Route path="/signup" element={<SignUp />} />

      <Route
        path="/transactions"
        element={<TransactionsPage />}
      />

      <Route path="/categories" element={<Categories />} />

      <Route path="/reports" element={<Reports />} />

      <Route path="/settings" element={<Settings />} />

      <Route path="/wallets" element={<Wallets />} />

      <Route path="/reminders" element={<Reminders />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
