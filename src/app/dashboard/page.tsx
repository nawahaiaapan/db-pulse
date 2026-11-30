/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, AlertTriangle, ArrowUpRight, Database, Gauge, Plus, Server } from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";

type Connection = {
  id: string;
  name: string;
  status: string;
  lastCheckedAt: string | null;
  latestMetric?: { activeConnections: number; cacheHitRatio: number; databaseSizeBytes: string } | null;
};

export default function OverviewPage() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [openAlerts, setOpenAlerts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshError, setRefreshError] = useState("");

  const loadOverview = useCallback(async () => {
    try {
      const response = await fetch("/api/monitoring/overview");
      const body = await response.json();
      if (!response.ok || !body.success) {
        throw new Error(body.error?.message ?? "Could not load database status.");
      }
      setConnections(body.data.connections);
      setOpenAlerts(body.data.openAlerts);
      setRefreshError("");
    } catch (error) {
      console.error("Could not refresh monitoring overview", error);
      setRefreshError("Latest workspace status could not be refreshed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
    const interval = window.setInterval(() => void loadOverview(), 10_000);
    return () => window.clearInterval(interval);
  }, [loadOverview]);

  const healthy = connections.filter((item) => item.status === "HEALTHY").length;
  const availability = connections.length ? Math.round((healthy / connections.length) * 100) : 0;

  return (
    <div>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#82934b]">MONITORING / OVERVIEW</p>
          <h1 className="mt-2 text-[30px] font-semibold tracking-[-0.06em] text-[#1c2b21] sm:text-[34px]">A clear view of your databases.</h1>
          <p className="mt-1.5 text-[13px] text-[#758279]">Here&apos;s what&apos;s happening across your PostgreSQL workspace.</p>
          {refreshError && <p role="status" className="mt-2 text-[11px] text-[#a84e48]">{refreshError}</p>}
        </div>
        <Link href="/dashboard/databases" className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-[#285c43] px-4 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#347452] sm:self-auto">
          <Plus className="size-4" /> Add database
        </Link>
      </div>

      <section className="relative mb-5 overflow-hidden rounded-xl bg-[#285c43] px-5 py-5 text-white sm:px-6">
        <div className="absolute -right-6 -top-20 size-60 rounded-full border border-white/[0.08]" />
        <div className="absolute -right-1 -top-14 size-44 rounded-full border border-white/[0.08]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/[0.12]"><Server className="size-[18px]" /></div>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[#c5d6c6]">WORKSPACE STATUS</p>
              <h2 className="mt-1 text-[19px] font-semibold tracking-[-0.035em]">{loading ? "Checking your systems..." : connections.length === 0 ? "Your monitoring starts here." : healthy === connections.length ? "Everything looks healthy." : "A database needs attention."}</h2>
              <p className="mt-1 text-[12px] text-[#d3e1d3]">{loading ? "Fetching the latest connection details." : `${healthy} of ${connections.length} ${connections.length === 1 ? "database is" : "databases are"} responding normally.`}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-lg border border-white/[0.13] bg-white/[0.08] px-4 py-3 sm:min-w-[180px]">
            <div className="relative grid size-11 shrink-0 place-items-center rounded-full border-[3px] border-white/20 text-[12px] font-semibold">
              <span>{loading ? "—" : `${availability}%`}</span>
              {!loading && availability > 0 && <span className="absolute inset-[-3px] rounded-full border-[3px] border-transparent border-t-[#c3d97b] border-r-[#c3d97b] rotate-45" />}
            </div>
            <div><p className="text-[11px] text-[#ccdbce]">Healthy now</p><p className="mt-0.5 text-[13px] font-semibold">Connected databases</p></div>
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Connected databases" value={loading ? "—" : String(connections.length)} detail="Across this workspace" icon={Database} accent="forest" />
        <MetricCard label="Healthy" value={loading ? "—" : String(healthy)} detail="Responding to the latest check" icon={Activity} accent="sage" />
        <MetricCard label="Open alerts" value={loading ? "—" : String(openAlerts)} detail={openAlerts ? "Review items that need attention" : "No active alerts to review"} icon={AlertTriangle} accent="amber" />
        <MetricCard label="Collection interval" value="10 sec" detail="Metrics refresh automatically" icon={Gauge} accent="olive" />
      </div>

      <section className="mt-5 overflow-hidden rounded-xl border border-[#e4e9e3] bg-white shadow-[0_2px_8px_rgba(27,45,33,.025)]">
        <div className="flex flex-col gap-3 border-b border-[#edf1ec] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="flex items-center gap-2"><h2 className="text-[14px] font-semibold text-[#2a3a2f]">Your databases</h2><span className="rounded-full bg-[#f0f3ef] px-2 py-0.5 text-[10px] font-medium text-[#748178]">{loading ? "…" : connections.length}</span></div>
            <p className="mt-1 text-[11px] text-[#89958b]">Connection status and most recent check</p>
          </div>
          <Link href="/dashboard/databases" className="inline-flex items-center gap-1 self-start text-[11px] font-semibold text-[#477458] hover:text-[#285c43]">
            Manage databases <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="px-6 py-10 text-center text-[12px] text-[#849087]">Loading database status…</div>
        ) : connections.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <div className="mx-auto grid size-11 place-items-center rounded-xl bg-[#edf3ec] text-[#5b8064]"><Database className="size-5" /></div>
            <p className="mt-3 text-[13px] font-semibold text-[#34473a]">No databases connected yet</p>
            <p className="mt-1 text-[11px] text-[#829087]">Add a PostgreSQL connection to start seeing real metrics here.</p>
            <Link href="/dashboard/databases" className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#285c43] px-3.5 text-[11px] font-semibold text-white hover:bg-[#347452]"><Plus className="size-3.5" /> Connect a database</Link>
          </div>
        ) : (
          <div className="divide-y divide-[#edf1ec]">
            {connections.map((connection) => (
              <Link key={connection.id} href={`/dashboard/databases/${connection.id}`} className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-[#fafbf9] sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <div className={`grid size-9 shrink-0 place-items-center rounded-lg ${connection.status === "HEALTHY" ? "bg-[#eaf2eb] text-[#4c7f58]" : "bg-[#f5f0e5] text-[#9a7941]"}`}><Database className="size-[17px]" /></div>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-[#34463a] group-hover:text-[#285c43]">{connection.name}</p>
                    <p className="mt-0.5 text-[10px] text-[#89958b]">{connection.lastCheckedAt ? `Checked ${new Date(connection.lastCheckedAt).toLocaleString()}` : "Waiting for first check"}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ${connection.status === "HEALTHY" ? "bg-[#edf4eb] text-[#4c7654]" : connection.status === "OFFLINE" ? "bg-[#fbebea] text-[#a84e48]" : "bg-[#f0f2ef] text-[#738077]"}`}>
                    <span className={`size-1.5 rounded-full ${connection.status === "HEALTHY" ? "bg-[#6b9b70]" : connection.status === "OFFLINE" ? "bg-[#c66e63]" : "bg-[#98a49a]"}`} />
                    {connection.status}
                  </span>
                  <ArrowUpRight className="hidden size-4 text-[#a1aca2] transition group-hover:text-[#477458] sm:block" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
