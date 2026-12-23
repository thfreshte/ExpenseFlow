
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
    <div className="w-full min-w-0 overflow-hidden bg-surface p-4 sm:p-6 rounded-xl border border-muted-blue/20">

      <h2 className="text-base sm:text-lg font-semibold text-cream mb-4 sm:mb-5">
        Expenses by Category
      </h2>

      <div className="w-full min-w-0 h-72 sm:h-80">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-sm text-muted-blue text-center">
              No expense data yet
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart
              margin={{
                top: 5,
                right: 5,
                bottom: 5,
                left: 5,
              }}
            >
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="42%"
                outerRadius="55%"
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

              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                wrapperStyle={{
                  fontSize: "12px",
                  paddingTop: "12px",
                  lineHeight: "24px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default ExpenseChart;
