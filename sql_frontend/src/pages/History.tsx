import { useEffect, useState } from "react";
import { getHistory } from "../api";
import type { QueryHistoryResponse } from "../types";

export default function HistoryPage() {
  const [data, setData] = useState<QueryHistoryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getHistory()
      .then((r) => setData(r))
      .catch((e) => setErr(String(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="panel">
        <h3 style={{color:"#ffd400"}}>Query History</h3>
        {loading && <div className="small-muted">Loading...</div>}
        {err && <div className="error">{err}</div>}
        {data && (
          <>
            <div className="small-muted">Total: {data.total}</div>
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Query</th><th>Intent</th><th>Success</th><th>Rows</th><th>Time</th><th>Created</th>
                </tr>
              </thead>
              <tbody>
                {data.queries.map(q => (
                  <tr key={q.id}>
                    <td>{q.id}</td>
                    <td style={{maxWidth:360}}>{q.natural_language_query}</td>
                    <td>{q.intent}</td>
                    <td>{String(q.success)}</td>
                    <td>{q.result_count ?? "-"}</td>
                    <td>{q.execution_time ?? "-"}</td>
                    <td>{new Date(q.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}
