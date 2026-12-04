
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowLeftRight } from "lucide-react";

import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";
import Transactions from "./Transactions";

function TransactionsPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-8">
        <Header />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-coral/10 rounded-xl">
                <ArrowLeftRight size={26} className="text-coral" />
              </div>

              <h1 className="text-2xl font-bold text-cream">
                Transactions
              </h1>
            </div>

            <p className="text-muted-blue text-sm">
              View, manage and track all your transactions
            </p>
          </div>

          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-surface border border-muted-blue/20 text-cream hover:bg-muted-blue/20 transition"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>
        </div>

        <Transactions />
      </main>
    </div>
  );
}

export default TransactionsPage;
