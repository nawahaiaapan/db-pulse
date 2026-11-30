/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Database, RefreshCw } from "lucide-react";

export default function PerformancePage() {
  const [connections, setConnections] = useState<Array<{ id: string; name: string }>>([]);
  const [connectionId, setConnectionId] = useState("");
  const [metrics, setMetrics] = useState<Array<Record<string, unknown>>>([]);
  const [collecting, setCollecting] = useState(false);
  const [error, setError] = useState("");
  const loadConnections = useCallback(async () => {
    const r = await fetch("/api/connections"); const b = await r.json();
    if (b.success) {
      setConnections(b.data);
      setConnectionId((current) => current || b.data[0]?.id || "");
    }
  }, []);
  const loadMetrics = useCallback(async (id: string) => {
    if (!id) return;
    try {
      const r = await fetch(`/api/monitoring/${id}/history?limit=100`);
      const b = await r.json();
      if (!r.ok || !b.success) throw new Error(b.error?.message ?? "Could not load metrics.");
      setMetrics(b.data.map((item: Record<string, unknown>) => ({ ...item, time: new Date(String(item.collectedAt)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) })));
      setError("");
    } catch (reason) {
      console.error("Could not refresh performance metrics", reason);
      setError("Performance metrics could not be refreshed.");
    }
  }, []);
  useEffect(() => { void loadConnections(); }, [loadConnections]);
  useEffect(() => {
    if (!connectionId) return;
    void loadMetrics(connectionId);
    const interval = window.setInterval(() => void loadMetrics(connectionId), 10_000);
    return () => window.clearInterval(interval);
  }, [connectionId, loadMetrics]);
  async function collect() {
    if (!connectionId) return;
    setCollecting(true);
    setError("");
    try {
      const response = await fetch(`/api/monitoring/${connectionId}/collect`, { method: "POST" });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.error?.message ?? "Metric collection failed.");
      await loadMetrics(connectionId);
    } catch (reason) {
      console.error("Could not collect database metrics", reason);
      setError(reason instanceof Error ? reason.message : "Metric collection failed.");
    } finally {
      setCollecting(false);
    }
  }
  return (
    <div>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#82934b]">OBSERVABILITY</p><h1 className="mt-2 text-[32px] font-semibold tracking-[-0.06em] text-[#1c2b21]">Performance</h1><p className="mt-1 text-[12px] text-[#78867c]">Review how your PostgreSQL databases change over time.</p></div><div className="flex flex-wrap gap-2"><select value={connectionId} onChange={(e)=>setConnectionId(e.target.value)} className="h-10 rounded-lg border border-[#dfe7df] bg-white px-3 text-[12px]"><option value="">Select database</option>{connections.map((c)=><option key={c.id} value={c.id}>{c.name}</option>)}</select><button onClick={collect} disabled={!connectionId||collecting} className="flex h-10 items-center gap-2 rounded-lg border border-[#dfe7df] bg-white px-3 text-[12px] font-medium text-[#45584b] transition hover:bg-[#f8faf7] disabled:opacity-50"><RefreshCw className={`size-3.5 ${collecting?"animate-spin":""}`} />Collect now</button></div></div>
      {error && <p role="status" className="mb-4 rounded-lg border border-[#f2d5d2] bg-[#fbebea] px-4 py-3 text-[12px] text-[#a84e48]">{error}</p>}
      {metrics.length===0 ? <div className="rounded-xl border border-[#e3e9e2] bg-white py-16 text-center shadow-[0_2px_8px_rgba(27,45,33,.025)]"><Database className="mx-auto size-8 text-[#95a196]" /><p className="mt-3 font-medium text-[#34473a]">No collected metrics</p><p className="mt-1 text-sm text-[#77867b]">Run a collection to generate real PostgreSQL history.</p></div> : <div className="grid gap-4 lg:grid-cols-2">
        {[["Active connections","activeConnections","#347452"],["Cache hit ratio","cacheHitRatio","#9caf4a"],["Transactions/sec","transactionsPerSecond","#4c8b62"],["Database size","databaseSizeBytes","#d49b4f"]].map(([label,key,color])=><section key={key} className="rounded-xl border border-[#e3e9e2] bg-white p-5 shadow-[0_2px_8px_rgba(27,45,33,.025)]"><h2 className="mb-5 text-[13px] font-semibold text-[#34473a]">{label}</h2><div className="h-64"><ResponsiveContainer width="100%" height="100%"><AreaChart data={metrics}><defs><linearGradient id={`gradient-${key}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={String(color)} stopOpacity={0.28}/><stop offset="95%" stopColor={String(color)} stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf1ec" vertical={false}/><XAxis dataKey="time" stroke="#8a978d" tick={{fontSize:11}}/><YAxis stroke="#8a978d" tick={{fontSize:11}}/><Tooltip contentStyle={{background:"#ffffff",color:"#34473a",border:"1px solid #e1e8e0",borderRadius:"10px",boxShadow:"0 8px 24px rgba(27,45,33,.08)"}}/><Area type="monotone" dataKey={key} stroke={String(color)} fill={`url(#gradient-${key})`} strokeWidth={2}/></AreaChart></ResponsiveContainer></div></section>)}
      </div>}
    </div>
  );
}
