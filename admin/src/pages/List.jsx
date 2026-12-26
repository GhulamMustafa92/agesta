import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  Search,
  RefreshCw,
  Trash2,
  Edit3,
  Inbox,
  X,
  Package,
  Star,
  Tag,
  Wallet,
  ChevronLeft,
  ChevronRight,
  Save,
  Menu,
  Bell,
} from "lucide-react";
import { authDataContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const LIST_URL = `${API_URL}/api/product/list`;
const REMOVE_URL = `${API_URL}/api/product/remove`;
const UPDATE_URL = `${API_URL}/api/product/update`;

const CURRENCY = "PKR";
const PAGE_SIZE = 8;

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

const parseSizes = (size) => {
  if (Array.isArray(size)) return size;
  try {
    return JSON.parse(size) || [];
  } catch {
    return [];
  }
};

export default function List() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);

  // Edit State
  const [editingProduct, setEditingProduct] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const navigate = useNavigate();

  const fetchProducts = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(LIST_URL, { signal });
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Products load nahi ho sakay");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchProducts(controller.signal);
    return () => controller.abort();
  }, [fetchProducts]);

  const handleLogOut = async () => {
    try {
      await axios.get(`${API_URL}/api/auth/logout`, {
        withCredentials: true,
      });
      toast("Logout Successfully");
      navigate("/login");
    } catch (err) {
      toast.error("Logout failed. Try Again.");
    }
  };

  const removeProduct = async (p) => {
    if (!window.confirm(`"${p.name}" ko delete karna hai?`)) return;
    try {
      setDeletingId(p._id);
      setError("");
      const res = await fetch(`${REMOVE_URL}/${p._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      setProducts((prev) => prev.filter((x) => x._id !== p._id));
      toast.success("Product deleted successfully");
    } catch (err) {
      setError(err.message || "Product are not deleted");
    } finally {
      setDeletingId(null);
    }
  };

  // Handle Edit Submit
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingProduct?._id) return;

    try {
      setIsUpdating(true);
      setError("");

      const { name, description, price, category, subCategory, bestSeller } =
        editingProduct;

      const res = await fetch(`${UPDATE_URL}/${editingProduct._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          category,
          subCategory,
          bestSeller: !!bestSeller,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Server error (${res.status})`);
      }

      setProducts((prev) =>
        prev.map((p) =>
          p._id === editingProduct._id
            ? data.product || {
                ...p,
                ...editingProduct,
                price: Number(editingProduct.price),
              }
            : p
        )
      );

      setEditingProduct(null);
      toast.success("Product updated successfully");
    } catch (err) {
      setError(err.message || "Product update nahi ho saka");
    } finally {
      setIsUpdating(false);
    }
  };

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryFilter !== "All" && p.category !== categoryFilter)
        return false;
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.subCategory?.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      if (sort === "name") return (a.name || "").localeCompare(b.name || "");
      return (b.date || 0) - (a.date || 0);
    });
  }, [products, search, categoryFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  const stats = [
    { label: "Total Products", value: products.length, icon: Package },
    {
      label: "Best Sellers",
      value: products.filter((p) => p.bestSeller).length,
      icon: Star,
    },
    { label: "Categories", value: categories.length, icon: Tag },
    {
      label: "Avg. Price",
      value: products.length
        ? `${CURRENCY} ${Math.round(
            products.reduce((s, p) => s + (Number(p.price) || 0), 0) /
              products.length
          ).toLocaleString()}`
        : `${CURRENCY} 0`,
      icon: Wallet,
    },
  ];

  const hasFilters = search || categoryFilter !== "All";

  const selectClass =
    "h-10 rounded-lg border border-black/15 bg-white px-3 text-sm font-medium text-black outline-none transition hover:border-red-600/50 focus:border-red-600 focus:ring-4 focus:ring-red-600/15";

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-black antialiased">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar onLogout={handleLogOut} />
      </aside>

      {/* Mobile sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 shadow-2xl">
            <Sidebar
              onClose={() => setMenuOpen(false)}
              onLogout={handleLogOut}
            />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-black/10 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-md text-black/70 hover:text-red-600 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
              <input
                type="text"
                placeholder="Search products, orders..."
                className="h-10 w-64 rounded-lg border border-black/10 bg-[#F5F5F5] pl-9 pr-3 text-sm outline-none transition placeholder:text-black/40 focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-600/15 md:w-80"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 bg-white text-black/70 transition hover:border-red-600/50 hover:text-red-600"
            >
              <Bell className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-red-700 text-sm font-bold text-white">
                A
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-semibold">Admin</p>
                <p className="text-[11px] text-black/50">Super Admin</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6">
          {/* Top banner */}
          <div className="mb-6 rounded-2xl bg-black px-6 py-8 text-white sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-red-500">
                  Admin Panel
                </p>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Product <span className="text-red-600">List</span>
                </h1>
                <p className="mt-1 text-sm font-light text-white/60">
                  Store ke saare products dekhein aur manage karein.
                </p>
              </div>

              <button
                type="button"
                onClick={() => fetchProducts()}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-red-600 bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all duration-300 hover:bg-transparent hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-center justify-between rounded-xl border border-red-600/30 bg-white px-5 py-3 text-sm font-semibold text-red-600 shadow-sm"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Stats */}
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="flex items-center gap-4 rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-600/10 text-red-600">
                    <Icon size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-black/50">
                      {s.label}
                    </p>
                    <p className="mt-1 truncate text-xl font-extrabold text-black sm:text-2xl">
                      {loading ? "-" : s.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Table card */}
          <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 border-b border-black/10 p-4 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by name or category..."
                  aria-label="Search products"
                  className="h-10 w-full rounded-lg border border-black/15 bg-[#F5F5F5] pl-10 pr-3 text-sm text-black outline-none transition placeholder:text-black/40 hover:border-red-600/50 focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-600/15"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by category"
                className={selectClass}
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
                className={selectClass}
              >
                <option value="newest">Newest</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="name">Name (A-Z)</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategoryFilter("All");
                    setPage(1);
                  }}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-black/15 px-4 text-sm font-semibold text-black transition hover:border-red-600 hover:text-red-600"
                >
                  <X size={16} /> Clear
                </button>
              )}
            </div>

            {/* Loading */}
            {loading && (
              <div className="flex flex-col items-center px-4 py-20 text-center">
                <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-black/10 border-t-red-600" />
                <p className="text-sm font-light text-black/60">
                  Loading products...
                </p>
              </div>
            )}

            {/* Empty */}
            {!loading && filtered.length === 0 && (
              <div className="flex flex-col items-center px-4 py-20 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#F5F5F5] text-red-600">
                  <Inbox size={28} />
                </div>
                <h3 className="text-lg font-bold text-black">
                  No products found
                </h3>
                <p className="mt-1 text-sm font-light text-black/60">
                  {products.length === 0
                    ? "Abhi tak koi product add nahi hua."
                    : "Search ya filter change karke dobara try karein."}
                </p>
              </div>
            )}

            {/* Table */}
            {!loading && filtered.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="bg-[#F5F5F5]">
                    <tr className="text-[11px] font-bold uppercase tracking-wider text-black/60">
                      <th className="px-5 py-3">Product</th>
                      <th className="px-5 py-3">Category</th>
                      <th className="px-5 py-3">Sizes</th>
                      <th className="px-5 py-3">Price</th>
                      <th className="px-5 py-3">Added</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {pageItems.map((p) => {
                      const sizes = parseSizes(p.size);
                      return (
                        <tr
                          key={p._id}
                          className="border-t border-black/5 transition-colors hover:bg-[#F5F5F5]/70"
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image1}
                                alt={p.name}
                                loading="lazy"
                                className="h-14 w-14 shrink-0 rounded-lg border border-black/10 object-cover"
                              />
                              <div className="min-w-0">
                                <p className="max-w-[220px] truncate font-bold text-black">
                                  {p.name}
                                </p>
                                {p.bestSeller && (
                                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                                    <Star size={10} /> Best Seller
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-3">
                            <p className="font-semibold text-black">
                              {p.category}
                            </p>
                            <p className="mt-0.5 text-xs text-black/50">
                              {p.subCategory}
                            </p>
                          </td>

                          <td className="px-5 py-3">
                            <div className="flex flex-wrap gap-1">
                              {sizes.length === 0 && (
                                <span className="text-xs text-black/40">-</span>
                              )}
                              {sizes.map((s) => (
                                <span
                                  key={s}
                                  className="rounded-md border border-black/15 bg-white px-2 py-0.5 text-[11px] font-bold text-black"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-3 font-extrabold text-black">
                            {CURRENCY} {Number(p.price).toLocaleString()}
                          </td>

                          <td className="whitespace-nowrap px-5 py-3 text-black/60">
                            {formatDate(p.date)}
                          </td>

                          <td className="px-5 py-3">
                            <div className="flex justify-end gap-2">
                              {/* Edit Button */}
                              <button
                                type="button"
                                onClick={() => setEditingProduct({ ...p })}
                                aria-label={`Edit ${p.name}`}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/15 text-black transition hover:border-black hover:bg-black hover:text-white"
                              >
                                <Edit3 size={15} />
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => removeProduct(p)}
                                disabled={deletingId === p._id}
                                aria-label={`Delete ${p.name}`}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/15 text-black transition hover:border-red-600 hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {deletingId === p._id ? (
                                  <RefreshCw
                                    size={15}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={15} />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {!loading && filtered.length > 0 && (
              <div className="flex flex-col items-center justify-between gap-3 border-t border-black/10 bg-[#F5F5F5] px-5 py-3 sm:flex-row">
                <p className="text-xs text-black/60">
                  Showing{" "}
                  <span className="font-bold text-black">
                    {start + 1}-{Math.min(start + PAGE_SIZE, filtered.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-black">{filtered.length}</span>{" "}
                  products
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-black/15 bg-white transition hover:border-red-600 hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setPage(n)}
                        aria-current={n === currentPage ? "page" : undefined}
                        className={`h-9 min-w-9 rounded-md border px-3 text-xs font-bold transition ${
                          n === currentPage
                            ? "border-red-600 bg-red-600 text-white"
                            : "border-black/15 bg-white text-black hover:border-red-600 hover:text-red-600"
                        }`}
                      >
                        {n}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setPage(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-black/15 bg-white transition hover:border-red-600 hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 pb-4">
              <h2 className="text-lg font-bold text-black">Edit Product</h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-lg p-1 text-black/60 hover:bg-[#F5F5F5] hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black/70">
                  Product Name
                </label>
                <input
                  type="text"
                  value={editingProduct.name || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: e.target.value,
                    })
                  }
                  required
                  className="mt-1 h-10 w-full rounded-lg border border-black/15 px-3 text-sm text-black outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-black/70">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editingProduct.category || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value,
                      })
                    }
                    required
                    className="mt-1 h-10 w-full rounded-lg border border-black/15 px-3 text-sm text-black outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-black/70">
                    Sub Category
                  </label>
                  <input
                    type="text"
                    value={editingProduct.subCategory || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        subCategory: e.target.value,
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-black/15 px-3 text-sm text-black outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black/70">
                  Price ({CURRENCY})
                </label>
                <input
                  type="number"
                  value={editingProduct.price || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      price: e.target.value,
                    })
                  }
                  required
                  className="mt-1 h-10 w-full rounded-lg border border-black/15 px-3 text-sm text-black outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-black/70">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={editingProduct.description || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-black/15 p-3 text-sm text-black outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="bestSellerEdit"
                  checked={editingProduct.bestSeller || false}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      bestSeller: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded accent-red-600"
                />
                <label
                  htmlFor="bestSellerEdit"
                  className="text-sm font-semibold text-black"
                >
                  Mark as Best Seller
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t border-black/10 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-lg border border-black/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-black hover:bg-black/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isUpdating ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}