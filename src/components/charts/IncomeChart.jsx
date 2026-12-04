
import { useContext } from "react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { ExpenseContext } from "../../context/ExpenseContext";

function IncomeChart() {
  const { transactions } = useContext(ExpenseContext);

  const monthlyData = {};

  transactions.forEach((transaction) => {
    if (!transaction.date) return;

    const date = new Date(`${transaction.date}T12:00:00`);

    if (Number.isNaN(date.getTime())) return;

    const monthKey = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    const month = date.toLocaleString("en-US", {
      month: "short",
    });

    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = {
        month: `${month} ${date.getFullYear()}`,
        income: 0,
        expenses: 0,
      };
    }

    if (transaction.type === "Income") {
      monthlyData[monthKey].income += Number(transaction.amount);
    }

    if (transaction.type === "Expense") {
      monthlyData[monthKey].expenses += Number(transaction.amount);
    }
  });

  const data = Object.keys(monthlyData)
    .sort()
    .map((key) => monthlyData[key]);

  return (
    <div className="bg-surface p-6 rounded-xl border border-muted-blue/20">
      <h2 className="text-lg font-semibold text-cream mb-5">
        Income vs Expenses
      </h2>

      <div className="w-full h-72">
        {data.length === 0 ? (
          <p className="text-cream text-center pt-20">
            No transaction data yet
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid
                stroke="#526783"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="month"
                stroke="#D5C2A8"
              />

              <YAxis stroke="#D5C2A8" />

              <Tooltip />
              <Legend />

              <Line
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#8DA394"
                strokeWidth={3}
                dot={{ r: 4 }}
              />

              <Line
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#FF6B5B"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default IncomeChart;
