
import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wallet,
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  Landmark,
  Banknote,
  CreditCard,
} from "lucide-react";

import { ExpenseContext } from "../../context/ExpenseContext";
import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";
import Transfer from "./Transfer";
import TransferHistory from "./TransferHistory";

function Wallets() {
  const {
    wallets,
    addWallet,
    updateWallet,
    deleteWallet,
    getWalletBalance,
  } = useContext(ExpenseContext);

  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [editingWallet, setEditingWallet] = useState(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("Bank");
  const [initialBalance, setInitialBalance] = useState("");

  const formatMoney = (amount) =>
    Number(amount).toLocaleString("en-US");

  const getWalletIcon = (walletType) => {
    if (walletType === "Cash") {
      return <Banknote size={24} />;
    }

    if (walletType === "Credit Card") {
      return <CreditCard size={24} />;
    }

    return <Landmark size={24} />;
  };

  const resetForm = () => {
    setName("");
    setType("Bank");
    setInitialBalance("");
    setEditingWallet(null);
    setShowForm(false);
  };

  const handleEdit = (wallet) => {
    setEditingWallet(wallet);
    setName(wallet.name);
    setType(wallet.type);
    setInitialBalance(wallet.initialBalance);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim() || initialBalance === "") return;

    const walletData = {
      name: name.trim(),
      type,
      initialBalance: Number(initialBalance),
    };

    if (editingWallet) {
      updateWallet({
        ...walletData,
        id: editingWallet.id,
      });
    } else {
      addWallet(walletData);
    }

    resetForm();
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this wallet?"
    );

    if (!confirmed) return;

    const deleted = deleteWallet(id);

    if (!deleted) {
      alert(
        "This wallet has transactions or transfers and cannot be deleted."
      );
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-8">
        <Header />

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-coral/10 rounded-xl">
                <Wallet size={26} className="text-coral" />
              </div>

              <h1 className="text-2xl font-bold text-cream">
                My Wallets
              </h1>
            </div>

            <p className="text-muted-blue text-sm">
              Manage your bank accounts, cash and credit cards.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 px-4 py-3 rounded-lg bg-surface border border-muted-blue/20 text-cream hover:bg-background transition"
            >
              <ArrowLeft size={18} />
              Back
            </button>

            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="flex items-center gap-2 px-4 py-3 rounded-lg bg-coral text-white hover:opacity-90 transition"
            >
              <Plus size={18} />
              Add Wallet
            </button>
          </div>
        </div>

        {/* Add / Edit Wallet Form */}
        {showForm && (
          <div className="bg-surface border border-muted-blue/20 rounded-xl p-6 mb-8">
            <h2 className="text-lg font-semibold text-cream mb-5">
              {editingWallet ? "Edit Wallet" : "Create New Wallet"}
            </h2>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-3 gap-5"
            >
              <div>
                <label className="block text-sm text-muted-blue mb-2">
                  Wallet Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. My Bank Account"
                  className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-muted-blue mb-2">
                  Wallet Type
                </label>

                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none"
                >
                  <option value="Bank">Bank Account</option>
                  <option value="Cash">Cash Wallet</option>
                  <option value="Credit Card">Credit Card</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-muted-blue mb-2">
                  Initial Balance
                </label>

                <input
                  type="number"
                  min="0"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  placeholder="Enter balance"
                  className="w-full bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none"
                  required
                />
              </div>

              <div className="md:col-span-3 flex gap-3">
                <button
                  type="submit"
                  className="px-5 py-3 rounded-lg bg-coral text-white hover:opacity-90 transition"
                >
                  {editingWallet ? "Save Changes" : "Create Wallet"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-3 rounded-lg bg-background text-cream border border-muted-blue/20 hover:opacity-80 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Wallet Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {wallets.map((wallet) => (
            <div
              key={wallet.id}
              className="bg-surface border border-muted-blue/20 rounded-xl p-6"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-xl bg-coral/10 text-coral">
                  {getWalletIcon(wallet.type)}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(wallet)}
                    className="p-2 rounded-lg text-muted-blue hover:bg-background hover:text-cream transition"
                    title="Edit"
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    onClick={() => handleDelete(wallet.id)}
                    className="p-2 rounded-lg text-red-400 hover:bg-background transition"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <p className="text-muted-blue text-sm mb-1">
                {wallet.type}
              </p>

              <h3 className="text-lg font-semibold text-cream mb-5">
                {wallet.name}
              </h3>

              <p className="text-muted-blue text-sm mb-1">
                Current Balance
              </p>

              <p className="text-2xl font-bold text-coral">
                {formatMoney(getWalletBalance(wallet.id))}
              </p>
            </div>
          ))}
        </div>

        {wallets.length === 0 && (
          <div className="text-center text-muted-blue py-16">
            No wallets found. Create your first wallet.
          </div>
        )}

        {/* Transfer Form */}
        <Transfer />

        {/* Transfer History */}
        <TransferHistory />
      </main>
    </div>
  );
}

export default Wallets;
