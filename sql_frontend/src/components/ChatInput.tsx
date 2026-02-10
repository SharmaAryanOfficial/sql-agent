import React, { useState } from "react";
import ConnectionSelector from "./ConnectionSelector";

export default function ChatInput({ onSend, sending }: { onSend: (payload: { query: string; connection_id?: number | null }) => void; sending?: boolean }) {
  const [value, setValue] = useState("");
  const [connectionId, setConnectionId] = useState<number | null>(null);

  function submit(e?: React.SyntheticEvent) {
    e?.preventDefault();
    if (!value.trim()) return;
    onSend({ query: value.trim(), connection_id: connectionId });
    setValue("");
  }

  return (
    <div className="chat-input-fixed" aria-hidden={false}>
      <form className="chat-input-wrap" onSubmit={submit}>
        <ConnectionSelector value={connectionId} onChange={setConnectionId} />
        <textarea
          className="chat-textarea"
          placeholder="Ask in plain English. Example: 'Show top 10 customers by revenue last month'"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <div style={{display:"flex", gap:8, alignItems:"center"}}>
          <button type="submit" className="btn btn-primary" disabled={sending || !value.trim()}>
            {sending ? "Analyzing…" : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}
