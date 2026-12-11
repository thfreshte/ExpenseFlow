
import { useContext, useState, useEffect, useRef } from "react";
import {
  Trash2,
  Pencil,
  Search,
  Download,
  Upload,
  FileText,
} from "lucide-react";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { ExpenseContext } from "../../context/ExpenseContext";

function Transactions({ setEditingTransaction }) {
  const {
    transactions,
    deleteTransaction,
    addTransaction,
    categories,
  } = useContext(ExpenseContext);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const fileInputRef = useRef(null);

  // Edit transaction
  const handleEdit = (transaction) => {
    if (!setEditingTransaction) return;

    setEditingTransaction(transaction);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Convert transaction date to a comparable date
  const parseTransactionDate = (date) => {
    if (!date) return null;

    // Format: YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [year, month, day] = date.split("-").map(Number);
      return new Date(year, month - 1, day).getTime();
    }

    // Format: M/D/YYYY or MM/DD/YYYY
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(date)) {
      const [month, day, year] = date.split("/").map(Number);
      return new Date(year, month - 1, day).getTime();
    }

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? null
      : new Date(
          parsedDate.getFullYear(),
          parsedDate.getMonth(),
          parsedDate.getDate()
        ).getTime();
  };

  // Escape CSV values
  const escapeCSV = (value) => {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  };

  // Export filtered transactions to CSV
  const handleExportCSV = () => {
    if (sortedTransactions.length === 0) {
      alert("There are no transactions to export.");
      return;
    }

    const headers = [
      "title",
      "amount",
      "date",
      "category",
      "type",
      "walletId",
    ];

    // Export only filtered and sorted transactions
    const rows = sortedTransactions.map((transaction) =>
      headers
        .map((header) => escapeCSV(transaction[header]))
        .join(",")
    );

    const csvContent = [
      headers.join(","),
      ...rows,
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ExpenseFlow-Transactions.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Export filtered transactions to PDF
  const handleExportPDF = () => {
    if (sortedTransactions.length === 0) {
      alert("There are no transactions to export.");
      return;
    }

    const doc = new jsPDF();

    const incomeTotal = sortedTransactions
      .filter((item) => item.type === "Income")
      .reduce((total, item) => total + Number(item.amount), 0);

    const expenseTotal = sortedTransactions
      .filter((item) => item.type === "Expense")
      .reduce((total, item) => total + Number(item.amount), 0);

    doc.setFontSize(18);
    doc.text("ExpenseFlow - Transactions Report", 14, 20);

    doc.setFontSize(10);
    doc.text(
      `Generated: ${new Date().toLocaleDateString("en-US")}`,
      14,
      28
    );

    doc.text(`Total Transactions: ${sortedTransactions.length}`, 14, 36);
    doc.text(`Total Income: $${incomeTotal.toLocaleString("en-US")}`, 14, 43);
    doc.text(`Total Expenses: $${expenseTotal.toLocaleString("en-US")}`, 14, 50);

    const tableRows = sortedTransactions.map((transaction) => [
      transaction.title,
      transaction.category,
      transaction.date,
      transaction.type,
      `$${Number(transaction.amount).toLocaleString("en-US")}`,
    ]);

    autoTable(doc, {
      startY: 58,
      head: [
        ["Title", "Category", "Date", "Type", "Amount"],
      ],
      body: tableRows,
      theme: "grid",
      headStyles: {
        fillColor: [20, 33, 61],
        textColor: [244, 237, 224],
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
    });

    doc.save("ExpenseFlow-Transactions.pdf");
  };

  // Parse CSV while supporting quoted values
  const parseCSV = (text) => {
    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (char === '"' && insideQuotes && nextChar === '"') {
        value += '"';
        i++;
      } else if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if (char === "," && !insideQuotes) {
        row.push(value);
        value = "";
      } else if (
        (char === "\n" || char === "\r") &&
        !insideQuotes
      ) {
        if (char === "\r" && nextChar === "\n") {
          i++;
        }

        row.push(value);

        if (row.some((cell) => cell.trim() !== "")) {
          rows.push(row);
        }

        row = [];
        value = "";
      } else {
        value += char;
      }
    }

    row.push(value);

    if (row.some((cell) => cell.trim() !== "")) {
      rows.push(row);
    }

    return rows;
  };

  // Import transactions from CSV
  const handleImportCSV = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      alert("Please select a CSV file.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target.result.replace(/^\uFEFF/, "");
        const rows = parseCSV(content);

        if (rows.length < 2) {
          alert("The CSV file does not contain transaction data.");
          return;
        }

        const headers = rows[0].map((header) =>
          header.trim().toLowerCase()
        );

        const requiredHeaders = [
          "title",
          "amount",
          "date",
          "category",
          "type",
        ];

        const missingHeaders = requiredHeaders.filter(
          (header) => !headers.includes(header)
        );

        if (missingHeaders.length > 0) {
          alert(`Missing columns: ${missingHeaders.join(", ")}`);
          return;
        }

        const importedTransactions = [];
        let invalidRows = 0;

        rows.slice(1).forEach((row, index) => {
          const transaction = {};

          headers.forEach((header, columnIndex) => {
            transaction[header] = row[columnIndex]?.trim() ?? "";
          });

          const amount = Number(transaction.amount);

          const valid =
            transaction.title &&
            transaction.date &&
            transaction.category &&
            ["Income", "Expense"].includes(transaction.type) &&
            Number.isFinite(amount) &&
            amount > 0;

          if (!valid) {
            invalidRows++;
            return;
          }

          importedTransactions.push({
            id: Date.now() + index,
            title: transaction.title,
            amount,
            date: transaction.date,
            category: transaction.category,
            type: transaction.type,
            walletId: transaction.walletId
              ? Number(transaction.walletId)
              : undefined,
          });
        });

        if (importedTransactions.length === 0) {
          alert("No valid transactions were found in this file.");
          return;
        }

        importedTransactions.forEach((transaction) => {
          addTransaction(transaction);
        });

        alert(
          `${importedTransactions.length} transactions imported successfully.\n${invalidRows} invalid rows skipped.`
        );
      } catch (error) {
        alert("There was a problem reading the CSV file.");
        console.error(error);
      } finally {
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      alert("Could not read the selected file.");
      event.target.value = "";
    };

    reader.readAsText(file);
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
    const searchValue = searchTerm.toLowerCase().trim();

    const matchesSearch =
      transaction.title?.toLowerCase().includes(searchValue) ||
      String(transaction.amount).includes(searchValue);

    const matchesType =
      filterType === "All" || transaction.type === filterType;

    const matchesCategory =
      filterCategory === "All" ||
      transaction.category === filterCategory;

    const transactionDate = parseTransactionDate(transaction.date);

    const startTimestamp = startDate
      ? parseTransactionDate(startDate)
      : null;

    const endTimestamp = endDate
      ? parseTransactionDate(endDate)
      : null;

    const matchesStartDate =
      !startTimestamp ||
      (transactionDate !== null &&
        transactionDate >= startTimestamp);

    const matchesEndDate =
      !endTimestamp ||
      (transactionDate !== null &&
        transactionDate <= endTimestamp);

    return (
      matchesSearch &&
      matchesType &&
      matchesCategory &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  // Sort transactions
  const sortedTransactions = [...filteredTransactions].sort(
    (a, b) => {
      const dateA = parseTransactionDate(a.date) ?? 0;
      const dateB = parseTransactionDate(b.date) ?? 0;

      if (sortOrder === "newest") {
        return dateB - dateA;
      }

      return dateA - dateB;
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
  }, [
    searchTerm,
    filterType,
    filterCategory,
    startDate,
    endDate,
    itemsPerPage,
  ]);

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-lg font-semibold text-cream">
          Recent Transactions
        </h2>

        {/* Import / Export Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-background border border-muted-blue/20 text-cream hover:border-coral transition"
          >
            <Upload size={17} />
            Import CSV
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleImportCSV}
            className="hidden"
          />

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-coral text-white hover:opacity-90 transition"
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-background border border-muted-blue/20 text-cream hover:border-coral transition"
          >
            <FileText size={17} />
            Export PDF
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-blue"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title or amount..."
            className="w-full bg-background border border-muted-blue/30 rounded-lg py-3 pl-10 pr-3 text-cream outline-none focus:border-coral"
          />
        </div>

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

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        {/* Start Date Filter */}
        <div>
          <label className="block text-sm text-muted-blue mb-2">
            From Date
          </label>

          <input
            type="date"
            value={startDate}
            max={endDate || undefined}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
          />
        </div>

        {/* End Date Filter */}
        <div>
          <label className="block text-sm text-muted-blue mb-2">
            To Date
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

      {/* Clear Filters */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => {
            setSearchTerm("");
            setFilterType("All");
            setFilterCategory("All");
            setStartDate("");
            setEndDate("");
            setSortOrder("newest");
          }}
          className="text-sm text-coral hover:underline"
        >
          Clear Filters
        </button>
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
