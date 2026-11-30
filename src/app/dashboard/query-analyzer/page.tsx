"use client";

import { useEffect, useState } from "react";
import { Bot, Play, Sparkles } from "lucide-react";

export default function QueryAnalyzerPage() {
  const [connections,setConnections]=useState<Array<{id:string;name:string}>>([]);
  const [connectionId,setConnectionId]=useState("");
  const [sql,setSql]=useState("SELECT current_database(), current_user;");
  const [result,setResult]=useState<{columns:string[];rows:Record<string,unknown>[];executionTimeMs:number}|null>(null);
  const [error,setError]=useState("");
  const [ai,setAi]=useState("");
  useEffect(()=>{fetch("/api/connections").then(r=>r.json()).then(b=>{if(b.success){setConnections(b.data);if(b.data[0])setConnectionId(b.data[0].id)}})},[]);
  async function execute() {
    setError(""); setResult(null);
    const r=await fetch("/api/queries/execute",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({connectionId,sql})});
    const b=await r.json(); if(b.success)setResult(b.data);else setError(b.error?.message??"Query failed.");
  }
  async function explain() { setAi(""); const r=await fetch("/api/queries/explain",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({connectionId,sql})}); const b=await r.json(); setAi(b.success?JSON.stringify(b.data.plan,null,2):b.error?.message??"Unable to explain."); }
  async function optimize() { setAi("Analyzing..."); const r=await fetch("/api/ai/optimize-query",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sql})}); const b=await r.json(); setAi(b.success?b.data.analysis:b.error?.message??"AI unavailable."); }
  return (
    <div>
      <div className="mb-7"><p className="text-sm text-[#2e704e]">Read-only workspace</p><h1 className="mt-1 text-3xl font-semibold">Query analyzer</h1></div>
      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <section className="overflow-hidden rounded-xl border border-[#e3e9e2] bg-white shadow-[0_2px_8px_rgba(27,45,33,.025)]"><div className="flex items-center justify-between border-b border-[#e3e9e2] px-4 py-3"><select value={connectionId} onChange={(e)=>setConnectionId(e.target.value)} className="h-9 rounded-lg border border-[#dfe7df] bg-[#f4f6f2] px-3 text-sm"><option value="">Select database</option>{connections.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><div className="flex gap-2"><button onClick={explain} disabled={!connectionId} className="h-9 rounded-lg border border-[#dfe7df] px-3 text-sm text-[#3e5044]">Explain</button><button onClick={execute} disabled={!connectionId} className="flex h-9 items-center gap-2 rounded-lg bg-[#285c43] px-3 text-sm font-medium text-white"><Play className="size-3.5"/>Run</button></div></div><textarea value={sql} onChange={(e)=>setSql(e.target.value)} spellCheck={false} className="h-72 w-full resize-none bg-[#172b21] p-5 font-mono text-sm leading-6 text-[#e2ecd9] outline-none"/></section>
        <aside className="rounded-2xl border border-[#e3e9e2] bg-white p-5"><div className="flex items-center gap-2 text-sm font-medium"><Sparkles className="size-4 text-[#2e704e]"/>AI optimization</div><button onClick={optimize} disabled={!sql} className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#d8e6d9] bg-[#eaf2eb] text-sm text-[#285c43]"><Bot className="size-4"/>Analyze query</button><pre className="mt-4 max-h-[300px] overflow-auto whitespace-pre-wrap text-xs leading-5 text-[#5f7064]">{ai||"Gemini insights appear here. No SQL is executed automatically."}</pre></aside>
      </div>
      {error&&<div className="mt-4 rounded-xl border border-[#f2d5d2] bg-[#fbebea] px-4 py-3 text-sm text-[#b34b48]">{error}</div>}
      {result&&<section className="mt-4 overflow-hidden rounded-2xl border border-[#e3e9e2] bg-white"><div className="flex items-center justify-between border-b border-[#e3e9e2] px-5 py-3 text-xs text-[#5f7064]"><span>{result.rows.length} rows</span><span>{result.executionTimeMs} ms</span></div><div className="overflow-auto"><table className="w-full text-left text-sm"><thead className="border-b border-[#e3e9e2] text-[#5f7064]">{result.columns.map(c=><th key={c} className="whitespace-nowrap px-4 py-3 font-medium">{c}</th>)}</thead><tbody>{result.rows.slice(0,100).map((row,i)=><tr key={i} className="border-b border-white/[0.04]">{result.columns.map(c=><td key={c} className="max-w-[320px] truncate px-4 py-3 font-mono text-xs text-[#3e5044]">{String(row[c]??"")}</td>)}</tr>)}</tbody></table></div></section>}
    </div>
  );
}
