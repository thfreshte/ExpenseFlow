
import { useContext, useState } from "react";
import { ArrowLeftRight, ArrowRightLeft } from "lucide-react";
import { ExpenseContext } from "../../context/ExpenseContext";

function Transfer() {
  const { wallets, addTransfer, getWalletBalance } =
    useContext(ExpenseContext);

  const [fromWalletId, setFromWalletId] = useState("");
  const [toWalletId, setToWalletId] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  const formatMoney = (value) =>
    Number(value).toLocaleString("en-US");

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");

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

  return (
    <div className="bg-surface border border-muted-blue/20 rounded-xl p-6 mt-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-coral/10 rounded-xl text-coral">
          <ArrowLeftRight size={24} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-cream">
            Transfer Money
          </h2>
          <p className="text-sm text-muted-blue">
            Move money between your wallets.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm text-muted-blue mb-2">
              From Wallet
            </label>

            <select
              value={fromWalletId}
              onChange={(e) => setFromWalletId(e.target.value)}
              className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream"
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

          <div>
            <label className="block text-sm text-muted-blue mb-2">
              To Wallet
            </label>

            <select
              value={toWalletId}
              onChange={(e) => setToWalletId(e.target.value)}
              className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream"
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

        {fromWalletId && toWalletId && (
          <div className="flex items-center justify-center gap-4 p-4 rounded-lg bg-background">
            <span className="text-cream font-medium">
              {wallets.find((w) => w.id === Number(fromWalletId))?.name}
            </span>

            <ArrowRightLeft className="text-coral" size={22} />

            <span className="text-cream font-medium">
              {wallets.find((w) => w.id === Number(toWalletId))?.name}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
              className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-muted-blue mb-2">
              Transfer Date
            </label>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-muted-blue mb-2">
            Description
          </label>

          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description"
            className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream"
          />
        </div>

        {message && (
          <p className="text-sm text-coral">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-coral text-white hover:opacity-90 transition"
        >
          <ArrowLeftRight size={18} />
          Transfer Money
        </button>
      </form>
    </div>
  );
}

export default Transfer;
