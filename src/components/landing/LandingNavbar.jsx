"use client";

import { useState } from "react";
import Link from "next/link";

export default function LandingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[#1E3A2E]/80 bg-[#0F1F17]/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo with Monsoon Rivermark */}
        <Link href="#top" className="group flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#3E5A3F] to-[#1E3A2E] text-[#C7CBB8] shadow-md shadow-[#0F1F17]/40 border border-[#6B7F67]/30 transition-transform group-hover:scale-105">
            <svg
              className="h-6 w-6 text-emerald-400"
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
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-[#F6F7F2] leading-none">
              ResQFlow
            </span>
            <span className="text-[10px] text-[#6B7F67] tracking-wider font-mono mt-1">
              Connecting Help. Coordinating Rescue.
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links (Simple, Human-Friendly) */}
        <div className="hidden md:flex items-center gap-8">
          <a
            href="#what-it-does"
            className="text-xs font-semibold tracking-wide uppercase text-[#C7CBB8]/80 hover:text-white transition-colors"
          >
            What It Does
          </a>
          <a
            href="#how-it-works"
            className="text-xs font-semibold tracking-wide uppercase text-[#C7CBB8]/80 hover:text-white transition-colors"
          >
            How It Works
          </a>
          <a
            href="#two-sides"
            className="text-xs font-semibold tracking-wide uppercase text-[#C7CBB8]/80 hover:text-white transition-colors"
          >
            Who It Helps
          </a>
          <a
            href="#map-preview"
            className="text-xs font-semibold tracking-wide uppercase text-[#C7CBB8]/80 hover:text-white transition-colors"
          >
            Demo Map
          </a>
          <a
            href="#about"
            className="text-xs font-semibold tracking-wide uppercase text-[#C7CBB8]/80 hover:text-white transition-colors"
          >
            About
          </a>
        </div>

        {/* Mobile menu toggle button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Navigation Menu"
          className="flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#3E5A3F]/40 bg-[#1E3A2E]/50 text-[#C7CBB8] hover:text-white"
        >
          {mobileMenuOpen ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#1E3A2E] bg-[#0A1610] px-4 pt-3 pb-6 space-y-3">
          <div className="flex flex-col space-y-2 pt-2">
            <a
              href="#what-it-does"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#C7CBB8] hover:bg-[#1E3A2E] hover:text-white"
            >
              What It Does
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#C7CBB8] hover:bg-[#1E3A2E] hover:text-white"
            >
              How It Works
            </a>
            <a
              href="#two-sides"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#C7CBB8] hover:bg-[#1E3A2E] hover:text-white"
            >
              Who It Helps
            </a>
            <a
              href="#map-preview"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#C7CBB8] hover:bg-[#1E3A2E] hover:text-white"
            >
              Demo Map
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#C7CBB8] hover:bg-[#1E3A2E] hover:text-white"
            >
              About ResQFlow
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
