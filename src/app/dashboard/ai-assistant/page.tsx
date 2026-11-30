"use client";

import { useEffect, useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";

const welcomeMessage = "Ask about database performance, active connections, or monitoring alerts.";

type ChatMessage = { role: "user" | "assistant"; content: string };

export default function AiAssistantPage() {
  const [connections, setConnections] = useState<Array<{ id: string; name: string }>>([]);
  const [connectionId, setConnectionId] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", content: welcomeMessage }]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/connections")
      .then((response) => response.json())
      .then((body) => {
        if (body.success) {
          setConnections(body.data);
          if (body.data[0]) setConnectionId(body.data[0].id);
        }
      });
  }, []);

  async function send() {
    const question = message.trim();
    if (!question || loading) return;

    setMessage("");
    setMessages((current) => [...current, { role: "user", content: question }]);
    setLoading(true);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          connectionId: connectionId || undefined,
          sessionId: sessionId || undefined,
        }),
      });
      const body = await response.json();
      if (!response.ok || !body.success) {
        throw new Error(body.error?.message ?? "The AI service is unavailable.");
      }
      setSessionId(body.data.sessionId);
      setMessages((current) => [...current, { role: "assistant", content: body.data.content }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: "assistant", content: error instanceof Error ? error.message : "The AI service is unavailable." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function changeConnection(nextConnectionId: string) {
    setConnectionId(nextConnectionId);
    setSessionId("");
    setMessages([{ role: "assistant", content: welcomeMessage }]);
  }

  return (
    <div>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#82934b]">DATABASE GUIDANCE</p>
          <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.06em] text-[#1c2b21]">AI Assistant</h1>
          <p className="mt-1 text-[12px] text-[#78867c]">Ask questions about your database and its recent monitoring data.</p>
        </div>
        <select
          value={connectionId}
          onChange={(event) => changeConnection(event.target.value)}
          disabled={loading}
          aria-label="Database context"
          className="h-10 rounded-lg border border-[#dfe7df] bg-white px-3 text-[12px] disabled:opacity-60"
        >
          <option value="">General context</option>
          {connections.map((connection) => <option key={connection.id} value={connection.id}>{connection.name}</option>)}
        </select>
      </div>
      <section className="mx-auto flex h-[calc(100vh-250px)] min-h-[420px] max-w-4xl flex-col overflow-hidden rounded-xl border border-[#e3e9e2] bg-white shadow-[0_2px_8px_rgba(27,45,33,.025)]">
        <div className="flex items-center gap-3 border-b border-[#e3e9e2] px-5 py-4">
          <div className="grid size-9 place-items-center rounded-lg bg-[#eaf2eb] text-[#35684a]"><Bot className="size-[18px]" /></div>
          <div><p className="text-[12px] font-semibold text-[#34473a]">DBPulse Assistant</p><p className="text-[10px] text-[#6e8b70]">Gemini · uses selected database context</p></div>
        </div>
        <div className="flex-1 space-y-4 overflow-auto p-5">
          {messages.map((item, index) => (
            <div key={`${index}-${item.role}`} className={`flex ${item.role === "user" ? "justify-end" : ""}`}>
              <div className={`max-w-[82%] rounded-xl px-4 py-3 text-[12px] leading-5 ${item.role === "user" ? "bg-[#285c43] text-white" : "border border-[#e3e9e2] bg-[#f4f6f2] text-[#3e5044]"}`}>
                <div className="mb-1 flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider opacity-60">{item.role === "assistant" && <Sparkles className="size-3" />}{item.role}</div>
                {item.content}
              </div>
            </div>
          ))}
          {loading && <p role="status" className="text-[11px] text-[#77867b]">Analyzing your question…</p>}
        </div>
        <div className="border-t border-[#e3e9e2] p-4">
          <div className="flex gap-2">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }}
              placeholder="Ask about database performance…"
              aria-label="Ask the DBPulse assistant"
              className="h-11 flex-1 rounded-lg border border-[#dfe7df] bg-[#f8faf7] px-4 text-[12px] outline-none focus:border-[#6b9b79]"
            />
            <button onClick={() => void send()} disabled={loading || !message.trim()} aria-label="Send message" className="grid size-11 place-items-center rounded-lg bg-[#285c43] text-white disabled:opacity-50">
              <Send className="size-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
