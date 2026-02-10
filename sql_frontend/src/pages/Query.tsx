import React, { useEffect, useState } from "react";
import SchemaViewer from "../components/SchemaViewer";
import ResultTable from "../components/ResultTable";
import { postAgentQuery } from "../api";
import type { AgentQueryResponse } from "../types";

type Message = {
  id: string;
  who: "user" | "agent";
  text?: string;
  response?: AgentQueryResponse | null;
  ts: number;
};

const STORAGE_KEY = "sql_agent_conversation_v1"; // change version if structure changes

export default function QueryPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [connectionId, setConnectionId] = useState<number | null>(null);

  // Load stored conversation on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Message[];
        if (Array.isArray(parsed)) setMessages(parsed);
      }
    } catch (e) {
      console.warn("Failed to load conversation from localStorage", e);
    }
  }, []);

  // Persist on every messages change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.warn("Failed to save conversation to localStorage", e);
    }
  }, [messages]);

  // helper to push and persist a message
  function pushMessage(m: Message) {
    setMessages((prev) => {
      const next = [...prev, m];
      // keep conversation length bounded to avoid exploding localStorage (optional)
      const MAX = 200; // adjust as needed
      return next.length > MAX ? next.slice(next.length - MAX) : next;
    });
  }

  // send user message to backend
  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault();
    const q = inputValue.trim();
    if (!q) return;

    const userMsg: Message = {
      id: String(Date.now()) + Math.random().toString(36).slice(2, 6),
      who: "user",
      text: q,
      ts: Date.now(),
    };
    pushMessage(userMsg);
    setInputValue("");
    setSending(true);

    try {
      const res = await postAgentQuery({ query: q, connection_id: connectionId ?? null });
      const agentMsg: Message = {
        id: String(Date.now()) + Math.random().toString(36).slice(2, 6),
        who: "agent",
        response: res,
        ts: Date.now(),
      };
      pushMessage(agentMsg);
    } catch (err: any) {
      const errRes: AgentQueryResponse = { success: false, message: "Request failed", error: String(err) };
      const agentMsg: Message = {
        id: String(Date.now()) + Math.random().toString(36).slice(2, 6),
        who: "agent",
        response: errRes,
        ts: Date.now(),
      };
      pushMessage(agentMsg);
    } finally {
      setSending(false);
    }
  }

  // Optional: function to clear conversation (now used by UI)
  function clearConversation() {
    setMessages([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn("Failed to clear conversation from localStorage", e);
    }
  }

  // simple conversation renderer
  function renderConversation() {
    if (messages.length === 0) {
      return <div style={{ padding: 20, color: "var(--muted)" }}>No messages yet. Ask the agent a question using the box below.</div>;
    }
    return messages.map((m) => (
      <div key={m.id} style={{ display: "flex", flexDirection: m.who === "user" ? "row-reverse" : "row", marginBottom: 12 }}>
        <div className={`msg ${m.who === "user" ? "user" : "agent"}`} style={{ maxWidth: "86%" }}>
          {m.who === "user" && <div>{m.text}</div>}
          {m.who === "agent" && (
            <>
              {m.response?.generated_sql && <div className="sql-bubble">{m.response.generated_sql}</div>}
              {m.response?.message && <div style={{ marginTop: 8, color: "var(--muted)" }}>{m.response.message}</div>}
              {m.response?.results && Array.isArray(m.response.results) && (
                <div style={{ marginTop: 10 }}>
                  <ResultTable data={m.response.results} generatedSql={m.response.generated_sql ?? null} />
                </div>
              )}
              {!m.response && m.text && <div>{m.text}</div>}
            </>
          )}
          <div className="msg-meta">{new Date(m.ts).toLocaleTimeString()}</div>
        </div>
      </div>
    ));
  }

  return (
    <>
      <div className="workspace container">
        <div className="left-column">
          <div className="panel" style={{ minHeight: 120 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontWeight: 700, color: "var(--accent)" }}>Schema Explorer</div>
              <button className="btn btn-ghost" onClick={() => { /* placeholder for any future action */ }}>Refresh</button>
            </div>
            <div style={{ marginTop: 8 }}>
              {/* SchemaViewer handles fetching /db/tables etc */}
              <SchemaViewer />
            </div>
          </div>

          <div className="panel" style={{ marginTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontWeight: 700, color: "var(--accent)" }}>Quick Tips</div>
              <button className="btn btn-ghost" onClick={clearConversation} title="Clear conversation">Clear</button>
            </div>
            <div className="tips">
              <ul style={{ marginTop: 8 }}>
                <li>Ask for a time range to limit results.</li>
                <li>Use a connection id to target a specific DB (optional).</li>
                <li>Use Read more to paginate and download large results.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="surface">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Conversation</div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>
              Tip: Be specific for better SQL
            </div>
          </div>

          <div className="conversation-area" aria-live="polite">
            {renderConversation()}
          </div>
        </div>
      </div>

      {/* Sticky chat input aligned with conversation (uses CSS left offset) */}
      <div className="chat-input-fixed" role="region" aria-label="Chat input">
        <form className="chat-input-wrap" onSubmit={handleSend}>
          <input
            className="conn-field"
            placeholder="connection id (optional)"
            value={connectionId ?? ""}
            onChange={(e) => setConnectionId(e.target.value ? Number(e.target.value) : null)}
          />
          <textarea
            className="chat-textarea"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask in plain English. Example: 'Show top 10 customers by revenue last month'"
          />
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button type="submit" className="btn btn-primary" disabled={sending || !inputValue.trim()}>
              {sending ? "Analyzing…" : "Send"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
