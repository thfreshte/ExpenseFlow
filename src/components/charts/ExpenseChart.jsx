
import { useContext } from "react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { ExpenseContext } from "../../context/ExpenseContext";

function ExpenseChart() {
  const { transactions } = useContext(ExpenseContext);

  const expenseTransactions = transactions.filter(
    (transaction) => transaction.type === "Expense"
  );

  const categoryTotals = {};

  expenseTransactions.forEach((transaction) => {
    const category = transaction.category || "Other";

    if (!categoryTotals[category]) {
      categoryTotals[category] = 0;
    }

    categoryTotals[category] += Number(transaction.amount);
  });

  const data = Object.entries(categoryTotals).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  const COLORS = [
    "#FF6B5B",
    "#8DA394",
    "#D5C2A8",
    "#526783",
    "#E99587",
    "#A78BFA",
  ];

  return (
    <div className="bg-surface p-6 rounded-xl border border-muted-blue/20">
      <h2 className="text-lg font-semibold text-cream mb-5">
        Expenses by Category
      </h2>

      <div className="w-full h-72">
        {data.length === 0 ? (
          <p className="text-cream text-center pt-20">
            No expense data yet
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                paddingAngle={4}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default ExpenseChart;
