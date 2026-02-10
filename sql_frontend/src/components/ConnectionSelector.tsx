
/**
 * Simple placeholder. Backend route for user connections wasn't provided in detail.
 * This component simply exposes an input for connection ID (number) so frontend can send it.
 */
export default function ConnectionSelector({
  value,
  onChange,
}: {
  value?: number | null;
  onChange: (v: number | null) => void;
}) {
  return (
    <div style={{display:"flex",gap:8,alignItems:"center"}}>
      <input
        className="conn-select"
        type="number"
        placeholder="connection id (optional)"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
      />
    </div>
  );
}
