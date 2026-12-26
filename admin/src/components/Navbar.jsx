import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  PlusCircle,
  List,
  ShoppingCart,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/add", label: "Add Product", icon: PlusCircle },
  { to: "/list", label: "List", icon: List },
  { to: "/order", label: "Orders", icon: ShoppingCart },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    // TODO: yahan backend logout API call lagao (cookie clear karne ke liye)
    setOpen(false);
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
      isActive
        ? "bg-red-600 text-white shadow-md shadow-red-600/30"
        : "text-black/70 hover:bg-red-50 hover:text-red-600"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <NavLink to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-red-700 shadow-lg shadow-red-600/30">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-black">
              Agesta <span className="text-red-600">Admin</span>
            </p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-black/40">
              Shopping Mall
            </p>
          </div>
        </NavLink>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={linkClass}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleLogout}
            className="hidden h-10 items-center gap-2 rounded-lg border-2 border-red-600 bg-red-600 px-4 text-xs font-bold uppercase tracking-widest text-white shadow-lg shadow-red-600/30 transition-all duration-300 hover:bg-red-500 active:scale-[0.98] lg:flex"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>

          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 text-black/70 transition hover:border-red-600/50 hover:text-red-600 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-black/10 bg-white px-4 pb-4 pt-3 lg:hidden">
          <nav className="space-y-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setOpen(false)}
                className={linkClass}
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            onClick={handleLogout}
            className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border-2 border-red-600 bg-red-600 text-xs font-bold uppercase tracking-widest text-white transition-all duration-300 hover:bg-red-500 active:scale-[0.98]"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;