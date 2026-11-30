"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/admin";
  const justSetup = searchParams.get("setup") === "success";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [setupRequired, setSetupRequired] = useState(false);

  // Check if initial admin setup is required
  useEffect(() => {
    async function checkSetup() {
      try {
        const res = await fetch("/api/auth/setup-status");
        if (res.ok) {
          const data = await res.json();
          if (data.setupRequired) {
            setSetupRequired(true);
          }
        }
      } catch {
        // ignore
      }
    }
    checkSetup();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!username.trim()) {
      setError("Please enter your username or operator ID.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          rememberMe,
          from,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setLoading(false);
        setError(data.error || "Authentication failed. Please verify your credentials.");
        return;
      }

      // Successful login -> redirect to target admin route
      router.push(data.redirectUrl || "/admin");
      router.refresh();
    } catch {
      setLoading(false);
      setError("Network error. Please check your connection and try again.");
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* Brand Header */}
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF6B4A] to-[#E04D27] text-white shadow-lg shadow-[#FF6B4A]/20 transition-transform group-hover:scale-105">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="7" />
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
          </div>
          <div className="flex flex-col text-left">
            <span className="text-2xl font-bold tracking-tight text-[#F7F5F0] leading-none">
              ResQFlow
            </span>
            <span className="text-[10px] text-[#8E8A80] font-mono mt-1">
              Connecting Help. Coordinating Rescue.
            </span>
          </div>
        </Link>
        <h1 className="mt-4 text-xl sm:text-2xl font-bold text-[#F7F5F0]">
          Operator Dispatch Portal
        </h1>
        <p className="mt-2 text-xs text-[#9B978F]">
          Secure access for emergency coordinators and response operators
        </p>
      </div>

      {/* Card Container */}
      <div className="rounded-2xl border border-[#252A36] bg-[#141820] p-7 sm:p-9 shadow-2xl space-y-5">
        {/* Just Finished Setup Notification */}
        {justSetup && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-xs text-emerald-200 flex items-start gap-3">
            <svg className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <div>
              <strong className="block font-bold">Admin Account Created!</strong>
              <span>Please sign in with the username and password you just configured.</span>
            </div>
          </div>
        )}

        {/* Setup Required Banner (if no admin exists yet) */}
        {setupRequired && !justSetup && (
          <div className="rounded-xl border border-[#FF6B4A]/30 bg-[#FF6B4A]/10 p-4 text-xs text-[#F7F5F0]">
            <div className="flex items-center gap-2 font-bold text-[#FF6B4A] mb-1">
              <span>●</span>
              <span>Initial Setup Required</span>
            </div>
            <p className="text-[#C8C4BC]">
              No administrator account has been created yet.
            </p>
            <div className="mt-2">
              <Link
                href="/setup"
                className="font-bold text-[#FF6B4A] underline hover:text-[#FFA08A]"
              >
                Launch Initial Admin Setup Flow →
              </Link>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-xs text-red-200"
          >
            <svg
              className="h-4 w-4 shrink-0 text-red-400 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="flex-1">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email / Username */}
          <div>
            <label
              htmlFor="username"
              className="block text-xs font-semibold uppercase tracking-wider text-[#C8C4BC] mb-2"
            >
              Username or Operator ID
            </label>
            <div className="relative">
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="h-12 w-full rounded-xl border border-[#2B313F] bg-[#101319] pl-11 pr-4 text-sm text-[#F7F5F0] placeholder-[#68645C] transition-all focus:border-[#FF6B4A] focus:outline-none focus:ring-2 focus:ring-[#FF6B4A]/30"
              />
              <span className="absolute left-3.5 top-3.5 text-[#736E65]">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </span>
            </div>
          </div>

          {/* Password with Show/Hide toggle */}
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#C8C4BC] mb-2"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-12 w-full rounded-xl border border-[#2B313F] bg-[#101319] pl-11 pr-12 text-sm text-[#F7F5F0] placeholder-[#68645C] transition-all focus:border-[#FF6B4A] focus:outline-none focus:ring-2 focus:ring-[#FF6B4A]/30"
              />
              <span className="absolute left-3.5 top-3.5 text-[#736E65]">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth={2} />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-[#736E65] hover:text-[#D8D4CC] p-0.5 rounded transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2.5 text-xs text-[#B0ABA0] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#313746] bg-[#101319] text-[#FF6B4A] focus:ring-[#FF6B4A]/50 focus:ring-offset-0"
              />
              <span>Remember this session (30 days)</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF6B4A] to-[#E04D27] text-sm font-bold text-white shadow-lg shadow-[#FF6B4A]/25 transition-all hover:from-[#F05A36] hover:to-[#D5441E] hover:shadow-[#FF6B4A]/35 active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none mt-2"
          >
            {loading ? (
              <>
                <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In to Operator Console</span>
            )}
          </button>
        </form>

        {/* Security / Confidentiality Notice */}
        <div className="border-t border-[#202530] pt-4 text-center">
          <p className="text-[11px] text-[#78746B]">
            Protected system. All triage overrides and unit assignments are audited.
          </p>
        </div>
      </div>

      {/* Back to Home Link */}
      <div className="mt-6 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E8A80] hover:text-[#FF6B4A] transition-colors"
        >
          <span>←</span>
          <span>Return to ResQFlow Home</span>
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#0E1014] text-[#F7F5F0] flex flex-col justify-center items-center px-4 py-12 selection:bg-[#FF6B4A]/30 selection:text-white">
      <Suspense fallback={<div className="text-sm text-[#8C877D]">Loading portal...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
