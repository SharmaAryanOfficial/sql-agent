import { useEffect, useState } from "react";
import { getTableSchema, getTables } from "../api";
import type { TableSchema } from "../types";

export default function SchemaViewer() {
  const [tables, setTables] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [schema, setSchema] = useState<TableSchema | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    getTables().then((r) => {
      if (mounted) setTables(r.tables);
    }).catch(() => {});
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    getTableSchema(selected)
      .then((r) => setSchema(r.table))
      .catch(() => setSchema(null))
      .finally(() => setLoading(false));
  }, [selected]);

  return (
    <div>
      <div className="panel">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <strong style={{color:"#ffd400"}}>Schema Explorer</strong>
        </div>

        <div className="table-list" style={{marginTop:10}}>
          {tables.map((t) => (
            <div key={t} className="table-item" onClick={() => setSelected(t)}>{t}</div>
          ))}
        </div>

        {selected && (
          <div style={{marginTop:12}}>
            <div className="small-muted">Schema for <strong style={{color:"#00ffff"}}>{selected}</strong></div>
            {loading && <div className="small-muted">Loading...</div>}
            {schema && (
              <table style={{marginTop:8}}>
                <thead><tr><th>Column</th><th>Type</th><th>Nullable</th><th>PK</th></tr></thead>
                <tbody>
                  {schema.columns.map((c) => (
                    <tr key={c.name}><td>{c.name}</td><td>{c.type}</td><td>{String(c.nullable)}</td><td>{String(c.primary_key)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
