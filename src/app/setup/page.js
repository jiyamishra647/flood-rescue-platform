"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SetupPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [isSetupCompleted, setIsSetupCompleted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Check if setup is already completed on load
  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch("/api/auth/setup-status");
        if (res.ok) {
          const data = await res.json();
          if (data.setupCompleted) {
            setIsSetupCompleted(true);
          }
        }
      } catch {
        // network issue
      } finally {
        setCheckingStatus(false);
      }
    }
    checkStatus();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!username.trim() || username.trim().length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }

    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please verify.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          confirmPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setLoading(false);
        setError(data.error || "Failed to create administrator account.");
        return;
      }

      setSuccess(true);

      // Redirect to login with confirmation
      setTimeout(() => {
        router.push("/login?setup=success");
      }, 1200);
    } catch {
      setLoading(false);
      setError("Network error. Please try again.");
    }
  }

  if (checkingStatus) {
    return (
      <div className="min-h-screen bg-[#0E1014] text-[#F7F5F0] flex items-center justify-center">
        <div className="flex items-center gap-3 font-mono text-xs text-[#A09B90]">
          <span className="h-2 w-2 rounded-full bg-[#FF6B4A] animate-ping" />
          <span>Verifying platform setup status...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E1014] text-[#F7F5F0] flex flex-col justify-center items-center px-4 py-12 selection:bg-[#FF6B4A]/30 selection:text-white">
      <div className="w-full max-w-lg">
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

          <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#F7F5F0]">
            Initial Admin Setup
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#9B978F] max-w-md mx-auto">
            Create your primary administrator account to secure the dispatch platform. This setup flow is permanently disabled once completed.
          </p>
        </div>

        {/* If setup is already completed, display locked view */}
        {isSetupCompleted ? (
          <div className="rounded-2xl border border-[#252A36] bg-[#141820] p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2 className="mt-4 text-lg font-bold text-[#F7F5F0]">
              Admin Account Already Configured
            </h2>
            <p className="mt-2 text-xs text-[#A09B90] leading-relaxed">
              The primary administrator account for this platform has already been established. Public setup is permanently locked to prevent unauthorized modifications.
            </p>

            <div className="mt-6">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl bg-[#FF6B4A] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF6B4A]/25 hover:bg-[#F05A36] transition-all"
              >
                Go to Operator Login →
              </Link>
            </div>
          </div>
        ) : (
          /* Setup Form */
          <div className="rounded-2xl border border-[#252A36] bg-[#141820] p-7 sm:p-9 shadow-2xl">
            {/* Success state banner */}
            {success ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-5 text-center">
                <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold text-sm">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Admin Account Created!</span>
                </div>
                <p className="mt-2 text-xs text-[#D8D4CC]">
                  Password securely hashed and saved. Redirecting you to login...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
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

                {/* Username Input */}
                <div>
                  <label
                    htmlFor="username"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#C8C4BC] mb-2"
                  >
                    Administrator Username <span className="text-[#FF6B4A]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="username"
                      name="username"
                      type="text"
                      required
                      autoFocus
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. admin or commander"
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
                  <p className="mt-1 text-[11px] text-[#78746B]">
                    Minimum 3 characters (letters, numbers, underscore).
                  </p>
                </div>

                {/* Password Input */}
                <div>
                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#C8C4BC] mb-2"
                  >
                    Password <span className="text-[#FF6B4A]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter a secure password (min 8 chars)"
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

                {/* Confirm Password Input */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#C8C4BC] mb-2"
                  >
                    Confirm Password <span className="text-[#FF6B4A]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="h-12 w-full rounded-xl border border-[#2B313F] bg-[#101319] pl-11 pr-4 text-sm text-[#F7F5F0] placeholder-[#68645C] transition-all focus:border-[#FF6B4A] focus:outline-none focus:ring-2 focus:ring-[#FF6B4A]/30"
                    />
                    <span className="absolute left-3.5 top-3.5 text-[#736E65]">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  </div>
                </div>

                {/* Security Cryptographic Guarantee Pill */}
                <div className="rounded-xl border border-[#232935] bg-[#101319] p-3 text-xs text-[#8A857A]">
                  <div className="flex items-center gap-2 text-[#C8C4BC] font-semibold mb-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>Cryptographic Security</span>
                  </div>
                  <div>
                    Passwords are salted with a 128-bit random token and hashed with PBKDF2 (SHA-512, 100,000 rounds). Plaintext passwords are never stored.
                  </div>
                </div>

                {/* Submit Action */}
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
                      <span>Creating Admin Account...</span>
                    </>
                  ) : (
                    <span>Complete Setup & Secure Platform</span>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Back Link */}
        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E8A80] hover:text-[#FF6B4A] transition-colors"
          >
            <span>←</span>
            <span>Return to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
