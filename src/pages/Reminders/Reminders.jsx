
import { useContext, useState, useEffect } from "react";
import {
  Bell,
  Plus,
  CalendarDays,
  Repeat,
  Trash2,
  Clock,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  CircleCheck,
  Wallet,
  BellRing,
} from "lucide-react";

import { ExpenseContext } from "../../context/ExpenseContext";
import { AuthContext } from "../../context/AuthContext";

import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";
import LoginRequired from "../../components/LoginRequired/LoginRequired";

function Reminders() {
  const {
    reminders,
    addReminder,
    deleteReminder,
    markReminderPaid,
    wallets,
  } = useContext(ExpenseContext);

  const { isAuthenticated, user } = useContext(AuthContext);

  const [showForm, setShowForm] = useState(false);
  const [showLoginRequired, setShowLoginRequired] = useState(false);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState("Monthly");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [walletId, setWalletId] = useState("");

  const [notificationPermission, setNotificationPermission] =
    useState(
      typeof Notification !== "undefined"
        ? Notification.permission
        : "unsupported"
    );

  const [notificationsEnabled, setNotificationsEnabled] =
    useState(false);

  // Notification preference belongs to the current user
  const notificationPreferenceKey = user?.id
    ? `expenseflow_${user.id}_notifications_enabled`
    : null;

  // Load notification preference when the account changes
  useEffect(() => {
    if (!notificationPreferenceKey) {
      setNotificationsEnabled(false);
      return;
    }

    const savedPreference = localStorage.getItem(
      notificationPreferenceKey
    );

    setNotificationsEnabled(savedPreference !== "false");
  }, [notificationPreferenceKey]);

  const formatMoney = (value) =>
    Number(value).toLocaleString("en-US");

  // Check login before modifying reminders
  const requireLogin = () => {
    if (!isAuthenticated) {
      setShowLoginRequired(true);
      return false;
    }

    return true;
  };

  const getDateDifference = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(`${date}T00:00:00`);

    return Math.ceil(
      (due - today) / (1000 * 60 * 60 * 24)
    );
  };

  const getDateStatus = (date) => {
    const difference = getDateDifference(date);

    if (difference < 0) return "Overdue";
    if (difference === 0) return "Due Today";

    return `${difference} days left`;
  };

  // Enable or disable notifications inside the app
  const handleNotificationToggle = async () => {
    if (!requireLogin()) return;

    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }

    if (Notification.permission === "denied") {
      setNotificationPermission("denied");
      return;
    }

    // Disable notifications
    if (
      Notification.permission === "granted" &&
      notificationsEnabled
    ) {
      localStorage.setItem(
        notificationPreferenceKey,
        "false"
      );

      setNotificationsEnabled(false);
      return;
    }

    // Enable notifications
    try {
      let permission = Notification.permission;

      if (permission !== "granted") {
        permission = await Notification.requestPermission();
      }

      setNotificationPermission(permission);

      if (permission === "granted") {
        localStorage.setItem(
          notificationPreferenceKey,
          "true"
        );

        setNotificationsEnabled(true);

        // Ask App.jsx to check reminders immediately
        window.dispatchEvent(
          new Event("expenseflow:notification-permission-changed")
        );
      }
    } catch (error) {
      console.error("Notification permission error:", error);
    }
  };

  // Add reminder
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!requireLogin()) return;

    if (
      !title.trim() ||
      !amount ||
      Number(amount) <= 0 ||
      !dueDate ||
      !walletId
    ) {
      return;
    }

    addReminder({
      title: title.trim(),
      amount: Number(amount),
      frequency,
      dueDate,
      description: description.trim(),
      walletId: Number(walletId),
    });

    setTitle("");
    setAmount("");
    setFrequency("Monthly");
    setDueDate("");
    setDescription("");
    setWalletId("");
    setShowForm(false);
  };

  // Delete reminder
  const handleDelete = (id) => {
    if (!requireLogin()) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this reminder?"
    );

    if (confirmed) {
      deleteReminder(id);
    }
  };

  // Mark reminder as paid
  const handleMarkAsPaid = (id) => {
    if (!requireLogin()) return;

    const confirmed = window.confirm(
      "Have you completed this payment?"
    );

    if (confirmed) {
      markReminderPaid(id);
    }
  };

  const getWalletName = (id) => {
    const wallet = wallets.find(
      (item) => item.id === Number(id)
    );

    return wallet ? wallet.name : "Wallet not found";
  };

  const overdueReminders = reminders.filter(
    (reminder) => getDateDifference(reminder.dueDate) < 0
  );

  const upcomingReminders = reminders.filter((reminder) => {
    const difference = getDateDifference(reminder.dueDate);

    return difference >= 0 && difference <= 3;
  });

  // Show login warning
  if (showLoginRequired) {
    return <LoginRequired />;
  }

  return (
    <div className="min-h-screen w-full bg-background flex overflow-x-hidden">
      <Sidebar />

      <main className="flex-1 min-w-0 w-full p-3 sm:p-5 md:p-6 xl:p-8">

        <Header />

        {/* Page Header */}
        <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mt-6 sm:mt-8 mb-6 sm:mb-8">

          <div className="flex items-center gap-3 min-w-0">
            <div className="p-3 bg-coral/10 rounded-xl shrink-0">
              <Bell size={26} className="text-coral" />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-cream">
                Payment Reminders
              </h1>

              <p className="text-xs sm:text-sm text-muted-blue mt-1">
                Manage your recurring payments.
              </p>
            </div>
          </div>

          {/* Notification and Add Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full xl:w-auto">

            <button
              onClick={handleNotificationToggle}
              disabled={
                notificationPermission === "unsupported" ||
                notificationPermission === "denied"
              }
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition border disabled:opacity-50 disabled:cursor-not-allowed text-sm ${
                notificationsEnabled &&
                notificationPermission === "granted"
                  ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                  : "bg-surface border-muted-blue/20 text-cream hover:opacity-90"
              }`}
            >
              <BellRing size={18} className="shrink-0" />

              <span>
                {notificationPermission === "unsupported"
                  ? "Not Supported"
                  : notificationPermission === "denied"
                  ? "Notifications Blocked"
                  : notificationPermission === "granted" &&
                    notificationsEnabled
                  ? "Disable Notifications"
                  : "Enable Notifications"}
              </span>
            </button>

            <button
              onClick={() => {
                if (!requireLogin()) return;
                setShowForm(!showForm);
              }}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-coral text-white rounded-lg hover:opacity-90 transition text-sm"
            >
              <Plus size={18} />
              Add Reminder
            </button>

          </div>
        </section>

        {/* Notification Permission Messages */}
        {notificationPermission === "denied" && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-5">
            <p className="text-sm text-red-400 leading-relaxed">
              Notifications are blocked. Please allow notifications
              for this website in your browser settings.
            </p>
          </div>
        )}

        {notificationPermission === "unsupported" && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-5">
            <p className="text-sm text-yellow-400">
              Your browser does not support notifications.
            </p>
          </div>
        )}

        {notificationPermission === "granted" &&
          notificationsEnabled && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 mb-5 flex items-start sm:items-center gap-3">
              <CheckCircle
                size={20}
                className="text-green-400 shrink-0 mt-0.5 sm:mt-0"
              />

              <p className="text-sm text-green-400">
                Browser notifications are enabled.
              </p>
            </div>
          )}

        {notificationPermission === "granted" &&
          !notificationsEnabled && (
            <div className="bg-surface border border-muted-blue/20 rounded-xl p-4 mb-5 flex items-start sm:items-center gap-3">
              <Bell
                size={20}
                className="text-muted-blue shrink-0 mt-0.5 sm:mt-0"
              />

              <p className="text-sm text-muted-blue">
                Notifications are currently disabled in ExpenseFlow.
              </p>
            </div>
          )}

        {/* Overdue Alerts */}
        {overdueReminders.length > 0 && (
          <section className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 sm:p-5 mb-5">

            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="text-red-400 shrink-0" size={22} />

              <h2 className="font-semibold text-red-400">
                Overdue Payments
              </h2>
            </div>

            <div className="space-y-2">
              {overdueReminders.map((reminder) => (
                <p
                  key={reminder.id}
                  className="text-sm text-cream break-words"
                >
                  {reminder.title} - {formatMoney(reminder.amount)}
                </p>
              ))}
            </div>

          </section>
        )}

        {/* Upcoming Alerts */}
        {upcomingReminders.length > 0 && (
          <section className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 sm:p-5 mb-5">

            <div className="flex items-center gap-3 mb-3">
              <AlertCircle className="text-yellow-400 shrink-0" size={22} />

              <h2 className="font-semibold text-yellow-400">
                Upcoming Payments
              </h2>
            </div>

            <div className="space-y-2">
              {upcomingReminders.map((reminder) => (
                <p
                  key={reminder.id}
                  className="text-sm text-cream break-words"
                >
                  {reminder.title} - {getDateStatus(reminder.dueDate)}
                </p>
              ))}
            </div>

          </section>
        )}

        {overdueReminders.length === 0 &&
          upcomingReminders.length === 0 && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 mb-5 flex items-start sm:items-center gap-3">
              <CheckCircle
                className="text-green-400 shrink-0 mt-0.5 sm:mt-0"
                size={22}
              />

              <p className="text-sm text-green-400">
                No overdue or upcoming payments.
              </p>
            </div>
          )}

        {/* Reminder Form */}
        {showForm && (
          <section className="w-full min-w-0 bg-surface border border-muted-blue/20 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8">

            <h2 className="text-lg font-semibold text-cream mb-6">
              Create New Reminder
            </h2>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
            >

              <div className="min-w-0">
                <label className="block text-sm text-muted-blue mb-2">
                  Payment Title
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Internet Bill"
                  required
                  className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
                />
              </div>

              <div className="min-w-0">
                <label className="block text-sm text-muted-blue mb-2">
                  Amount
                </label>

                <input
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                  className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
                />
              </div>

              <div className="min-w-0">
                <label className="block text-sm text-muted-blue mb-2">
                  Frequency
                </label>

                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
                >
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>

              <div className="min-w-0">
                <label className="block text-sm text-muted-blue mb-2">
                  Next Payment Date
                </label>

                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                  className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
                />
              </div>

              {/* Wallet Selection */}
              <div className="md:col-span-2 min-w-0">
                <label className="block text-sm text-muted-blue mb-2">
                  Payment Wallet
                </label>

                <select
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  required
                  className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
                >
                  <option value="">Select a wallet</option>

                  {wallets.map((wallet) => (
                    <option key={wallet.id} value={wallet.id}>
                      {wallet.name}
                    </option>
                  ))}
                </select>

                {wallets.length === 0 && (
                  <p className="text-xs text-red-400 mt-2">
                    Please create a wallet first.
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="md:col-span-2 min-w-0">
                <label className="block text-sm text-muted-blue mb-2">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description..."
                  rows="3"
                  className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral resize-none"
                />
              </div>

              {/* Form Buttons */}
              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">

                <button
                  type="submit"
                  disabled={wallets.length === 0}
                  className="w-full py-3 rounded-lg bg-coral text-white hover:opacity-90 transition disabled:opacity-50"
                >
                  Save Reminder
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="w-full py-3 rounded-lg bg-background text-cream border border-muted-blue/20 hover:bg-muted-blue/20 transition"
                >
                  Cancel
                </button>

              </div>
            </form>
          </section>
        )}

        {/* Reminders List */}
        <section className="w-full min-w-0 bg-surface border border-muted-blue/20 rounded-xl p-4 sm:p-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="p-3 bg-coral/10 rounded-xl text-coral shrink-0">
              <CalendarDays size={23} />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-cream">
                Your Reminders
              </h2>

              <p className="text-sm text-muted-blue">
                {reminders.length} payment reminders
              </p>
            </div>

          </div>

          {reminders.length === 0 ? (
            <div className="text-center py-12 text-muted-blue">

              <Bell size={38} className="mx-auto mb-4 opacity-50" />

              <p className="font-medium text-cream mb-2">
                No Reminders Yet
              </p>

              <p className="text-sm">
                Add your first recurring payment reminder.
              </p>

            </div>
          ) : (
            <div className="space-y-4">

              {reminders.map((reminder) => (
                <article
                  key={reminder.id}
                  className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 p-4 sm:p-5 rounded-xl bg-background border border-muted-blue/10 min-w-0"
                >

                  {/* Reminder Information */}
                  <div className="flex items-start gap-3 sm:gap-4 min-w-0 flex-1">

                    <div className="p-3 rounded-xl bg-coral/10 text-coral shrink-0">
                      <Repeat size={22} />
                    </div>

                    <div className="min-w-0 flex-1">

                      <h3 className="font-semibold text-cream mb-1 break-words">
                        {reminder.title}
                      </h3>

                      <p className="text-sm text-muted-blue mb-3 break-words">
                        {reminder.description || "No description"}
                      </p>

                      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-4 text-xs text-muted-blue">

                        <span className="flex items-center gap-1">
                          <Repeat size={14} className="shrink-0" />
                          {reminder.frequency}
                        </span>

                        <span className="flex items-center gap-1">
                          <CalendarDays size={14} className="shrink-0" />
                          {reminder.dueDate}
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock size={14} className="shrink-0" />
                          {getDateStatus(reminder.dueDate)}
                        </span>

                        <span className="flex items-center gap-1 break-words">
                          <Wallet size={14} className="shrink-0" />
                          {getWalletName(reminder.walletId)}
                        </span>

                      </div>

                      {reminder.lastPaidDate && (
                        <p className="text-xs text-green-400 mt-3">
                          Last paid: {reminder.lastPaidDate}
                        </p>
                      )}

                    </div>
                  </div>

                  {/* Reminder Actions */}
                  <div className="flex flex-col sm:flex-row sm:flex-wrap xl:justify-end items-stretch sm:items-center gap-3 min-w-0">

                    <p className="text-lg font-bold text-coral sm:mr-auto xl:mr-2">
                      {formatMoney(reminder.amount)}
                    </p>

                    <button
                      onClick={() => handleMarkAsPaid(reminder.id)}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 py-3 sm:py-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition text-sm whitespace-nowrap"
                      title="Mark as Paid"
                    >
                      <CircleCheck size={18} />
                      Mark as Paid
                    </button>

                    <button
                      onClick={() => handleDelete(reminder.id)}
                      className="w-full sm:w-auto flex items-center justify-center p-3 sm:p-2 rounded-lg text-red-400 hover:bg-surface transition"
                      title="Delete Reminder"
                      aria-label="Delete reminder"
                    >
                      <Trash2 size={19} />
                      <span className="sm:hidden text-sm ml-2">
                        Delete Reminder
                      </span>
                    </button>

                  </div>

                </article>
              ))}

            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default Reminders;
