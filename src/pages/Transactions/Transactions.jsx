
import { useContext, useState, useEffect } from "react";
import { Trash2, Pencil, Search } from "lucide-react";
import { ExpenseContext } from "../../context/ExpenseContext";

function Transactions({ setEditingTransaction }) {
  const {
    transactions,
    deleteTransaction,
    categories,
  } = useContext(ExpenseContext);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const handleEdit = (transaction) => {
    if (!setEditingTransaction) return;

    setEditingTransaction(transaction);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Filter categories based on selected type
  const filteredCategories = categories.filter((category) => {
    return (
      filterType === "All" ||
      category.type === filterType
    );
  });

  // Filter transactions
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = transaction.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === "All" || transaction.type === filterType;

    const matchesCategory =
      filterCategory === "All" ||
      transaction.category === filterCategory;

    return matchesSearch && matchesType && matchesCategory;
  });

  // Sort transactions
  const sortedTransactions = [...filteredTransactions].sort(
    (a, b) => {
      if (sortOrder === "newest") {
        return new Date(b.date) - new Date(a.date);
      }

      return new Date(a.date) - new Date(b.date);
    }
  );

  // Pagination
  const totalPages = Math.ceil(
    sortedTransactions.length / itemsPerPage
  );

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const currentTransactions = sortedTransactions.slice(
    startIndex,
    endIndex
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterCategory, itemsPerPage]);

  // Reset category filter if it no longer exists
  useEffect(() => {
    if (
      filterCategory !== "All" &&
      !categories.some(
        (category) => category.name === filterCategory
      )
    ) {
      setFilterCategory("All");
    }
  }, [categories, filterCategory]);

  // Keep page valid after deleting a transaction
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  return (
    <div className="bg-surface p-6 rounded-xl border border-muted-blue/20 mt-8">
      <h2 className="text-lg font-semibold text-cream mb-6">
        Recent Transactions
      </h2>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-blue"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search transactions..."
            className="w-full bg-background border border-muted-blue/30 rounded-lg py-3 pl-10 pr-3 text-cream outline-none focus:border-coral"
          />
        </div>

        {/* Type Filter */}
        <select
          value={filterType}
          onChange={(e) => {
            setFilterType(e.target.value);
            setFilterCategory("All");
          }}
          className="bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
        >
          <option value="All">All Types</option>
          <option value="Income">Income</option>
          <option value="Expense">Expense</option>
        </select>

        {/* Category Filter */}
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
        >
          <option value="All">All Categories</option>

          {filteredCategories.map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Transactions Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-muted-blue text-sm border-b border-muted-blue/20">
              <th className="py-3">Title</th>
              <th className="py-3">Category</th>
              <th className="py-3">Date</th>
              <th className="py-3">Type</th>
              <th className="py-3">Amount</th>
              <th className="py-3">Edit</th>
              <th className="py-3">Delete</th>
            </tr>
          </thead>

          <tbody>
            {currentTransactions.length === 0 ? (
              <tr>
                <td
                  colSpan="7"
                  className="text-center py-8 text-muted-blue"
                >
                  No transactions found.
                </td>
              </tr>
            ) : (
              currentTransactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  className="border-b border-muted-blue/10 text-cream"
                >
                  <td className="py-4">{transaction.title}</td>
                  <td className="py-4">{transaction.category}</td>
                  <td className="py-4">{transaction.date}</td>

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
                    ${Number(transaction.amount).toLocaleString("en-US")}
                  </td>

                  <td className="py-4">
                    <button
                      onClick={() => handleEdit(transaction)}
                      disabled={!setEditingTransaction}
                      className="text-muted-blue hover:text-cream transition disabled:opacity-30"
                      title="Edit transaction"
                    >
                      <Pencil size={18} />
                    </button>
                  </td>

                  <td className="py-4">
                    <button
                      onClick={() => deleteTransaction(transaction.id)}
                      className="text-coral hover:text-red-400 transition"
                      title="Delete transaction"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-blue">
            Rows per page:
          </span>

          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="bg-background border border-muted-blue/30 rounded-lg p-2 text-cream outline-none"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-blue">
            Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((prev) => prev - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-lg bg-background text-cream disabled:opacity-30 hover:bg-muted-blue/20 transition"
          >
            Previous
          </button>

          <button
            onClick={() => setCurrentPage((prev) => prev + 1)}
            disabled={currentPage >= totalPages}
            className="px-4 py-2 rounded-lg bg-coral text-white disabled:opacity-30 hover:opacity-90 transition"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Transactions;
