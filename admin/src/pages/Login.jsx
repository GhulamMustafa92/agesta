import React, { useState } from "react";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  LogIn,
} from "lucide-react";
import { Toaster, toast } from "sonner";

import { useDataContext } from "../context/AuthContext.jsx";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fixed useDataContext hook call
  const { serverUrl } = useDataContext();
  const navigate = useNavigate(); // Optional: login ke baad redirect ke liye

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Email and Password must be required!");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        serverUrl + "/api/auth/adminlogin",
        { email, password },
        { withCredentials: true },
      );
      navigate("/admin")
      toast("Login Successfully");
      console.log("Login Success:", response.data);

      // Yahan aap success ke baad navigate ya token save kar sakte hain
      // navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Dobara try karein.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.10),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(220,38,38,0.06),transparent_55%)] px-4 py-10 text-black antialiased">
      <Toaster
        position="top-right"
        closeButton
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              "group relative flex w-full items-center gap-3 rounded-xl border border-white/20 bg-gradient-to-r from-red-500 via-red-600 to-red-800 px-4 py-3.5 text-white shadow-[0_10px_30px_-8px_rgba(220,38,38,0.7)] ring-1 ring-black/10 sm:w-[356px]",
            title: "text-sm font-semibold tracking-wide text-white",
            description: "text-xs text-white/80",
            icon: "text-white",
            actionButton:
              "rounded-md bg-white px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-black hover:text-white",
            cancelButton:
              "rounded-md bg-white/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/30",
            closeButton:
              "absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full  bg-red-600 text-white transition hover:bg-white hover:text-red-600",
          },
        }}
      />{" "}
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-red-700 shadow-[0_10px_30px_-8px_rgba(220,38,38,0.6)] ring-1 ring-red-600/20">
            <ShieldCheck className="h-8 w-8 text-white" />
          </div>
          <div className="mb-3 flex items-center gap-2 rounded-full border border-black/10 bg-[#F5F5F5] px-3.5 py-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-600 opacity-60" />
              <span className="relative h-2 w-2 rounded-full bg-red-600" />
            </span>
            <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-black/70">
              AI based E-commerce Platform
            </span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-black">
            Admin <span className="text-red-600">Login</span>
          </h1>
          <div className="mt-3 h-1 w-14 rounded-full bg-red-600" />
        </div>

        {/* Card */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-black/10 border-t-4 border-t-red-600 bg-white p-6 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.2)] sm:p-8"
        >
          {error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 border-l-4 border-l-red-600 bg-red-50 px-3.5 py-3 text-xs font-medium text-red-700">
              <AlertTriangle className="mt-px h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-black"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                autoComplete="email"
                className="h-12 w-full rounded-lg border border-black/10 bg-[#F5F5F5] pl-10 pr-3 text-sm text-black placeholder:text-black/40 outline-none transition hover:border-red-600/50 focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-600/15"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-black"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="h-12 w-full rounded-lg border border-black/10 bg-[#F5F5F5] pl-10 pr-11 text-sm text-black placeholder:text-black/40 outline-none transition hover:border-red-600/50 focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-600/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-black/50 transition hover:bg-black/5 hover:text-red-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border-2 border-red-600 bg-red-600 text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-red-600/30 transition-all duration-300 hover:bg-red-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:border-red-600 disabled:hover:bg-red-600 disabled:hover:text-white"
          >
            <LogIn className="h-4 w-4" />{" "}
            {loading ? "Loging..." : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-widest text-black/40">
          Agesta Shopping Mall
        </p>
      </div>
    </div>
  );
}
