import React, { useState } from "react";
import { authHeader } from "../auth";

const API_BASE = (import.meta.env.VITE_API_BASE ?? "http://localhost:8000").replace(/\/$/, "");

export default function ConnectionsPage() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setLoading(true);

    try {
      const res = await fetch(API_BASE + "/connections/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeader(),
        },
        body: JSON.stringify({
          connection_name: name,
          connection_url: url,
          is_default: true,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.detail || "Connection failed");
      }

      setMsg("Connection added successfully.");
      setName("");
      setUrl("");
    } catch (e: any) {
      setErr(e.message || "Error adding connection");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 600 }}>
      <h2>Add Database Connection</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <label>Connection Name</label>
          <input
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My Database"
            required
          />
        </div>

        <div className="form-row">
          <label>Connection URL</label>
          <input
            className="form-input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="postgresql://user:pass@host:5432/db"
            required
          />
        </div>

        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : "Add Connection"}
        </button>
      </form>

      {msg && <div className="info">{msg}</div>}
      {err && <div className="error">{err}</div>}
    </div>
  );
}