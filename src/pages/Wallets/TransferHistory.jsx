
import { useContext } from "react";
import { Trash2, ArrowRightLeft, History } from "lucide-react";
import { ExpenseContext } from "../../context/ExpenseContext";

function TransferHistory() {
  const { transfers, wallets, deleteTransfer } =
    useContext(ExpenseContext);

  const formatMoney = (amount) =>
    Number(amount).toLocaleString("en-US");

  const getWalletName = (id) => {
    const wallet = wallets.find((item) => item.id === id);
    return wallet ? wallet.name : "Deleted Wallet";
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transfer?"
    );

    if (confirmed) {
      deleteTransfer(id);
    }
  };

  return (
    <div className="bg-surface border border-muted-blue/20 rounded-xl p-6 mt-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-coral/10 rounded-xl text-coral">
          <History size={24} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-cream">
            Transfer History
          </h2>
          <p className="text-sm text-muted-blue">
            View all your wallet transfers.
          </p>
        </div>
      </div>

      {transfers.length === 0 ? (
        <div className="text-center py-10 text-muted-blue">
          <ArrowRightLeft size={32} className="mx-auto mb-3 opacity-50" />
          <p>No transfers yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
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
                  <td className="py-4 px-3">
                    {getWalletName(transfer.fromWalletId)}
                  </td>

                  <td className="py-4 px-3">
                    {getWalletName(transfer.toWalletId)}
                  </td>

                  <td className="py-4 px-3 font-semibold text-coral">
                    {formatMoney(transfer.amount)}
                  </td>

                  <td className="py-4 px-3">
                    {transfer.date}
                  </td>

                  <td className="py-4 px-3 text-muted-blue">
                    {transfer.description || "-"}
                  </td>

                  <td className="py-4 px-3 text-center">
                    <button
                      onClick={() => handleDelete(transfer.id)}
                      className="p-2 rounded-lg text-red-400 hover:bg-background"
                      title="Delete transfer"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TransferHistory;
