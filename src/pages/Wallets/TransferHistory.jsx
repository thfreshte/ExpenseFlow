
import { useContext, useState } from "react";
import { Trash2, ArrowRightLeft, History } from "lucide-react";

import { ExpenseContext } from "../../context/ExpenseContext";
import { AuthContext } from "../../context/AuthContext";
import LoginRequired from "../../components/LoginRequired/LoginRequired";

function TransferHistory() {
  const { transfers, wallets, deleteTransfer } =
    useContext(ExpenseContext);

  const { isAuthenticated } = useContext(AuthContext);

  const [showLoginRequired, setShowLoginRequired] = useState(false);

  const formatMoney = (amount) =>
    Number(amount).toLocaleString("en-US");

  const getWalletName = (id) => {
    const wallet = wallets.find((item) => item.id === id);
    return wallet ? wallet.name : "Deleted Wallet";
  };

  const handleDelete = (id) => {
    if (!isAuthenticated) {
      setShowLoginRequired(true);
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this transfer?"
    );

    if (confirmed) {
      deleteTransfer(id);
    }
  };

  if (showLoginRequired) {
    return <LoginRequired />;
  }

  return (
    <div className="w-full min-w-0 bg-surface border border-muted-blue/20 rounded-xl p-4 sm:p-6">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">

        <div className="p-3 bg-coral/10 rounded-xl text-coral shrink-0">
          <History size={24} />
        </div>

        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-cream">
            Transfer History
          </h2>

          <p className="text-xs sm:text-sm text-muted-blue mt-1">
            View all your wallet transfers.
          </p>
        </div>

      </div>

      {/* Empty State */}
      {transfers.length === 0 ? (
        <div className="text-center py-10 text-muted-blue">
          <ArrowRightLeft
            size={32}
            className="mx-auto mb-3 opacity-50"
          />

          <p>No transfers yet.</p>
        </div>
      ) : (
        <div className="w-full min-w-0">

          <p className="text-xs text-muted-blue mb-2 sm:hidden">
            Swipe horizontally to view all transfer details.
          </p>

          {/* Transfer Table */}
          <div className="w-full overflow-x-auto overscroll-x-contain rounded-lg">

            <table className="w-full min-w-[700px] text-left">

              <thead>
                <tr className="text-muted-blue text-sm border-b border-muted-blue/20">
                  <th className="py-4 px-3">From</th>
                  <th className="py-4 px-3">To</th>
                  <th className="py-4 px-3">Amount</th>
                  <th className="py-4 px-3">Date</th>
                  <th className="py-4 px-3">Description</th>
                  <th className="py-4 px-3 text-center">Delete</th>
                </tr>
              </thead>

              <tbody>
                {transfers.map((transfer) => (
                  <tr
                    key={transfer.id}
                    className="border-b border-muted-blue/10 text-sm text-cream"
                  >
                    <td className="py-4 px-3 max-w-[160px] break-words">
                      {getWalletName(transfer.fromWalletId)}
                    </td>

                    <td className="py-4 px-3 max-w-[160px] break-words">
                      {getWalletName(transfer.toWalletId)}
                    </td>

                    <td className="py-4 px-3 font-semibold text-coral whitespace-nowrap">
                      {formatMoney(transfer.amount)}
                    </td>

                    <td className="py-4 px-3 whitespace-nowrap">
                      {transfer.date}
                    </td>

                    <td className="py-4 px-3 text-muted-blue max-w-[200px] break-words">
                      {transfer.description || "-"}
                    </td>

                    <td className="py-4 px-3 text-center">
                      <button
                        onClick={() => handleDelete(transfer.id)}
                        className="p-2 rounded-lg text-red-400 hover:bg-background transition"
                        title="Delete transfer"
                        aria-label="Delete transfer"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        </div>
      )}

    </div>
  );
}

export default TransferHistory;
