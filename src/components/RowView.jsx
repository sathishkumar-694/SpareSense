import MachineCard from "./MachineCard";

export default function RowView({ machines }) {
  // Group by row
  const byRow = machines.reduce((acc, m) => {
    acc[m.row] ||= [];
    acc[m.row].push(m);
    return acc;
  }, {});
  
  const rows = Object.keys(byRow).map((r) => Number(r)).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      {rows.map((r) => (
        <section key={r} aria-label={`Row ${r}`} className="space-y-3">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold">Row {r}</h2>
            <span className="text-sm text-muted-foreground">{byRow[r].length} machines</span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {byRow[r].map((m) => (
              <div key={m.id} className="min-w-[260px] max-w-[320px]">
                <MachineCard machine={m} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}