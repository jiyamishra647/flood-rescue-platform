"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const items = [
  {
    href: "/admin",
    label: "Overview",
    icon: (
      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  {
    href: "/admin/requests",
    label: "Requests",
    icon: (
      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
  },
  {
    href: "/admin/map",
    label: "Live Map",
    icon: (
      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
    ),
  },
  {
    href: "/admin/clusters",
    label: "Hotspots",
    icon: (
      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
  },
  {
    href: "/admin/assignments",
    label: "Dispatch",
    icon: (
      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
  },
  {
    href: "/admin/allocations",
    label: "Allocations",
    icon: (
      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
  },
  {
    href: "/admin/transactions",
    label: "History",
    icon: (
      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <nav
      aria-label="Operator Navigation"
      className="bg-[#0F1F17] text-[#C7CBB8] md:w-60 md:shrink-0 flex flex-col justify-between border-r border-[#1E3A2E] shadow-xl z-30 select-none"
    >
      <div>
        {/* Brand header */}
        <div className="px-5 py-4 border-b border-[#1E3A2E] flex items-center justify-between bg-[#0F1F17]">
          <Link href="/admin" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E3A2E] border border-[#3E5A3F]/50 text-[#C7CBB8] group-hover:border-[#C7CBB8]/60 transition-colors shadow-2xs">
              <svg className="h-4 w-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="12" r="7" />
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white leading-none">
                RESQFLOW
              </span>
              <span className="text-[9px] text-[#6B7F67] font-mono mt-0.5 tracking-tight">
                Connecting Help. Coordinating Rescue.
              </span>
            </div>
          </Link>
          <span className="flex h-2 w-2 relative" title="Operational Link Active">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
        </div>

        {/* Section title */}
        <div className="hidden md:block px-5 pt-4 pb-1 text-[10px] font-mono uppercase tracking-widest text-[#6B7F67]">
          Command Modules
        </div>

        {/* Navigation list */}
        <ul className="flex gap-1 overflow-x-auto p-2.5 md:block md:space-y-1 md:overflow-visible">
          {items.map(({ href, label, icon }) => {
            const active = href === "/admin" ? path === href : path.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-150 ${
                    active
                      ? "bg-[#3E5A3F] text-white shadow-xs font-semibold ring-1 ring-[#6B7F67]/50"
                      : "text-[#C7CBB8]/80 hover:bg-[#1E3A2E] hover:text-white"
                  }`}
                >
                  <span
                    className={`transition-colors duration-150 ${
                      active ? "text-white" : "text-[#6B7F67] group-hover:text-[#C7CBB8]"
                    }`}
                  >
                    {icon}
                  </span>
                  <span>{label}</span>
                  {active && (
                    <span className="ml-auto hidden md:inline-block h-1.5 w-1.5 rounded-full bg-[#C7CBB8] shadow-xs" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Footer Operator Info & Sign Out */}
      <div className="p-3 border-t border-[#1E3A2E] bg-[#0B1711]/60">
        <div className="hidden md:flex items-center justify-between mb-2 px-1 text-[11px] text-[#6B7F67]">
          <span className="font-mono">SECTOR 01</span>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> ONLINE
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="group flex w-full items-center justify-between rounded-lg border border-[#1E3A2E] bg-[#14261D] px-3 py-1.5 text-xs font-medium text-[#C7CBB8] hover:border-[#E05A3A]/40 hover:bg-[#2A1612] hover:text-[#FF8D75] transition-all duration-150"
        >
          <span className="flex items-center gap-2">
            <svg
              className="h-3.5 w-3.5 text-[#6B7F67] group-hover:text-[#FF8D75] transition-colors"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span>Sign out</span>
          </span>
          <span className="text-[10px] text-[#6B7F67] group-hover:text-[#FF8D75] font-mono">
            ESC
          </span>
        </button>
      </div>
    </nav>
  );
}
