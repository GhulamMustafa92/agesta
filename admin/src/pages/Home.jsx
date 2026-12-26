import React, { useState, useContext, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  Package,
  ShoppingCart,
  Users,
  Bell,
  Search,
  Menu,
  TrendingUp,
  TrendingDown,
  Plus,
  DollarSign,
  Star,
} from "lucide-react";
import { authDataContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

const statusStyles = {
  Delivered: "bg-black text-white",
  Confirmed: "bg-black/10 text-black",
  Pending: "bg-red-50 text-red-600 border border-red-200",
  Shipped: "bg-red-600 text-white",
  Cancelled: "bg-white text-black/60 border border-black/15",
};

const CURRENCY = "Rs";
const money = (n) => `${CURRENCY} ${Math.round(n || 0).toLocaleString()}`;

// Month-over-month comparison
const monthChange = (dates) => {
  const now = new Date();
  const curStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  let cur = 0;
  let prev = 0;
  dates.forEach(({ date, value }) => {
    const d = new Date(date);
    if (d >= curStart) cur += value;
    else if (d >= prevStart) prev += value;
  });
  if (prev === 0) return { change: cur > 0 ? "New" : "0%", up: true };
  const pct = ((cur - prev) / prev) * 100;
  return { change: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`, up: pct >= 0 };
};

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { serverUrl } = useContext(authDataContext);
  const navigate = useNavigate();

  // Real data fetch
  useEffect(() => {
    if (!serverUrl) return;
    const load = async () => {
      try {
        setLoading(true);
        const [o, p] = await Promise.all([
          axios.get(serverUrl + "/api/order/list"),
          axios.get(serverUrl + "/api/product/list"),
        ]);
        const od = Array.isArray(o.data) ? o.data : o.data.orders || [];
        const pd = Array.isArray(p.data) ? p.data : p.data.products || [];
        setOrders(od);
        setProducts(pd);
      } catch (err) {
        toast.error(err.response?.data?.message || "Dashboard data load nahi ho saka");
        console.log("Dashboard Error:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [serverUrl]);

  const handleLogOut = async () => {
    try {
      await axios.get(serverUrl + "/api/auth/logout", {
        withCredentials: true,
      });
      toast("Logout Successfully");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Logout failed. Try Again.");
      console.log("Logout Error:", err);
    }
  };

  const data = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "Cancelled");

    // Customers: unique phone number
    const firstSeen = new Map();
    [...orders]
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .forEach((o) => {
        const key = o.customer?.phone;
        if (key && !firstSeen.has(key)) firstSeen.set(key, o.createdAt);
      });

    const revenue = valid.reduce((s, o) => s + (o.amount || 0), 0);

    const stats = [
      {
        label: "Total Revenue",
        value: money(revenue),
        icon: DollarSign,
        ...monthChange(valid.map((o) => ({ date: o.createdAt, value: o.amount || 0 }))),
      },
      {
        label: "Total Orders",
        value: orders.length.toLocaleString(),
        icon: ShoppingCart,
        ...monthChange(orders.map((o) => ({ date: o.createdAt, value: 1 }))),
      },
      {
        label: "Customers",
        value: firstSeen.size.toLocaleString(),
        icon: Users,
        ...monthChange([...firstSeen.values()].map((d) => ({ date: d, value: 1 }))),
      },
      {
        label: "Products",
        value: products.length.toLocaleString(),
        icon: Package,
        ...monthChange(products.map((p) => ({ date: p.date, value: 1 }))),
      },
    ];

    // Weekly sales (last 7 days)
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      return d;
    });
    const dayTotals = days.map((d) => {
      const total = valid
        .filter((o) => new Date(o.createdAt).toDateString() === d.toDateString())
        .reduce((s, o) => s + (o.amount || 0), 0);
      return {
        day: d.toLocaleDateString("en-US", { weekday: "short" }),
        total,
      };
    });
    const maxDay = Math.max(...dayTotals.map((d) => d.total), 0);
    const weekly = dayTotals.map((d) => ({
      ...d,
      value: maxDay ? Math.max(4, Math.round((d.total / maxDay) * 100)) : 0,
    }));
    const weekTotal = dayTotals.reduce((s, d) => s + d.total, 0);

    // Top products (qty sold)
    const sold = new Map();
    valid.forEach((o) =>
      (o.items || []).forEach((i) => {
        sold.set(i.name, (sold.get(i.name) || 0) + (i.qty || 0));
      }),
    );
    const ranked = [...sold.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const topMax = ranked[0]?.[1] || 1;
    const topProducts = ranked.map(([name, qty]) => ({
      name,
      sold: qty,
      percent: Math.round((qty / topMax) * 100),
    }));

    // Recent orders
    const recent = [...orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    // Latest products
    const latest = [...products]
      .sort((a, b) => (b.date || 0) - (a.date || 0))
      .slice(0, 3);

    return { stats, weekly, weekTotal, topProducts, recent, latest };
  }, [orders, products]);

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
            <Sidebar onClose={() => setMenuOpen(false)} onLogout={handleLogOut} />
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
              {orders.some((o) => o.status === "Pending") && (
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-600" />
              )}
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

        <main className="space-y-6 p-4 sm:p-6">
          {/* Heading */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Dashboard <span className="text-red-600">Overview</span>
              </h1>
              <div className="mt-2 h-1 w-12 rounded-full bg-red-600" />
              <p className="mt-2 text-sm text-black/60">
                Welcome back! Aaj ka store summary yahan hai.
              </p>
            </div>
            <button
              onClick={() => navigate("/add")}
              className="flex h-11 items-center gap-2 rounded-lg border-2 border-red-600 bg-red-600 px-5 text-xs font-bold uppercase tracking-widest text-white shadow-lg shadow-red-600/30 transition-all duration-300 hover:bg-red-500 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data.stats.map(({ label, value, change, up, icon: Icon }) => (
              <div
                key={label}
                className="cursor-pointer rounded-2xl border border-black/10 border-t-4 border-t-red-600 bg-white p-5 shadow-sm transition hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-black/50">
                      {label}
                    </p>
                    <p className="mt-2 truncate text-2xl font-bold">
                      {loading ? "-" : value}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold">
                  {up ? (
                    <TrendingUp className="h-4 w-4 text-red-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-black/50" />
                  )}
                  <span className={up ? "text-red-600" : "text-black/60"}>
                    {loading ? "-" : change}
                  </span>
                  <span className="font-normal text-black/40">vs last month</span>
                </div>
              </div>
            ))}
          </div>

          {/* Chart + Top products */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm xl:col-span-2">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold">Weekly Sales</h2>
                  <p className="text-xs text-black/50">
                    Last 7 days · {money(data.weekTotal)}
                  </p>
                </div>
                <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                  This Week
                </span>
              </div>
              <div className="flex h-56 items-end justify-between gap-2 sm:gap-4">
                {data.weekly.map(({ day, value, total }, i) => (
                  <div
                    key={`${day}-${i}`}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <div
                      className="w-full origin-bottom cursor-pointer rounded-t-lg bg-gradient-to-t from-red-700 to-red-500 transition hover:scale-102"
                      style={{ height: `${value}%` }}
                      title={money(total)}
                    />
                    <span className="text-[11px] font-semibold text-black/50">
                      {day}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold">Top Products</h2>
              <p className="mb-5 text-xs text-black/50">Best selling (by quantity)</p>
              {data.topProducts.length === 0 ? (
                <p className="py-8 text-center text-sm text-black/50">
                  {loading ? "Loading..." : "Abhi koi sale nahi hui."}
                </p>
              ) : (
                <div className="space-y-4">
                  {data.topProducts.map(({ name, sold, percent }) => (
                    <div key={name}>
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                        <span className="truncate font-semibold">{name}</span>
                        <span className="shrink-0 text-xs text-black/50">
                          {sold} sold
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5F5F5]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-red-500 to-red-700"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Orders + Latest products */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm xl:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold">Recent Orders</h2>
                  <p className="text-xs text-black/50">Latest 5 orders</p>
                </div>
                <button
                  onClick={() => navigate("/order")}
                  className="text-xs font-bold uppercase tracking-widest text-red-600 hover:text-black"
                >
                  View All
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-black/10 text-[11px] uppercase tracking-widest text-black/50">
                      <th className="pb-3 font-bold">Order</th>
                      <th className="pb-3 font-bold">Customer</th>
                      <th className="pb-3 font-bold">Total</th>
                      <th className="pb-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent.map((o) => (
                      <tr
                        key={o._id}
                        className="border-b border-black/5 transition last:border-0 hover:bg-red-50/50"
                      >
                        <td className="py-3.5 font-mono text-xs font-semibold text-red-600">
                          #{o._id.slice(-8).toUpperCase()}
                        </td>
                        <td className="py-3.5 font-medium">{o.customer?.name}</td>
                        <td className="py-3.5 font-semibold">{money(o.amount)}</td>
                        <td className="py-3.5">
                          <span
                            className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                              statusStyles[o.status] || statusStyles.Pending
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {data.recent.length === 0 && (
                  <p className="py-8 text-center text-sm text-black/50">
                    {loading ? "Loading..." : "Abhi tak koi order nahi aaya."}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Package className="h-5 w-5 text-red-600" />
                <h2 className="text-base font-bold">Latest Products</h2>
              </div>
              <div className="space-y-3">
                {data.latest.length === 0 && (
                  <p className="py-6 text-center text-sm text-black/50">
                    {loading ? "Loading..." : "Koi product nahi hai."}
                  </p>
                )}
                {data.latest.map((p) => (
                  <div
                    key={p._id}
                    className="flex items-center gap-3 rounded-lg border border-red-200 border-l-4 border-l-red-600 bg-red-50 px-3 py-2.5"
                  >
                    <img
                      src={p.image1}
                      alt={p.name}
                      className="h-10 w-10 shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{p.name}</p>
                      <p className="text-xs text-black/50">{money(p.price)}</p>
                    </div>
                    {p.bestSeller && (
                      <Star className="h-4 w-4 shrink-0 text-red-600" />
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate("/list")}
                className="mt-5 h-11 w-full rounded-lg border-2 border-red-600 text-xs font-bold uppercase tracking-widest text-red-600 transition-all duration-300 hover:bg-red-600 hover:text-white"
              >
                View All Products
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}