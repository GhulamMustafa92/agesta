import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  Search,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Inbox,
  X,
  Phone,
  MapPin,
  User,
  Package,
  Clock,
  CheckCircle2,
  Wallet,
  Menu,
  Bell,
} from "lucide-react";
import { authDataContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const LIST_URL = `${API_URL}/api/order/list`;
const STATUS_URL = `${API_URL}/api/order/status`;

const CURRENCY = "PKR";
const STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Confirmed: "bg-black text-white border-black",
  Shipped: "bg-red-50 text-red-600 border-red-200",
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-black/5 text-black/50 border-black/10",
};

const dotStyles = {
  Pending: "bg-amber-500",
  Confirmed: "bg-white",
  Shipped: "bg-red-600",
  Delivered: "bg-emerald-500",
  Cancelled: "bg-black/40",
};

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

export default function Order() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [expanded, setExpanded] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [readOrderIds, setReadOrderIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("readOrderIds") || "[]");
    } catch {
      return [];
    }
  });

  const navigate = useNavigate();

  const fetchOrders = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(LIST_URL, { signal });
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : data.orders || []);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Orders load nahi ho sakay");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchOrders(controller.signal);
    const poll = window.setInterval(() => fetchOrders(), 15000);
    return () => {
      controller.abort();
      window.clearInterval(poll);
    };
  }, [fetchOrders]);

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

  const updateStatus = async (id, status) => {
    const previous = orders;
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
    setUpdatingId(id);
    try {
      const res = await fetch(`${STATUS_URL}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      toast.success("Order status updated");
    } catch (err) {
      setOrders(previous);
      setError(err.message || "Status update nahi ho saka");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "All" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.customer?.name?.toLowerCase().includes(q) ||
        o.customer?.phone?.toLowerCase().includes(q) ||
        o._id?.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const stats = [
    { label: "Total Orders", value: orders.length, icon: Package },
    {
      label: "Pending",
      value: orders.filter((o) => o.status === "Pending").length,
      icon: Clock,
    },
    {
      label: "Delivered",
      value: orders.filter((o) => o.status === "Delivered").length,
      icon: CheckCircle2,
    },
    {
      label: "Revenue",
      value: `${CURRENCY} ${orders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + (o.amount || 0), 0)
        .toLocaleString()}`,
      icon: Wallet,
    },
  ];

  const hasFilters = search || statusFilter !== "All";

  const sortedOrders = useMemo(
    () =>
      [...orders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [orders],
  );
  const unreadOrders = sortedOrders.filter((order) => !readOrderIds.includes(order._id));

  const openNotifications = () => {
    setNotificationsOpen((open) => !open);
  };

  const openOrderFromNotification = (orderId) => {
    const nextIds = [...new Set([...readOrderIds, orderId])];
    setReadOrderIds(nextIds);
    localStorage.setItem("readOrderIds", JSON.stringify(nextIds));
    setNotificationsOpen(false);
    setExpanded(orderId);
    window.setTimeout(() => {
      document.getElementById(`order-${orderId}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);
  };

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
              onClick={openNotifications}
              aria-expanded={notificationsOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 bg-white text-black/70 transition hover:border-red-600/50 hover:text-red-600"
            >
              <Bell className="h-4 w-4" />
              {unreadOrders.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white ring-2 ring-white">
                  {unreadOrders.length > 99 ? "99+" : unreadOrders.length}
                </span>
              )}
            </button>
            {notificationsOpen && (
              <div className="absolute right-4 top-14 z-50 w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-xl border border-black/10 bg-white shadow-2xl sm:right-6">
                <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
                  <p className="text-sm font-bold">Order Notifications</p>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    aria-label="Close notifications"
                    className="text-black/40 hover:text-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {sortedOrders.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-black/50">
                      Abhi koi notification nahi hai.
                    </p>
                  ) : (
                    sortedOrders.slice(0, 20).map((order) => {
                      const isUnread = !readOrderIds.includes(order._id);
                      return (
                        <button
                          type="button"
                          key={order._id}
                          onClick={() => openOrderFromNotification(order._id)}
                          className={`flex w-full gap-3 border-b border-black/5 px-4 py-3 text-left transition last:border-b-0 hover:bg-red-50 ${
                            isUnread ? "bg-red-50/50" : "bg-white"
                          }`}
                        >
                          <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${isUnread ? "bg-red-600" : "bg-black/20"}`} />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-black">
                              New order from {order.customer?.name || "Customer"}
                            </span>
                            <span className="mt-1 block text-xs text-black/55">
                              #{order._id.slice(-8).toUpperCase()} · {CURRENCY} {(order.amount || 0).toLocaleString()} · {formatDate(order.createdAt)}
                            </span>
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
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
                  Order <span className="text-red-600">Management</span>
                </h1>
                <p className="mt-1 text-sm font-light text-white/60">
                  Customers ke orders dekhein aur unka status manage karein.
                </p>
              </div>

              <button
                type="button"
                onClick={() => fetchOrders()}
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
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, phone or order id..."
                  aria-label="Search orders"
                  className="h-10 w-full rounded-lg border border-black/15 bg-[#F5F5F5] pl-10 pr-3 text-sm text-black outline-none transition placeholder:text-black/40 hover:border-red-600/50 focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-600/15"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className={selectClass}
              >
                <option value="All">All Status</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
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
                  Loading orders...
                </p>
              </div>
            )}

            {/* Empty */}
            {!loading && filtered.length === 0 && (
              <div className="flex flex-col items-center px-4 py-20 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#F5F5F5] text-red-600">
                  <Inbox size={28} />
                </div>
                <h3 className="text-lg font-bold text-black">No orders found</h3>
                <p className="mt-1 text-sm font-light text-black/60">
                  {orders.length === 0
                    ? "Abhi tak koi order nahi aaya."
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
                      <th className="px-5 py-3">Order</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Items</th>
                      <th className="px-5 py-3">Total</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.map((o) => {
                      const isOpen = expanded === o._id;
                      const itemCount = (o.items || []).reduce(
                        (sum, i) => sum + (i.qty || 0),
                        0
                      );

                      return (
                        <React.Fragment key={o._id}>
                          <tr
                            id={`order-${o._id}`}
                            className={`border-t border-black/5 transition-colors hover:bg-[#F5F5F5]/70 ${
                              isOpen ? "bg-[#F5F5F5]/70" : ""
                            }`}
                          >
                            <td className="px-5 py-4 font-bold text-black">
                              #{o._id.slice(-8).toUpperCase()}
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-semibold text-black">
                                {o.customer?.name}
                              </p>
                              <p className="mt-0.5 text-xs text-black/50">
                                {o.customer?.phone}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-black/60">
                              {formatDate(o.createdAt)}
                            </td>
                            <td className="px-5 py-4 text-black/70">
                              {itemCount} item{itemCount !== 1 ? "s" : ""}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 font-extrabold text-black">
                              {CURRENCY} {(o.amount || 0).toLocaleString()}
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                                  statusStyles[o.status] || statusStyles.Pending
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    dotStyles[o.status] || dotStyles.Pending
                                  }`}
                                />
                                {o.status}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <select
                                  value={o.status}
                                  onChange={(e) =>
                                    updateStatus(o._id, e.target.value)
                                  }
                                  disabled={updatingId === o._id}
                                  aria-label={`Update status for order ${o._id.slice(-8)}`}
                                  className={`${selectClass} h-9 text-xs disabled:cursor-not-allowed disabled:opacity-60`}
                                >
                                  {STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpanded(isOpen ? null : o._id)
                                  }
                                  aria-expanded={isOpen}
                                  aria-label="Toggle details"
                                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                                    isOpen
                                      ? "border-red-600 bg-red-600 text-white"
                                      : "border-black/15 text-black hover:border-red-600 hover:text-red-600"
                                  }`}
                                >
                                  {isOpen ? (
                                    <ChevronUp size={16} />
                                  ) : (
                                    <ChevronDown size={16} />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* Details row */}
                          {isOpen && (
                            <tr className="border-t border-black/5 bg-[#F5F5F5]">
                              <td colSpan={7} className="p-5">
                                <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                                  {/* Items */}
                                  <div className="space-y-3">
                                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-black">
                                      <span className="h-3 w-1 rounded-full bg-red-600" />
                                      Items
                                    </h4>
                                    {(o.items || []).map((i, idx) => (
                                      <div
                                        key={`${i.product}-${i.size}-${idx}`}
                                        className="flex items-center gap-3 rounded-xl border border-black/10 bg-white p-3"
                                      >
                                        {i.image && (
                                          <img
                                            src={i.image}
                                            alt={i.name}
                                            className="h-14 w-14 shrink-0 rounded-lg object-cover"
                                          />
                                        )}
                                        <div className="min-w-0 flex-1">
                                          <p className="truncate text-sm font-bold text-black">
                                            {i.name}
                                          </p>
                                          <p className="mt-0.5 text-xs text-black/60">
                                            {i.size ? `Size: ${i.size} · ` : ""}
                                            Qty: {i.qty} · {CURRENCY}{" "}
                                            {(i.price || 0).toLocaleString()}
                                          </p>
                                        </div>
                                        <p className="text-sm font-extrabold text-black">
                                          {CURRENCY}{" "}
                                          {(
                                            (i.price || 0) * (i.qty || 0)
                                          ).toLocaleString()}
                                        </p>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Customer + totals */}
                                  <div className="space-y-4">
                                    <div className="rounded-xl border border-black/10 bg-white p-4">
                                      <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-black">
                                        <span className="h-3 w-1 rounded-full bg-red-600" />
                                        Customer
                                      </h4>
                                      <div className="space-y-2.5 text-sm text-black/80">
                                        <p className="flex items-center gap-2">
                                          <User
                                            size={14}
                                            className="shrink-0 text-red-600"
                                          />
                                          {o.customer?.name}
                                        </p>
                                        <p className="flex items-center gap-2">
                                          <Phone
                                            size={14}
                                            className="shrink-0 text-red-600"
                                          />
                                          <a
                                            href={`tel:${o.customer?.phone}`}
                                            className="hover:text-red-600"
                                          >
                                            {o.customer?.phone}
                                          </a>
                                        </p>
                                        {o.customer?.email && (
                                          <p className="flex items-center gap-2 break-all">
                                            <User
                                              size={14}
                                              className="shrink-0 text-red-600"
                                            />
                                            {o.customer.email}
                                          </p>
                                        )}
                                        <p className="flex items-start gap-2">
                                          <MapPin
                                            size={14}
                                            className="mt-0.5 shrink-0 text-red-600"
                                          />
                                          <span className="break-words">
                                            {o.customer?.address}
                                          </span>
                                        </p>
                                      </div>
                                    </div>

                                    <div className="rounded-xl border border-black/10 bg-white p-4 text-sm">
                                      <div className="flex justify-between text-black/70">
                                        <span>Subtotal</span>
                                        <span>
                                          {CURRENCY}{" "}
                                          {(o.subtotal || 0).toLocaleString()}
                                        </span>
                                      </div>
                                      <div className="mt-2 flex justify-between text-black/70">
                                        <span>Delivery</span>
                                        <span>
                                          {CURRENCY}{" "}
                                          {(o.deliveryFee || 0).toLocaleString()}
                                        </span>
                                      </div>
                                      <div className="mt-3 flex justify-between border-t border-black/10 pt-3 font-extrabold text-black">
                                        <span>Total</span>
                                        <span className="text-red-600">
                                          {CURRENCY}{" "}
                                          {(o.amount || 0).toLocaleString()}
                                        </span>
                                      </div>
                                      <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-black/50">
                                        Payment: {o.paymentMethod || "COD"}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer count */}
            {!loading && filtered.length > 0 && (
              <div className="border-t border-black/10 bg-[#F5F5F5] px-5 py-3 text-xs text-black/60">
                Showing{" "}
                <span className="font-bold text-black">{filtered.length}</span>{" "}
                of <span className="font-bold text-black">{orders.length}</span>{" "}
                orders
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}