"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Lock, ShieldCheck } from "lucide-react";

interface AdminLoginFormProps {
  googleEnabled: boolean;
  devEnabled: boolean;
  callbackUrl: string;
}

export function AdminLoginForm({
  googleEnabled,
  devEnabled,
  callbackUrl,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCredentialsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn("dev-credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);
    if (res?.error) {
      setError("Invalid admin email or password. Check your .env.local configuration.");
    } else {
      router.push(callbackUrl || "/admin");
      router.refresh();
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-6">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
          Admin Dashboard Login
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Authorized Zuvy &amp; Dell Aspire Scholar administrators only.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {googleEnabled && (
        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl: callbackUrl || "/admin" })}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 transition-colors"
        >
          <Lock className="h-4 w-4 text-slate-600" />
          Sign in with Google (Admin Allowlist)
        </button>
      )}

      {googleEnabled && devEnabled && (
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-x-0 border-t border-slate-200" />
          <span className="relative bg-white px-3 text-[11px] font-medium uppercase text-slate-400">
            or local dev login
          </span>
        </div>
      )}

      {devEnabled && (
        <form onSubmit={handleCredentialsSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@zuvy.org"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            <KeyRound className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign in to Admin Dashboard"}
          </button>

          <p className="text-[11px] text-center text-slate-400">
            Local dev login is controlled by <code className="text-slate-600">ENABLE_DEV_ADMIN_LOGIN</code> in{" "}
            <code className="text-slate-600">.env.local</code>.
          </p>
        </form>
      )}

      {!googleEnabled && !devEnabled && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          No authentication provider is configured. Set{" "}
          <code>AUTH_GOOGLE_ID</code> / <code>AUTH_GOOGLE_SECRET</code> (production) or{" "}
          <code>ENABLE_DEV_ADMIN_LOGIN=true</code> (local development) in your environment variables.
        </div>
      )}
    </div>
  );
}
