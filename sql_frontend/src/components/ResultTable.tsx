import  { useState } from "react";
import ResultsModal from "./ResultsModal";

export default function ResultTable({ data, generatedSql }: { data: any[]; generatedSql?: string | null }) {
  const MAX_INLINE = 10;
  const [open, setOpen] = useState(false);

  if (!data || data.length === 0) return <div className="result-wrap small-muted">No rows returned.</div>;

  const cols = Array.from(new Set(data.flatMap((r) => Object.keys(r))));
  const inlineRows = data.slice(0, MAX_INLINE);
  const more = data.length - inlineRows.length;

  return (
    <>
      <div className="result-wrap">
        <table className="table-min" aria-label="Query results">
          <thead>
            <tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {inlineRows.map((row, i) => (
              <tr key={i}>
                {cols.map((c) => <td key={c}>{formatCell(row[c])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>

        {more > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
            <div className="result-meta">Showing {inlineRows.length} of {data.length} rows</div>
            <div>
              <button className="btn btn-ghost" onClick={() => setOpen(true)}>Read more ({more} more)</button>
            </div>
          </div>
        )}
      </div>

      {open && (
        <ResultsModal
          onClose={() => setOpen(false)}
          data={data}
          generatedSql={generatedSql}
        />
      )}
    </>
  );
}

function formatCell(value: any) {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
