
import { useContext, useMemo, useState } from "react";
import {
  ChartNoAxesCombined,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  CalendarDays,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { ExpenseContext } from "../../context/ExpenseContext";
import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";

const COLORS = [
  "#FF6B5B",
  "#F4C95D",
  "#6C9BCF",
  "#8BC6A8",
  "#B39DDB",
  "#E89AB8",
  "#70C1B3",
  "#DDA15E",
];

function parseTransactionDate(date) {
  if (!date) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [year, month, day] = date.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(date)) {
    const [month, day, year] = date.split("/").map(Number);
    return new Date(year, month - 1, day);
  }

  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? null
    : new Date(
        parsedDate.getFullYear(),
        parsedDate.getMonth(),
        parsedDate.getDate()
      );
}

function formatMoney(amount) {
  return `$${Number(amount || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

function Reports() {
  const { transactions } = useContext(ExpenseContext);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Filter transactions by date
  const filteredTransactions = useMemo(() => {
    const start = startDate
      ? parseTransactionDate(startDate)
      : null;

    const end = endDate
      ? parseTransactionDate(endDate)
      : null;

    return transactions.filter((transaction) => {
      const date = parseTransactionDate(transaction.date);

      if (!date) return false;

      const matchesStart = !start || date >= start;
      const matchesEnd = !end || date <= end;

      return matchesStart && matchesEnd;
    });
  }, [transactions, startDate, endDate]);

  // Calculate financial totals
  const totalIncome = filteredTransactions
    .filter((item) => item.type === "Income")
    .reduce((total, item) => total + Number(item.amount || 0), 0);

  const totalExpenses = filteredTransactions
    .filter((item) => item.type === "Expense")
    .reduce((total, item) => total + Number(item.amount || 0), 0);

  const savings = totalIncome - totalExpenses;

  const savingsRate =
    totalIncome > 0
      ? (savings / totalIncome) * 100
      : 0;

  // Prepare category chart data
  const categoryData = useMemo(() => {
    const expenses = filteredTransactions.filter(
      (item) => item.type === "Expense"
    );

    const categoryTotals = {};

    expenses.forEach((transaction) => {
      const category = transaction.category || "Other";

      categoryTotals[category] =
        (categoryTotals[category] || 0) +
        Number(transaction.amount || 0);
    });

    return Object.entries(categoryTotals).map(
      ([name, value]) => ({
        name,
        value,
      })
    );
  }, [filteredTransactions]);

  // Prepare monthly income and expense chart data
  const monthlyData = useMemo(() => {
    const monthlyTotals = {};

    filteredTransactions.forEach((transaction) => {
      const date = parseTransactionDate(transaction.date);

      if (!date) return;

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      if (!monthlyTotals[key]) {
        monthlyTotals[key] = {
          month: date.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          }),
          income: 0,
          expenses: 0,
          sortDate: date.getTime(),
        };
      }

      if (transaction.type === "Income") {
        monthlyTotals[key].income += Number(transaction.amount || 0);
      } else if (transaction.type === "Expense") {
        monthlyTotals[key].expenses += Number(transaction.amount || 0);
      }
    });

    return Object.values(monthlyTotals)
      .sort((a, b) => a.sortDate - b.sortDate)
      .slice(-12);
  }, [filteredTransactions]);

  // Recent transactions
  const recentTransactions = [...filteredTransactions]
    .sort((a, b) => {
      const dateA = parseTransactionDate(a.date)?.getTime() || 0;
      const dateB = parseTransactionDate(b.date)?.getTime() || 0;

      return dateB - dateA;
    })
    .slice(0, 5);

  const summaryCards = [
    {
      title: "Total Income",
      amount: totalIncome,
      icon: TrendingUp,
      color: "text-sage",
    },
    {
      title: "Total Expenses",
      amount: totalExpenses,
      icon: TrendingDown,
      color: "text-coral",
    },
    {
      title: "Net Savings",
      amount: savings,
      icon: PiggyBank,
      color: savings >= 0 ? "text-sage" : "text-coral",
    },
    {
      title: "Savings Rate",
      amount: `${savingsRate.toFixed(1)}%`,
      icon: Wallet,
      color: savingsRate >= 0 ? "text-sage" : "text-coral",
      isPercentage: true,
    },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-4 md:p-8">
        <Header />

        <div className="mt-8">
          {/* Page Title */}
          <div className="flex items-center gap-3 mb-8">
            <ChartNoAxesCombined
              size={28}
              className="text-coral"
            />

            <div>
              <h1 className="text-2xl font-bold text-cream">
                Financial Reports
              </h1>

              <p className="text-muted-blue text-sm mt-1">
                Analyze your income and expenses
              </p>
            </div>
          </div>

          {/* Date Filters */}
          <div className="bg-surface p-5 rounded-xl border border-muted-blue/20 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays
                size={20}
                className="text-coral"
              />

              <h2 className="text-cream font-semibold">
                Report Period
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-muted-blue mb-2">
                  Start Date
                </label>

                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
                />
              </div>

              <div>
                <label className="block text-sm text-muted-blue mb-2">
                  End Date
                </label>

                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
                />
              </div>
            </div>

            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
              className="text-coral text-sm mt-4 hover:underline"
            >
              Clear Date Filter
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {summaryCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="bg-surface p-5 rounded-xl border border-muted-blue/20"
                >
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-muted-blue text-sm">
                      {card.title}
                    </p>

                    <Icon
                      size={22}
                      className={card.color}
                    />
                  </div>

                  <h3 className={`text-2xl font-bold ${card.color}`}>
                    {card.isPercentage
                      ? card.amount
                      : formatMoney(card.amount)}
                  </h3>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
            {/* Income vs Expenses */}
            <div className="bg-surface p-5 rounded-xl border border-muted-blue/20">
              <h2 className="text-cream font-semibold mb-6">
                Income vs Expenses
              </h2>

              {monthlyData.length === 0 ? (
                <div className="h-72 flex items-center justify-center text-muted-blue">
                  No data available for this period.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#34445F"
                    />

                    <XAxis
                      dataKey="month"
                      stroke="#8A9BB8"
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      stroke="#8A9BB8"
                      tick={{ fontSize: 11 }}
                    />

                    <Tooltip
                      formatter={(value) => formatMoney(value)}
                      contentStyle={{
                        backgroundColor: "#14213D",
                        border: "1px solid #34445F",
                        borderRadius: "8px",
                        color: "#F4EDE0",
                      }}
                    />

                    <Legend />

                    <Line
                      type="monotone"
                      dataKey="income"
                      name="Income"
                      stroke="#8BC6A8"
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

            {/* Expenses by Category */}
            <div className="bg-surface p-5 rounded-xl border border-muted-blue/20">
              <h2 className="text-cream font-semibold mb-6">
                Expenses by Category
              </h2>

              {categoryData.length === 0 ? (
                <div className="h-72 flex items-center justify-center text-muted-blue">
                  No expense data available.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={55}
                      paddingAngle={3}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => formatMoney(value)}
                      contentStyle={{
                        backgroundColor: "#14213D",
                        border: "1px solid #34445F",
                        borderRadius: "8px",
                        color: "#F4EDE0",
                      }}
                    />

                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Monthly Summary */}
          <div className="bg-surface p-5 rounded-xl border border-muted-blue/20 mb-8">
            <h2 className="text-cream font-semibold mb-5">
              Monthly Summary
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-muted-blue text-sm border-b border-muted-blue/20">
                    <th className="py-3">Month</th>
                    <th className="py-3">Income</th>
                    <th className="py-3">Expenses</th>
                    <th className="py-3">Savings</th>
                  </tr>
                </thead>

                <tbody>
                  {monthlyData.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="text-center py-8 text-muted-blue"
                      >
                        No monthly data available.
                      </td>
                    </tr>
                  ) : (
                    monthlyData.map((month) => {
                      const monthlySavings =
                        month.income - month.expenses;

                      return (
                        <tr
                          key={month.month}
                          className="border-b border-muted-blue/10 text-cream"
                        >
                          <td className="py-4">
                            {month.month}
                          </td>

                          <td className="py-4 text-sage">
                            {formatMoney(month.income)}
                          </td>

                          <td className="py-4 text-coral">
                            {formatMoney(month.expenses)}
                          </td>

                          <td
                            className={`py-4 ${
                              monthlySavings >= 0
                                ? "text-sage"
                                : "text-coral"
                            }`}
                          >
                            {formatMoney(monthlySavings)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-surface p-5 rounded-xl border border-muted-blue/20">
            <h2 className="text-cream font-semibold mb-5">
              Recent Transactions
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-muted-blue text-sm border-b border-muted-blue/20">
                    <th className="py-3">Title</th>
                    <th className="py-3">Category</th>
                    <th className="py-3">Date</th>
                    <th className="py-3">Type</th>
                    <th className="py-3">Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {recentTransactions.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-8 text-muted-blue"
                      >
                        No transactions found.
                      </td>
                    </tr>
                  ) : (
                    recentTransactions.map((transaction) => (
                      <tr
                        key={transaction.id}
                        className="border-b border-muted-blue/10 text-cream"
                      >
                        <td className="py-4">
                          {transaction.title}
                        </td>

                        <td className="py-4">
                          {transaction.category}
                        </td>

                        <td className="py-4">
                          {transaction.date}
                        </td>

                        <td
                          className={`py-4 ${
                            transaction.type === "Income"
                              ? "text-sage"
                              : "text-coral"
                          }`}
                        >
                          {transaction.type}
                        </td>

                        <td className="py-4">
                          {formatMoney(transaction.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Reports;
