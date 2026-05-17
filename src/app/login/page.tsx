"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });

    if (!res?.ok) {
      setError("Invalid email or password");
      setLoading(false);
      return;
    }

    router.push(res.url || callbackUrl);
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-bg-card border border-bg-border rounded-2xl p-6">
        <h1 className="font-display font-bold text-2xl text-slate-100 mb-2">Sign in</h1>
        <p className="text-sm text-slate-500 mb-6">Sign in to access your personal watchlist.</p>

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

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            disabled={loading}
            type="submit"
            className="w-full bg-accent-cyan text-bg-base font-display font-bold px-4 py-2.5 rounded-xl hover:bg-cyan-300 transition-colors disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-xs text-slate-600 mt-6">
          Don’t have an account?{" "}
          <Link href="/signup" className="text-accent-cyan hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  );
}
