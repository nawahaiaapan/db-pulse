/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { Download, FileText, Plus } from "lucide-react";
import { jsPDF } from "jspdf";

type Report = {
  id: string;
  title: string;
  summary: string;
  generatedAt: string;
  healthScore: number | null;
  connection: { name: string };
};

type Connection = { id: string; name: string };

export default function ReportsPage() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [connectionId, setConnectionId] = useState("");
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const [connectionsResponse, reportsResponse] = await Promise.all([
      fetch("/api/connections"),
      fetch("/api/reports"),
    ]);
    const connectionsBody = await connectionsResponse.json();
    const reportsBody = await reportsResponse.json();
    if (!connectionsResponse.ok || !connectionsBody.success) {
      throw new Error(connectionsBody.error?.message ?? "Could not load database connections.");
    }
    if (!reportsResponse.ok || !reportsBody.success) {
      throw new Error(reportsBody.error?.message ?? "Could not load health reports.");
    }
    setConnections(connectionsBody.data);
    setConnectionId((current) => current || connectionsBody.data[0]?.id || "");
    setReports(reportsBody.data);
  }

  useEffect(() => {
    void load().catch((reason: unknown) => {
      console.error("Could not load health reports", reason);
      setError(reason instanceof Error ? reason.message : "Could not load health reports.");
    });
  }, []);

  async function generate() {
    if (!connectionId || loading) return;
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId }),
      });
      const body = await response.json();
      if (!response.ok || !body.success) {
        throw new Error(body.error?.message ?? "Could not generate the health report.");
      }
      await load();
    } catch (reason) {
      console.error("Could not generate health report", reason);
      setError(reason instanceof Error ? reason.message : "Could not generate the health report.");
    } finally {
      setLoading(false);
    }
  }

  function downloadPdf(report: Report) {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(report.title, 14, 20);
    doc.setFontSize(10);
    doc.text(`Database: ${report.connection.name}`, 14, 30);
    doc.text(`Generated: ${new Date(report.generatedAt).toLocaleString()}`, 14, 36);
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(report.summary, 180);
    doc.text(lines, 14, 48);
    doc.save(`dbpulse-${report.id}.pdf`);
  }

  return (
    <div>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#82934b]">DATABASE INSIGHTS</p>
          <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.06em] text-[#1c2b21]">Health reports</h1>
          <p className="mt-1 text-[12px] text-[#78867c]">Generate an AI summary from collected metrics and operational history.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={connectionId} onChange={(event) => setConnectionId(event.target.value)} aria-label="Database for report" className="h-10 rounded-lg border border-[#dfe7df] bg-white px-3 text-[12px]">
            <option value="">Select database</option>
            {connections.map((connection) => <option key={connection.id} value={connection.id}>{connection.name}</option>)}
          </select>
          <button onClick={() => void generate()} disabled={!connectionId || loading} className="flex h-10 items-center gap-2 rounded-lg bg-[#285c43] px-4 text-[12px] font-semibold text-white disabled:opacity-50">
            <Plus className="size-4" />{loading ? "Generating…" : "Generate report"}
          </button>
        </div>
      </div>
      {error && <p role="status" className="mb-4 rounded-lg border border-[#f2d5d2] bg-[#fbebea] px-4 py-3 text-[12px] text-[#a84e48]">{error}</p>}
      {reports.length === 0 ? (
        <div className="rounded-xl border border-[#e3e9e2] bg-white py-16 text-center shadow-[0_2px_8px_rgba(27,45,33,.025)]">
          <div className="mx-auto grid size-11 place-items-center rounded-xl bg-[#eaf2eb] text-[#5b8064]"><FileText className="size-5" /></div>
          <p className="mt-3 text-[13px] font-semibold text-[#34473a]">No health reports yet</p>
          <p className="mt-1 text-[11px] text-[#77867b]">Generate a report after connecting a database and collecting metrics.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {reports.map((report) => (
            <article key={report.id} className="rounded-xl border border-[#e3e9e2] bg-white p-5 shadow-[0_2px_8px_rgba(27,45,33,.025)]">
              <div className="flex items-start justify-between">
                <div className="grid size-10 place-items-center rounded-lg bg-[#eaf2eb] text-[#35684a]"><FileText className="size-5" /></div>
                <div className="flex gap-2">
                  <button onClick={() => downloadPdf(report)} className="grid size-9 place-items-center rounded-lg border border-[#dfe7df] text-[#5f7064] hover:bg-[#f4f6f2]" title="Download PDF" aria-label={`Download ${report.title} as PDF`}><Download className="size-4" /></button>
                  <a href={`/api/reports/${report.id}/download`} className="grid size-9 place-items-center rounded-lg border border-[#dfe7df] text-[#5f7064] hover:bg-[#f4f6f2]" title="Download CSV" aria-label={`Download ${report.title} as CSV`}><Download className="size-4" /></a>
                </div>
              </div>
              <h2 className="mt-4 text-[13px] font-semibold text-[#34473a]">{report.title}</h2>
              <p className="mt-2 line-clamp-4 text-[12px] leading-5 text-[#5f7064]">{report.summary}</p>
              <p className="mt-4 text-[10px] text-[#95a196]">{report.connection.name} · {new Date(report.generatedAt).toLocaleString()}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
