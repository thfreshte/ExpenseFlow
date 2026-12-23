
import { useState, useContext } from "react";

import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";
import SummaryCard from "../../components/SummaryCard/SummaryCard";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
} from "lucide-react";

import ExpenseChart from "../../components/Charts/ExpenseChart";
import IncomeChart from "../../components/Charts/IncomeChart";
import Transactions from "../Transactions/Transactions";
import AddTransaction from "../../components/AddTransaction/AddTransaction";

import { ExpenseContext } from "../../context/ExpenseContext";

function Dashboard() {
  const {
    totalBalance,
    totalIncome,
    totalExpenses,
    savings,
  } = useContext(ExpenseContext);

  const [editingTransaction, setEditingTransaction] = useState(null);

  return (
    <div className="min-h-screen w-full bg-background flex">
      <Sidebar />

      <main className="flex-1 min-w-0 w-full p-3 sm:p-5 md:p-6 xl:p-8">

        <Header />

        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 mt-6 sm:mt-8 min-w-0">

          <div className="min-w-0">
            <SummaryCard
              title="Total Balance"
              amount={`$${totalBalance.toLocaleString("en-US")}`}
              icon={Wallet}
              color="#FF6B5B"
              change="Current balance"
            />
          </div>

          <div className="min-w-0">
            <SummaryCard
              title="Total Income"
              amount={`$${totalIncome.toLocaleString("en-US")}`}
              icon={TrendingUp}
              color="#8DA394"
              change="Total income"
            />
          </div>

          <div className="min-w-0">
            <SummaryCard
              title="Total Expenses"
              amount={`$${totalExpenses.toLocaleString("en-US")}`}
              icon={TrendingDown}
              color="#FF6B5B"
              change="Total expenses"
            />
          </div>

          <div className="min-w-0">
            <SummaryCard
              title="Savings"
              amount={`$${savings.toLocaleString("en-US")}`}
              icon={PiggyBank}
              color="#D5C2A8"
              change="Available savings"
            />
          </div>

        </section>

        {/* Add / Edit Transaction Form */}
        <section className="mt-6 sm:mt-8 min-w-0">
          <AddTransaction
            editingTransaction={editingTransaction}
            setEditingTransaction={setEditingTransaction}
          />
        </section>

        {/* Charts */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 mt-6 sm:mt-8 min-w-0">

          <div className="min-w-0 w-full">
            <ExpenseChart />
          </div>

          <div className="min-w-0 w-full">
            <IncomeChart />
          </div>

        </section>

        {/* Transactions Table */}
        <section className="mt-6 sm:mt-8 min-w-0 w-full">
          <Transactions
            setEditingTransaction={setEditingTransaction}
          />
        </section>

      </main>
    </div>
  );
}

export default Dashboard;
