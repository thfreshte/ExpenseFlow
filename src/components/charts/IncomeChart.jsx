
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
    <div className="w-full min-w-0 overflow-hidden bg-surface p-4 sm:p-6 rounded-xl border border-muted-blue/20">

      <h2 className="text-base sm:text-lg font-semibold text-cream mb-4 sm:mb-5">
        Income vs Expenses
      </h2>

      <div className="w-full min-w-0 h-72 sm:h-80">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-sm text-muted-blue text-center">
              No transaction data yet
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 10,
                left: -15,
                bottom: 5,
              }}
            >
              <CartesianGrid
                stroke="#526783"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="month"
                stroke="#D5C2A8"
                tick={{ fontSize: 10 }}
                interval="preserveStartEnd"
                minTickGap={20}
              />

              <YAxis
                stroke="#D5C2A8"
                tick={{ fontSize: 10 }}
                width={55}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#1D2D4A",
                  border: "1px solid #526783",
                  borderRadius: "10px",
                  color: "#F4EDE0",
                  fontSize: "12px",
                }}
                labelStyle={{
                  color: "#F4EDE0",
                  marginBottom: "5px",
                }}
              />

              <Legend
                verticalAlign="bottom"
                align="center"
                wrapperStyle={{
                  fontSize: "12px",
                  paddingTop: "12px",
                }}
              />

              <Line
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#8DA394"
                strokeWidth={3}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />

              <Line
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#FF6B5B"
                strokeWidth={3}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default IncomeChart;
