
import { useContext, useState } from "react";
import { ArrowLeftRight, ArrowRightLeft } from "lucide-react";

import { ExpenseContext } from "../../context/ExpenseContext";
import { AuthContext } from "../../context/AuthContext";
import LoginRequired from "../../components/LoginRequired/LoginRequired";

function Transfer() {
  const { wallets, addTransfer, getWalletBalance } =
    useContext(ExpenseContext);

  const { isAuthenticated } = useContext(AuthContext);

  const [fromWalletId, setFromWalletId] = useState("");
  const [toWalletId, setToWalletId] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [showLoginRequired, setShowLoginRequired] = useState(false);

  const formatMoney = (value) =>
    Number(value).toLocaleString("en-US");

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");

    // Check login status
    if (!isAuthenticated) {
      setShowLoginRequired(true);
      return;
    }

    if (!fromWalletId || !toWalletId) {
      setMessage("Please select both wallets.");
      return;
    }

    if (fromWalletId === toWalletId) {
      setMessage("Source and destination wallets must be different.");
      return;
    }

    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount <= 0) {
      setMessage("Please enter a valid amount.");
      return;
    }

    if (numericAmount > getWalletBalance(Number(fromWalletId))) {
      setMessage("Insufficient wallet balance.");
      return;
    }

    const success = addTransfer({
      fromWalletId: Number(fromWalletId),
      toWalletId: Number(toWalletId),
      amount: numericAmount,
      date,
      description,
    });

    if (success) {
      setMessage("Money transferred successfully!");

      setFromWalletId("");
      setToWalletId("");
      setAmount("");
      setDescription("");
    }
  };

  // Login warning
  if (showLoginRequired) {
    return <LoginRequired />;
  }

  const sourceWallet = wallets.find(
    (wallet) => wallet.id === Number(fromWalletId)
  );

  const destinationWallet = wallets.find(
    (wallet) => wallet.id === Number(toWalletId)
  );

  return (
    <div className="w-full min-w-0 bg-surface border border-muted-blue/20 rounded-xl p-4 sm:p-6">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">

        <div className="p-3 bg-coral/10 rounded-xl text-coral shrink-0">
          <ArrowLeftRight size={24} />
        </div>

        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-cream">
            Transfer Money
          </h2>

          <p className="text-xs sm:text-sm text-muted-blue mt-1">
            Move money between your wallets.
          </p>
        </div>

      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Wallet Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">

          <div className="min-w-0">
            <label className="block text-sm text-muted-blue mb-2">
              From Wallet
            </label>

            <select
              value={fromWalletId}
              onChange={(e) => setFromWalletId(e.target.value)}
              className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
              required
            >
              <option value="">Select source wallet</option>

              {wallets.map((wallet) => (
                <option key={wallet.id} value={wallet.id}>
                  {wallet.name} - {formatMoney(getWalletBalance(wallet.id))}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label className="block text-sm text-muted-blue mb-2">
              To Wallet
            </label>

            <select
              value={toWalletId}
              onChange={(e) => setToWalletId(e.target.value)}
              className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
              required
            >
              <option value="">Select destination wallet</option>

              {wallets
                .filter((wallet) => wallet.id !== Number(fromWalletId))
                .map((wallet) => (
                  <option key={wallet.id} value={wallet.id}>
                    {wallet.name}
                  </option>
                ))}
            </select>
          </div>

        </div>

        {/* Transfer Preview */}
        {fromWalletId && toWalletId && (
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 p-3 sm:p-4 rounded-lg bg-background">

            <span className="text-cream text-xs sm:text-sm font-medium text-center break-words min-w-0">
              {sourceWallet?.name}
            </span>

            <ArrowRightLeft
              className="text-coral shrink-0"
              size={22}
            />

            <span className="text-cream text-xs sm:text-sm font-medium text-center break-words min-w-0">
              {destinationWallet?.name}
            </span>

          </div>
        )}

        {/* Amount and Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">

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
              className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
              required
            />
          </div>

          <div className="min-w-0">
            <label className="block text-sm text-muted-blue mb-2">
              Transfer Date
            </label>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
              required
            />
          </div>

        </div>

        {/* Description */}
        <div className="min-w-0">
          <label className="block text-sm text-muted-blue mb-2">
            Description
          </label>

          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description"
            className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
          />
        </div>

        {/* Status Message */}
        {message && (
          <p
            role="status"
            className={`text-sm ${
              message === "Money transferred successfully!"
                ? "text-sage"
                : "text-coral"
            }`}
          >
            {message}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-coral text-white hover:opacity-90 transition"
        >
          <ArrowLeftRight size={18} />
          Transfer Money
        </button>

      </form>
    </div>
  );
}

export default Transfer;
