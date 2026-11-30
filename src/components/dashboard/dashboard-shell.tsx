"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Activity,
  Bell,
  Bot,
  ChevronLeft,
  Database,
  FileText,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  TerminalSquare,
  X,
} from "lucide-react";
import { useState } from "react";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, group: "Workspace" },
  { label: "Databases", href: "/dashboard/databases", icon: Database, group: "Workspace" },
  { label: "Performance", href: "/dashboard/performance", icon: Gauge, group: "Insights" },
  { label: "Query analyzer", href: "/dashboard/query-analyzer", icon: TerminalSquare, group: "Insights" },
  { label: "AI assistant", href: "/dashboard/ai-assistant", icon: Bot, group: "Insights" },
  { label: "Alerts & logs", href: "/dashboard/alerts", icon: Bell, group: "Operations" },
  { label: "Reports", href: "/dashboard/reports", icon: FileText, group: "Operations" },
  { label: "Settings", href: "/dashboard/settings", icon: Settings, group: "Account" },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentPage = navigation.find(
    (item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href)),
  );

  return (
    <div className="min-h-screen text-[#17231c]">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-[#e3e9e2] bg-[#fbfcfa] transition-all duration-200 lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "lg:w-[76px]" : "lg:w-[248px]"}`}>
        <div className="flex h-[76px] items-center justify-between border-b border-[#e9eee8] px-5">
          <Link href="/dashboard" className="flex items-center gap-3" aria-label="DBPulse home">
            <div className="grid size-9 place-items-center rounded-xl bg-[#285c43] text-white shadow-sm shadow-[#285c43]/15">
              <Activity className="size-[18px]" strokeWidth={2.2} />
            </div>
            {!collapsed && <span className="text-[17px] font-semibold tracking-[-0.04em]">dbpulse<span className="text-[#82934b]">.</span></span>}
          </Link>
          <button className="grid size-8 place-items-center rounded-lg text-[#77867b] hover:bg-[#edf2ec] lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X className="size-4" /></button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {["Workspace", "Insights", "Operations", "Account"].map((group) => (
            <div key={group}>
              {!collapsed && <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#98a49a]">{group}</p>}
              <div className="space-y-1">
                {navigation.filter((item) => item.group === group).map((item) => {
                  const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`group flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${active ? "bg-[#eaf2eb] text-[#285c43]" : "text-[#65746a] hover:bg-[#f0f3ef] hover:text-[#26372d]"} ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
                    >
                      <Icon className={`size-[17px] shrink-0 ${active ? "text-[#367650]" : "text-[#8b988d]"}`} strokeWidth={1.8} />
                      {!collapsed && <span>{item.label}</span>}
                      {!collapsed && active && <span className="ml-auto size-1.5 rounded-full bg-[#63916c]" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {!collapsed && (
          <div className="mx-3 mb-3 rounded-xl border border-[#e2e9df] bg-[#f5f8f3] p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#3d6449]">
              <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#80a77b] opacity-40" /><span className="relative inline-flex size-2 rounded-full bg-[#5c8b62]" /></span>
              SECURE WORKSPACE
            </div>
            <p className="mt-1.5 text-[11px] leading-4 text-[#7b887d]">Connection credentials stay encrypted.</p>
          </div>
        )}

        <div className="border-t border-[#e9eee8] p-3">
          <button onClick={() => signOut({ callbackUrl: "/login" })} className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[13px] font-medium text-[#748178] transition hover:bg-[#f7eeeb] hover:text-[#a14d43] ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
            <LogOut className="size-[17px]" strokeWidth={1.8} />{!collapsed && "Sign out"}
          </button>
        </div>
      </aside>

      {mobileOpen && <button className="fixed inset-0 z-30 bg-[#17231c]/25 backdrop-blur-[2px] lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />}

      <div className={`transition-[padding] duration-200 ${collapsed ? "lg:pl-[76px]" : "lg:pl-[248px]"}`}>
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-[#e3e9e2]/90 bg-[#f7f8f5]/90 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button className="grid size-9 place-items-center rounded-lg border border-[#dfe7df] bg-white text-[#526258] lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu className="size-[17px]" /></button>
            <button className="hidden size-8 place-items-center rounded-lg text-[#8b988d] hover:bg-[#eaf0e9] hover:text-[#3e5044] lg:grid" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}><ChevronLeft className={`size-4 transition ${collapsed ? "rotate-180" : ""}`} /></button>
            <div className="hidden h-7 w-px bg-[#dfe7df] sm:block" />
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.13em] text-[#98a49a]">DBPULSE / WORKSPACE</p>
              <p className="mt-0.5 text-[13px] font-semibold text-[#34463a]">{currentPage?.label ?? "Overview"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-[#e0e8df] bg-white px-3 py-1.5 sm:flex">
              <span className="size-1.5 rounded-full bg-[#6b9b70]" />
              <span className="text-[11px] font-medium text-[#607365]">Workspace</span>
            </div>
            <div className="grid size-8 place-items-center rounded-full bg-[#e6ede3] text-[11px] font-semibold text-[#406149]">DP</div>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-8 lg:px-9">{children}</main>
      </div>
    </div>
  );
}
