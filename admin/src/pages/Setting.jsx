import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Bell, Search, Menu, User, Mail, Save } from "lucide-react";
import { authDataContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

export default function Setting() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { serverUrl } = useContext(authDataContext);
  const navigate = useNavigate();

  // Admin Profile & Notification States
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [orderNotifications, setOrderNotifications] = useState(true);
  const [loading, setLoading] = useState(false);

  // Backend se admin profile fetch karna
  useEffect(() => {
    if (!serverUrl) return;
    const fetchAdminProfile = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`${serverUrl}/api/setting/get`, {
          withCredentials: true,
        });
        if (data) {
          setAdminName(data.adminName || "");
          setAdminEmail(data.adminEmail || "");
          setEmailAlerts(data.emailAlerts ?? true);
          setOrderNotifications(data.orderNotifications ?? true);
        }
      } catch (err) {
        console.log("Fetch Admin Profile Error:", err);
        toast.error(err.response?.data?.message || "Profile load nahi ho saki");
      } finally {
        setLoading(false);
      }
    };
    fetchAdminProfile();
  }, [serverUrl]);

  // Save/Update API call
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const { data } = await axios.put(
        `${serverUrl}/api/setting/update`,
        {
          adminName,
          adminEmail,
          emailAlerts,
          orderNotifications,
        },
        { withCredentials: true },
      );
      toast.success(
        data.message || "Profile & notifications updated successfully!",
      );
    } catch (err) {
      console.log("Update Error:", err);
      toast.error(err.response?.data?.message || "Update fail ho gaya.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogOut = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/logout`, {
        withCredentials: true,
      });
      toast("Logout Successfully");
      navigate("/login");
    } catch (err) {
      toast.error("Logout failed. Try Again.");
    }
  };

  const inputClass =
    "h-11 w-full rounded-lg border border-black/10 bg-[#F5F5F5] px-3 text-sm outline-none focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-600/15";

  const toggleClass = (on) =>
    `relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
      on ? "bg-red-600" : "bg-black/20"
    }`;

  const knobClass = (on) =>
    `inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
      on ? "translate-x-5" : "translate-x-0"
    }`;

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-black antialiased">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-black/10 lg:block">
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
        <header className="sticky top-0 z-25 flex h-16 items-center justify-between gap-3 border-b border-black/10 bg-white px-4 sm:px-6">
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
                placeholder="Search settings..."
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

        {/* Main Content */}
        <main className="max-w-4xl space-y-6 p-4 sm:p-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Admin <span className="text-red-600">Settings</span>
            </h1>
            <div className="mt-2 h-1 w-12 rounded-full bg-red-600" />
            <p className="mt-2 text-sm text-black/60">
              Apni profile details aur notification preferences yahan manage
              karein.
            </p>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-6">
            {/* Profile Info Card */}
            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3 border-b border-black/10 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold">Admin Profile</h2>
                  <p className="text-xs text-black/50">
                    Apna naam aur contact email update karein
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-black/70">
                    Admin Name
                  </label>
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Enter name"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-black/70">
                    Notification Email
                  </label>
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@gmail.com"
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Notification Preferences Card */}
            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3 border-b border-black/10 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold">
                    Notification Preferences
                  </h2>
                  <p className="text-xs text-black/50">
                    Email alerts aur order notifications control karein
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Email Alerts Toggle */}
                <div className="flex items-center justify-between rounded-xl border border-black/10 bg-[#F5F5F5] p-4">
                  <div>
                    <p className="text-sm font-bold text-black">Email Alerts</p>
                    <p className="text-xs text-black/50">
                      Important updates aur alerts email par receive karein
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEmailAlerts((prev) => !prev)}
                    className={toggleClass(emailAlerts)}
                  >
                    <span className={knobClass(emailAlerts)} />
                  </button>
                </div>

                {/* New Order Notifications Toggle */}
                <div className="flex items-center justify-between rounded-xl border border-black/10 bg-[#F5F5F5] p-4">
                  <div>
                    <p className="text-sm font-bold text-black">
                      New Order Notifications
                    </p>
                    <p className="text-xs text-black/50">
                      Jaise hi naya order aaye, dashboard par notification mile
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOrderNotifications((prev) => !prev)}
                    className={toggleClass(orderNotifications)}
                  >
                    <span className={knobClass(orderNotifications)} />
                  </button>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="flex h-11 items-center gap-2 rounded-lg bg-red-600 px-6 text-xs font-bold uppercase tracking-widest text-white shadow-lg shadow-red-600/30 transition hover:bg-red-500 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {loading ? "Saving..." : "Save Preferences"}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}