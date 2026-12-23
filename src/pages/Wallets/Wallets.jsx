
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
import { AuthContext } from "../../context/AuthContext";

import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";
import LoginRequired from "../../components/LoginRequired/LoginRequired";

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

  const { isAuthenticated } = useContext(AuthContext);

  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [editingWallet, setEditingWallet] = useState(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("Bank");
  const [initialBalance, setInitialBalance] = useState("");

  const [showLoginRequired, setShowLoginRequired] = useState(false);

  const requireLogin = (callback) => {
    if (!isAuthenticated) {
      setShowLoginRequired(true);
      return;
    }

    callback();
  };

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
    requireLogin(() => {
      setEditingWallet(wallet);
      setName(wallet.name);
      setType(wallet.type);
      setInitialBalance(wallet.initialBalance);
      setShowForm(true);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      setShowLoginRequired(true);
      return;
    }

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
    requireLogin(() => {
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
    });
  };

  // Login warning
  if (showLoginRequired) {
    return <LoginRequired />;
  }

  return (
    <div className="min-h-screen w-full bg-background flex overflow-x-hidden">
      <Sidebar />

      <main className="flex-1 min-w-0 w-full p-3 sm:p-5 md:p-6 xl:p-8">

        <Header />

        {/* Page Header */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mt-6 sm:mt-8 mb-6 sm:mb-8">

          <div className="min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-coral/10 rounded-xl shrink-0">
                <Wallet size={26} className="text-coral" />
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-cream">
                My Wallets
              </h1>
            </div>

            <p className="text-muted-blue text-xs sm:text-sm leading-relaxed">
              Manage your bank accounts, cash and credit cards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto">

            <button
              onClick={() => navigate("/")}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-surface border border-muted-blue/20 text-cream hover:bg-background transition"
            >
              <ArrowLeft size={18} />
              Back
            </button>

            <button
              onClick={() =>
                requireLogin(() => {
                  resetForm();
                  setShowForm(true);
                })
              }
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-coral text-white hover:opacity-90 transition"
            >
              <Plus size={18} />
              Add Wallet
            </button>

          </div>
        </section>

        {/* Add / Edit Wallet Form */}
        {showForm && (
          <section className="w-full min-w-0 bg-surface border border-muted-blue/20 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8">

            <div className="flex items-center justify-between gap-3 mb-5">
              <h2 className="text-lg font-semibold text-cream">
                {editingWallet ? "Edit Wallet" : "Create New Wallet"}
              </h2>

              <button
                type="button"
                onClick={resetForm}
                className="text-sm text-muted-blue hover:text-cream transition"
              >
                Cancel
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-5"
            >

              <div className="min-w-0">
                <label className="block text-sm text-muted-blue mb-2">
                  Wallet Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. My Bank Account"
                  className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
                  required
                />
              </div>

              <div className="min-w-0">
                <label className="block text-sm text-muted-blue mb-2">
                  Wallet Type
                </label>

                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
                >
                  <option value="Bank">Bank Account</option>
                  <option value="Cash">Cash Wallet</option>
                  <option value="Credit Card">Credit Card</option>
                </select>
              </div>

              <div className="min-w-0">
                <label className="block text-sm text-muted-blue mb-2">
                  Initial Balance
                </label>

                <input
                  type="number"
                  min="0"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  placeholder="Enter balance"
                  className="w-full min-w-0 bg-background border border-muted-blue/20 rounded-lg p-3 text-cream outline-none focus:border-coral"
                  required
                />
              </div>

              <div className="md:col-span-2 2xl:col-span-3 flex flex-col sm:flex-row gap-3">

                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-3 rounded-lg bg-coral text-white hover:opacity-90 transition"
                >
                  {editingWallet ? "Save Changes" : "Create Wallet"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full sm:w-auto px-5 py-3 rounded-lg bg-background text-cream border border-muted-blue/20 hover:opacity-80 transition"
                >
                  Cancel
                </button>

              </div>
            </form>
          </section>
        )}

        {/* Wallet Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-6 min-w-0">

          {wallets.map((wallet) => (
            <div
              key={wallet.id}
              className="min-w-0 w-full bg-surface border border-muted-blue/20 rounded-xl p-4 sm:p-6"
            >

              <div className="flex justify-between items-start gap-3 mb-6">

                <div className="p-3 rounded-xl bg-coral/10 text-coral shrink-0">
                  {getWalletIcon(wallet.type)}
                </div>

                <div className="flex gap-2 shrink-0">

                  <button
                    onClick={() => handleEdit(wallet)}
                    className="p-2 rounded-lg text-muted-blue hover:bg-background hover:text-cream transition"
                    title="Edit"
                    aria-label={`Edit ${wallet.name}`}
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    onClick={() => handleDelete(wallet.id)}
                    className="p-2 rounded-lg text-red-400 hover:bg-background transition"
                    title="Delete"
                    aria-label={`Delete ${wallet.name}`}
                  >
                    <Trash2 size={18} />
                  </button>

                </div>
              </div>

              <p className="text-muted-blue text-sm mb-1">
                {wallet.type}
              </p>

              <h3 className="text-lg font-semibold text-cream mb-5 break-words">
                {wallet.name}
              </h3>

              <p className="text-muted-blue text-sm mb-1">
                Current Balance
              </p>

              <p className="text-xl sm:text-2xl font-bold text-coral break-words">
                {formatMoney(getWalletBalance(wallet.id))}
              </p>

            </div>
          ))}

        </section>

        {/* Empty State */}
        {wallets.length === 0 && (
          <div className="text-center text-muted-blue py-12 sm:py-16 px-4">
            <Wallet size={40} className="mx-auto mb-4 opacity-50" />

            <p className="text-cream font-medium mb-2">
              No Wallets Found
            </p>

            <p className="text-sm">
              Create your first wallet to start managing your money.
            </p>
          </div>
        )}

        {/* Transfer Form */}
        <section className="mt-6 sm:mt-8 min-w-0 w-full">
          <Transfer />
        </section>

        {/* Transfer History */}
        <section className="mt-6 sm:mt-8 min-w-0 w-full">
          <TransferHistory />
        </section>

      </main>
    </div>
  );
}

export default Wallets;
