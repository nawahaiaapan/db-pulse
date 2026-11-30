/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { Database, Plus, RefreshCw, Trash2 } from "lucide-react";

type Connection = { id: string; name: string; host: string; port: number; databaseName: string; status: string; lastCheckedAt: string | null };

export default function DatabasesPage() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  async function load() { const r = await fetch("/api/connections"); const b = await r.json(); if (b.success) setConnections(b.data); }
  useEffect(() => { void load(); }, []);
  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = Object.fromEntries(form.entries());
    body.port = Number(body.port);
    const r = await fetch("/api/connections", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const b = await r.json();
    if (!r.ok) setError(b.error?.message ?? "Could not add database."); else { setOpen(false); setError(""); await load(); }
  }
  async function remove(id: string) { await fetch(`/api/connections/${id}`, { method: "DELETE" }); await load(); }
  async function test(id: string) { await fetch(`/api/connections/${id}/test`, { method: "POST" }); await load(); }
  return (
    <div>
      <div className="mb-7 flex items-end justify-between"><div><p className="text-sm text-[#2e704e]">Infrastructure</p><h1 className="mt-1 text-3xl font-semibold">Database connections</h1></div><button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-xl bg-[#285c43] px-4 text-sm font-medium"><Plus className="size-4" />Add database</button></div>
      {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"><form onSubmit={create} className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-2xl border border-[#dfe7df] bg-white p-6"><div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Add PostgreSQL connection</h2><button type="button" onClick={() => setOpen(false)} className="text-[#5f7064]">×</button></div>{error && <p className="mt-4 rounded-xl bg-[#fbebea] p-3 text-sm text-[#b34b48]">{error}</p>}<div className="mt-5 grid gap-4 sm:grid-cols-2">{[{n:"name",p:"Display name",v:"Production"},{n:"host",p:"Host",v:"localhost"},{n:"port",p:"Port",v:"5432"},{n:"databaseName",p:"Database",v:"postgres"},{n:"username",p:"Username",v:"postgres"},{n:"password",p:"Password",v:""}].map((field)=><label key={field.n} className="text-sm text-[#3e5044]">{field.p}<input name={field.n} type={field.n==="password"?"password":"text"} defaultValue={field.v} required className="mt-2 h-11 w-full rounded-xl border border-[#dfe7df] bg-[#f4f6f2] px-3 outline-none focus:border-[#6b9b79]" /></label>)}</div><label className="mt-4 block text-sm text-[#3e5044]">SSL mode<select name="sslMode" className="mt-2 h-11 w-full rounded-xl border border-[#dfe7df] bg-[#f4f6f2] px-3"><option>PREFER</option><option>REQUIRE</option><option>DISABLE</option></select></label><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setOpen(false)} className="h-10 rounded-xl border border-[#dfe7df] px-4 text-sm">Cancel</button><button className="h-10 rounded-xl bg-[#285c43] px-4 text-sm font-medium">Test & add</button></div></form></div>}
      {connections.length === 0 ? <div className="rounded-2xl border border-[#e3e9e2] bg-white py-16 text-center"><Database className="mx-auto size-9 text-[#95a196]" /><p className="mt-4 font-medium">No database connections</p><p className="mt-1 text-sm text-[#77867b]">Add credentials for a PostgreSQL database.</p></div> : <div className="grid gap-4 xl:grid-cols-2">{connections.map((connection)=><article key={connection.id} className="rounded-2xl border border-[#e3e9e2] bg-white p-5"><div className="flex items-start justify-between"><div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-[#eff3df] text-[#869a3e] ring-1 ring-[#e1e8c9]"><Database className="size-5" /></div><div><h2 className="font-semibold">{connection.name}</h2><p className="mt-1 text-xs text-[#77867b]">{connection.databaseName} · {connection.host}:{connection.port}</p></div></div><span className={`rounded-full px-2.5 py-1 text-xs ${connection.status==="HEALTHY"?"bg-[#e9f4ec] text-[#347a4b]":connection.status==="OFFLINE"?"bg-[#fbebea] text-[#b34b48]":"bg-[#f0f2ef] text-[#3e5044]"}`}>{connection.status}</span></div><div className="mt-5 flex gap-2 border-t border-[#e9eee8] pt-4"><button onClick={()=>test(connection.id)} className="flex h-9 items-center gap-2 rounded-lg border border-[#dfe7df] px-3 text-xs text-[#3e5044]"><RefreshCw className="size-3.5" />Test</button><button onClick={()=>remove(connection.id)} className="ml-auto flex h-9 items-center gap-2 rounded-lg px-3 text-xs text-[#77867b] hover:bg-[#fbebea] hover:text-[#b34b48]"><Trash2 className="size-3.5" />Delete</button></div></article>)}</div>}
    </div>
  );
}
