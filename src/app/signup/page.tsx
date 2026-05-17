"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, confirmPassword }),
      });
      const data = await res.json();

      if (!data.success) {
        setError(data.error || "Failed to create account");
        setLoading(false);
        return;
      }

      setSuccess("Account created. You can sign in now.");
      setLoading(false);
      setTimeout(() => router.push("/login"), 400);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create account");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-bg-card border border-bg-border rounded-2xl p-6">
        <h1 className="font-display font-bold text-2xl text-slate-100 mb-2">Create account</h1>
        <p className="text-sm text-slate-500 mb-6">Create an account to save your personal watchlist.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-accent-cyan/50"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Password</label>
            <div className="relative">
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 pr-10 text-sm text-slate-200 focus:outline-none focus:border-accent-cyan/50"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-500 hover:text-slate-300 hover:bg-bg-card"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Confirm password</label>
            <div className="relative">
              <input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type={showConfirmPassword ? "text" : "password"}
                className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 pr-10 text-sm text-slate-200 focus:outline-none focus:border-accent-cyan/50"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-500 hover:text-slate-300 hover:bg-bg-card"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}
          {success && <p className="text-sm text-accent-green">{success}</p>}

          <button
            disabled={loading}
            type="submit"
            className="w-full bg-accent-cyan text-bg-base font-display font-bold px-4 py-2.5 rounded-xl hover:bg-cyan-300 transition-colors disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>

        <p className="text-xs text-slate-600 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-accent-cyan hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
