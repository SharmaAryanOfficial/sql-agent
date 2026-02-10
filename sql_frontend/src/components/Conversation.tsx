import  { useEffect, useRef } from "react";
import type { AgentQueryResponse } from "../types";
import ResultTable from "./ResultTable";

export type Message = {
  id: string;
  who: "user" | "agent";
  text?: string;
  response?: AgentQueryResponse | null;
  ts: number;
};

export default function Conversation({ messages }: { messages: Message[] }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // scroll to bottom smoothly on new messages
    const el = ref.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="conversation-area" ref={ref}>
      {messages.map((m) => (
        <div key={m.id} style={{display:"flex", flexDirection:"column", alignItems: m.who === "user" ? "flex-end" : "flex-start" }}>
          <div className={`msg ${m.who === "user" ? "user" : "agent"}`}>
            {m.who === "user" ? (
              <div>{m.text}</div>
            ) : (
              <>
                {/* agent may have a text or a structured result */}
                {m.response?.generated_sql && <div className="sql-bubble">{m.response.generated_sql}</div>}
                {m.response?.message && <div style={{marginTop:8, color:"var(--muted)"}}>{m.response.message}</div>}
                {m.response?.results && Array.isArray(m.response.results) && (
                  <div style={{marginTop:10}}>
                    <ResultTable data={m.response.results} generatedSql={m.response.generated_sql ?? null} />
                  </div>
                )}
              </>
            )}
            <div className="msg-meta">{new Date(m.ts).toLocaleTimeString()}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
