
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
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 p-8">
        <Header />

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-5 mt-8">
          <SummaryCard
            title="Total Balance"
            amount={`$${totalBalance.toLocaleString("en-US")}`}
            icon={Wallet}
            color="#FF6B5B"
            change="Current balance"
          />

          <SummaryCard
            title="Total Income"
            amount={`$${totalIncome.toLocaleString("en-US")}`}
            icon={TrendingUp}
            color="#8DA394"
            change="Total income"
          />

          <SummaryCard
            title="Total Expenses"
            amount={`$${totalExpenses.toLocaleString("en-US")}`}
            icon={TrendingDown}
            color="#FF6B5B"
            change="Total expenses"
          />

          <SummaryCard
            title="Savings"
            amount={`$${savings.toLocaleString("en-US")}`}
            icon={PiggyBank}
            color="#D5C2A8"
            change="Available savings"
          />
        </div>

        {/* Add / Edit Transaction Form */}
        <AddTransaction
          editingTransaction={editingTransaction}
          setEditingTransaction={setEditingTransaction}
        />

        {/* Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">
          <ExpenseChart />
          <IncomeChart />
        </div>

        {/* Transactions Table */}
        <Transactions
          setEditingTransaction={setEditingTransaction}
        />
      </main>
    </div>
  );
}

export default Dashboard;
