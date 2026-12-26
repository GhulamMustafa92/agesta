import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  PlusCircle,
  List,
  ShoppingCart,
  Settings,
  LogOut,
  X,
} from "lucide-react";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/add", label: "Add Product", icon: PlusCircle },
  { to: "/list", label: "List", icon: List },
  { to: "/order", label: "Orders", icon: ShoppingCart },
  { to: "/setting", label: "Settings", icon: Settings },
];

export default function Sidebar({ onClose, onLogout }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-red-600 text-white shadow-md shadow-red-600/30"
        : "text-black/70 hover:bg-red-50 hover:text-red-600"
    }`;

  return (
    <div className="flex h-full flex-col bg-white border-r mt-15 border-black/10">


      {/* Nav Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onClose} className={linkClass}>
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="border-t border-black/10 p-3">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-black/70 transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );
}