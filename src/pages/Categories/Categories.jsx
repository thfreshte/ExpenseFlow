
import { useContext, useState, useEffect } from "react";
import {
  Tags,
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";
import { ExpenseContext } from "../../context/ExpenseContext";

function Categories() {
  const navigate = useNavigate();

  const {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useContext(ExpenseContext);

  const [name, setName] = useState("");
  const [type, setType] = useState("Expense");
  const [editingCategory, setEditingCategory] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (editingCategory) {
      setName(editingCategory.name);
      setType(editingCategory.type);
      setShowForm(true);
    }
  }, [editingCategory]);

  const resetForm = () => {
    setName("");
    setType("Expense");
    setEditingCategory(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) return;

    const categoryData = {
      name: name.trim(),
      type,
    };

    if (editingCategory) {
      updateCategory({
        ...categoryData,
        id: editingCategory.id,
      });
    } else {
      addCategory(categoryData);
    }

    resetForm();
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (confirmed) {
      deleteCategory(id);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-8">
        <Header />

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-coral/10 rounded-xl">
                <Tags size={26} className="text-coral" />
              </div>

              <h1 className="text-2xl font-bold text-cream">
                Categories
              </h1>
            </div>

            <p className="text-sm text-muted-blue">
              Organize and manage your income and expense categories.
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

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-surface p-5 rounded-xl border border-muted-blue/20">
            <p className="text-sm text-muted-blue">
              Total Categories
            </p>
            <h2 className="text-2xl font-bold text-cream mt-2">
              {categories.length}
            </h2>
          </div>

          <div className="bg-surface p-5 rounded-xl border border-muted-blue/20">
            <p className="text-sm text-muted-blue">
              Income Categories
            </p>
            <h2 className="text-2xl font-bold text-sage mt-2">
              {categories.filter((item) => item.type === "Income").length}
            </h2>
          </div>

          <div className="bg-surface p-5 rounded-xl border border-muted-blue/20">
            <p className="text-sm text-muted-blue">
              Expense Categories
            </p>
            <h2 className="text-2xl font-bold text-coral mt-2">
              {categories.filter((item) => item.type === "Expense").length}
            </h2>
          </div>
        </div>

        {/* Category List */}
        <div className="bg-surface p-6 rounded-xl border border-muted-blue/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-semibold text-cream">
                All Categories
              </h2>
              <p className="text-sm text-muted-blue mt-1">
                Manage your existing categories.
              </p>
            </div>

            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="flex items-center justify-center gap-2 bg-coral text-white px-4 py-3 rounded-lg hover:opacity-90 transition"
            >
              <Plus size={18} />
              Add Category
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-muted-blue text-sm border-b border-muted-blue/20">
                  <th className="py-3">Category Name</th>
                  <th className="py-3">Type</th>
                  <th className="py-3">Edit</th>
                  <th className="py-3">Delete</th>
                </tr>
              </thead>

              <tbody>
                {categories.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="text-center py-8 text-muted-blue"
                    >
                      No categories found.
                    </td>
                  </tr>
                ) : (
                  categories.map((category) => (
                    <tr
                      key={category.id}
                      className="border-b border-muted-blue/10 text-cream"
                    >
                      <td className="py-4 font-medium">
                        {category.name}
                      </td>

                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            category.type === "Income"
                              ? "bg-sage/10 text-sage"
                              : "bg-coral/10 text-coral"
                          }`}
                        >
                          {category.type}
                        </span>
                      </td>

                      <td className="py-4">
                        <button
                          onClick={() => handleEdit(category)}
                          className="text-muted-blue hover:text-cream transition"
                          title="Edit category"
                        >
                          <Pencil size={18} />
                        </button>
                      </td>

                      <td className="py-4">
                        <button
                          onClick={() => handleDelete(category.id)}
                          className="text-coral hover:text-red-400 transition"
                          title="Delete category"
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
        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-surface border border-muted-blue/20 rounded-2xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-cream">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>

                <button
                  onClick={resetForm}
                  className="text-muted-blue hover:text-cream"
                >
                  <X size={22} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm text-muted-blue mb-2">
                    Category Name
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter category name"
                    className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-muted-blue mb-2">
                    Category Type
                  </label>

                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-background border border-muted-blue/30 rounded-lg p-3 text-cream outline-none focus:border-coral"
                  >
                    <option value="Expense">Expense</option>
                    <option value="Income">Income</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-coral text-white py-3 rounded-lg hover:opacity-90 transition"
                  >
                    {editingCategory ? "Update Category" : "Add Category"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-5 bg-background text-cream rounded-lg hover:bg-muted-blue/20 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Categories;
