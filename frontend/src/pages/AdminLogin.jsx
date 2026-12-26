import { useContext, useState } from "react";
import axios from "axios";
import { LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { authDataContext } from "../context/authContext";
import { redirectToAdmin } from "../utils/adminNavigation";

const adminUrl = import.meta.env.VITE_ADMIN_URL || "http://localhost:5174";

export default function AdminLogin() {
  const { serverUrl } = useContext(authDataContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await axios.post(
        `${serverUrl}/api/auth/adminlogin`,
        { email, password },
        { withCredentials: true },
      );
      redirectToAdmin(adminUrl);
    } catch (loginError) {
      setError(
        loginError.response?.data?.message ||
          loginError.message ||
          "Admin login failed. Please try again.",
      );
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f5f5] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/25">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            Agesta Shopping Mall
          </p>
          <h1 className="text-3xl font-bold text-black">Admin Login</h1>
          <p className="mt-2 text-sm text-black/60">
            Sign in to open the administration dashboard.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-black/10 border-t-4 border-t-red-600 bg-white p-6 shadow-xl sm:p-8"
        >
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-black"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@example.com"
                className="h-12 w-full rounded-lg border border-black/15 bg-[#f8f8f8] pl-10 pr-3 text-sm outline-none transition focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-600/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-black"
            >
              Password
            </label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="h-12 w-full rounded-lg border border-black/15 bg-[#f8f8f8] pl-10 pr-3 text-sm outline-none transition focus:border-red-600 focus:bg-white focus:ring-4 focus:ring-red-600/10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-red-600 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>
      </div>
    </main>
  );
}
