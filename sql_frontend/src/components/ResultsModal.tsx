import { useMemo, useState } from "react";

export default function ResultsModal({
  data,
  generatedSql,
  onClose,
}: {
  data: any[];
  generatedSql?: string | null;
  onClose: () => void;
}) {
  const [pageSize, setPageSize] = useState<number>(10);
  const [page, setPage] = useState<number>(0);

  const cols = useMemo(() => Array.from(new Set(data.flatMap((r) => Object.keys(r)))), [data]);
  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const pageData = data.slice(page * pageSize, page * pageSize + pageSize);

  function downloadCSV() {
    const rows = [cols, ...data.map((r) => cols.map((c) => csvSafe(r[c])))];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "query_results.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function copySQL() {
    if (!generatedSql) return;
    navigator.clipboard?.writeText(generatedSql);
    // small inline feedback could be added
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div style={{fontWeight:700, fontSize:16}}>Full Results</div>
            <div style={{color:"#9aa6b2", fontSize:13}}>{data.length} rows • {cols.length} columns</div>
          </div>

          <div style={{display:"flex", gap:8, alignItems:"center"}}>
            {generatedSql && <button className="btn btn-ghost" onClick={copySQL}>Copy SQL</button>}
            <button className="btn btn-ghost" onClick={downloadCSV}>Download CSV</button>
            <button className="btn" onClick={onClose}>Close</button>
          </div>
        </div>

        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, marginBottom:10}}>
          <div className="pager">
            <button className="btn btn-ghost" disabled={page === 0} onClick={() => setPage(0)}>First</button>
            <button className="btn btn-ghost" disabled={page === 0} onClick={() => setPage(Math.max(0, page - 1))}>Prev</button>
            <div style={{color:"#9aa6b2"}}>Page {page + 1} / {totalPages}</div>
            <button className="btn btn-ghost" disabled={page + 1 >= totalPages} onClick={() => setPage(Math.min(totalPages - 1, page + 1))}>Next</button>
            <button className="btn btn-ghost" disabled={page + 1 >= totalPages} onClick={() => setPage(totalPages - 1)}>Last</button>
          </div>

          <div style={{display:"flex", gap:8, alignItems:"center"}}>
            <label style={{color:"#9aa6b2"}}>Rows / page</label>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%", borderCollapse:"collapse"}}>
            <thead>
              <tr>
                {cols.map((c) => <th key={c} style={{padding:"8px 10px", color:"#22d3ee", textAlign:"left"}}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {pageData.map((row, i) => (
                <tr key={i}>
                  {cols.map((c) => <td key={c} style={{padding:"8px 10px"}}>{cellString(row[c])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

function csvSafe(v: any) {
  if (v === null || v === undefined) return "";
  const s = typeof v === "object" ? JSON.stringify(v) : String(v);
  // escape quotes and wrap with quotes if comma present
  const escaped = s.replace(/"/g, '""');
  return /,|\n|"/.test(escaped) ? `"${escaped}"` : escaped;
}
function cellString(v: any) {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
