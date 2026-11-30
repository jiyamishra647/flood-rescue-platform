import Sidebar from "@/components/Sidebar";
import Link from "next/link";

export const metadata = { title: "Monsoon Intelligence — Operator Console" };

export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[#F6F7F2] text-[#0F1F17] font-sans antialiased selection:bg-[#3E5A3F]/20 selection:text-[#0F1F17]">
      {/* Primary Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Operational Navigation Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E5E8DD] bg-[#F6F7F2]/90 px-4 md:px-8 backdrop-blur-md">
          {/* Left: Operational Breadcrumb / Sector Tag */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-[#DCE1D3] bg-white/80 px-2.5 py-1 text-[11px] font-medium text-[#3D4337] shadow-2xs">
              <span className="flex h-2 w-2 relative">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
              </span>
              <span className="font-mono text-[10px] tracking-wider uppercase text-[#1E3A2E] font-semibold">
                Live Field Telemetry
              </span>
              <span className="text-[#C7CBB8]">|</span>
              <span className="text-[11px] text-[#3D4337]">Sector 01 · Northern Basin</span>
            </div>

            <span className="hidden lg:inline-flex items-center gap-1 rounded border border-[#3E5A3F]/20 bg-[#3E5A3F]/10 px-2 py-0.5 text-[10px] font-mono font-medium text-[#1E3A2E]">
              MONSOON INTEL v2.4
            </span>
          </div>

          {/* Right: Quick actions, Live Time & Operator Identity */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1D3] bg-white px-2.5 py-1 text-xs font-medium text-[#3D4337] hover:bg-[#EBECE3] hover:text-[#0F1F17] transition-colors"
              title="Open Citizen Distress Portal"
            >
              <svg className="h-3.5 w-3.5 text-[#3E5A3F]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              <span>Public Portal</span>
            </Link>

            <div className="flex items-center gap-2 rounded-lg border border-[#DCE1D3] bg-white px-2.5 py-1 text-xs text-[#0F1F17] shadow-2xs">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1E3A2E] text-[10px] font-bold text-white">
                OP
              </div>
              <div className="flex flex-col text-left leading-none">
                <span className="text-[11px] font-semibold text-[#0F1F17]">Chief Operator</span>
                <span className="text-[9px] font-mono text-[#6B7F67]">Authorized</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content with Subtle Topographic River Texture */}
        <main className="relative min-w-0 flex-1 p-4 sm:p-6 md:p-8">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, #0F1F17 1px, transparent 0)`,
              backgroundSize: "28px 28px",
            }}
            aria-hidden="true"
          />
          <div className="relative z-10 transition-opacity duration-300">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
