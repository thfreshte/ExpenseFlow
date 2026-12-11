
import { useContext, useState } from "react";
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
} from "lucide-react";

import { ExpenseContext } from "../../context/ExpenseContext";
import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";

function Reminders() {
  const {
    reminders,
    addReminder,
    deleteReminder,
    markReminderPaid,
    wallets,
  } = useContext(ExpenseContext);

  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState("Monthly");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [walletId, setWalletId] = useState("");

  const formatMoney = (value) =>
    Number(value).toLocaleString("en-US");

  const getDateStatus = (date) => {
    const difference = getDateDifference(date);

    if (difference < 0) return "Overdue";
    if (difference === 0) return "Due Today";

    return `${difference} days left`;
  };

  const getDateDifference = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(`${date}T00:00:00`);

    return Math.ceil(
      (due - today) / (1000 * 60 * 60 * 24)
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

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

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reminder?"
    );

    if (confirmed) {
      deleteReminder(id);
    }
  };

  const handleMarkAsPaid = (id) => {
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

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-8">
        <Header />

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-8 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-coral/10 rounded-xl">
              <Bell size={26} className="text-coral" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-cream">
                Payment Reminders
              </h1>

              <p className="text-sm text-muted-blue mt-1">
                Manage your recurring payments.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-coral text-white rounded-lg hover:opacity-90 transition"
          >
            <Plus size={18} />
            Add Reminder
          </button>
        </div>

        {/* Alerts */}
        {overdueReminders.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-5 mb-5">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="text-red-400" size={22} />

              <h2 className="font-semibold text-red-400">
                Overdue Payments
              </h2>
            </div>

            {overdueReminders.map((reminder) => (
              <p
                key={reminder.id}
                className="text-sm text-cream mb-2"
              >
                {reminder.title} - {formatMoney(reminder.amount)}
              </p>
            ))}
          </div>
        )}

        {upcomingReminders.length > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-5 mb-5">
            <div className="flex items-center gap-3 mb-3">
              <AlertCircle className="text-yellow-400" size={22} />

              <h2 className="font-semibold text-yellow-400">
                Upcoming Payments
              </h2>
            </div>

            {upcomingReminders.map((reminder) => (
              <p
                key={reminder.id}
                className="text-sm text-cream mb-2"
              >
                {reminder.title} - {getDateStatus(reminder.dueDate)}
              </p>
            ))}
          </div>
        )}

        {overdueReminders.length === 0 &&
          upcomingReminders.length === 0 && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 mb-5 flex items-center gap-3">
              <CheckCircle className="text-green-400" size={22} />

              <p className="text-sm text-green-400">
                No overdue or upcoming payments.
              </p>
            </div>
          )}

        {/* Reminder Form */}
        {showForm && (
          <div className="bg-surface border border-muted-blue/20 rounded-xl p-6 mb-8">
            <h2 className="text-lg font-semibold text-cream mb-6">
              Create New Reminder
            </h2>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              <div>
                <label className="block text-sm text-muted-blue mb-2">
                  Payment Title
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Internet Bill"
                  required
                  className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none"
                />
              </div>

              <div>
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
                  className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-muted-blue mb-2">
                  Frequency
                </label>

                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none"
                >
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-muted-blue mb-2">
                  Next Payment Date
                </label>

                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                  className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none"
                />
              </div>

              {/* Wallet Selection */}
              <div className="md:col-span-2">
                <label className="block text-sm text-muted-blue mb-2">
                  Payment Wallet
                </label>

                <select
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  required
                  className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none"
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

              <div className="md:col-span-2">
                <label className="block text-sm text-muted-blue mb-2">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description..."
                  rows="3"
                  className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none resize-none"
                />
              </div>

              <div className="md:col-span-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-3 rounded-lg bg-background text-cream border border-muted-blue/20"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={wallets.length === 0}
                  className="px-5 py-3 rounded-lg bg-coral text-white hover:opacity-90 transition disabled:opacity-50"
                >
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Reminders List */}
        <div className="bg-surface border border-muted-blue/20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-coral/10 rounded-xl text-coral">
              <CalendarDays size={23} />
            </div>

            <div>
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
                <div
                  key={reminder.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 p-5 rounded-xl bg-background border border-muted-blue/10"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-coral/10 text-coral">
                      <Repeat size={22} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-cream mb-1">
                        {reminder.title}
                      </h3>

                      <p className="text-sm text-muted-blue mb-2">
                        {reminder.description || "No description"}
                      </p>

                      <div className="flex flex-wrap gap-4 text-xs text-muted-blue">
                        <span className="flex items-center gap-1">
                          <Repeat size={14} />
                          {reminder.frequency}
                        </span>

                        <span className="flex items-center gap-1">
                          <CalendarDays size={14} />
                          {reminder.dueDate}
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {getDateStatus(reminder.dueDate)}
                        </span>

                        <span className="flex items-center gap-1">
                          <Wallet size={14} />
                          {getWalletName(reminder.walletId)}
                        </span>
                      </div>

                      {reminder.lastPaidDate && (
                        <p className="text-xs text-green-400 mt-2">
                          Last paid: {reminder.lastPaidDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
                    <p className="text-lg font-bold text-coral">
                      {formatMoney(reminder.amount)}
                    </p>

                    <button
                      onClick={() => handleMarkAsPaid(reminder.id)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition text-sm"
                      title="Mark as Paid"
                    >
                      <CircleCheck size={18} />
                      Mark as Paid
                    </button>

                    <button
                      onClick={() => handleDelete(reminder.id)}
                      className="p-2 rounded-lg text-red-400 hover:bg-surface transition"
                      title="Delete Reminder"
                    >
                      <Trash2 size={19} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Reminders;
