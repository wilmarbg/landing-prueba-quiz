import type { DropOff } from "@/lib/db/metrics";
import { buildDropOffGroups } from "./event-labels";
import type { DropOffGroupRow } from "./event-labels";

// Dónde se queda la gente que no dejó sus datos, en lenguaje humano y partido en
// dos lecturas de negocio: los que se fueron antes de terminar vs. los que
// terminaron el test pero no convirtieron. Sin ids ni nombres de eventos crudos.
type DropOffTableProps = {
  rows: DropOff[];
};

export function DropOffTable({ rows }: DropOffTableProps) {
  const groups = buildDropOffGroups(rows);

  if (groups.before.length === 0 && groups.after.length === 0) {
    return <p className="text-sm text-tinta/50">Sin datos todavía.</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      <GroupBlock label="Se fueron antes de terminar" rows={groups.before} />
      <GroupBlock label="Terminaron sin dejar datos" rows={groups.after} withSeparator />
    </div>
  );
}

type GroupBlockProps = {
  label: string;
  rows: DropOffGroupRow[];
  withSeparator?: boolean;
};

function GroupBlock({ label, rows, withSeparator = false }: GroupBlockProps) {
  if (rows.length === 0) return null;

  return (
    <div className={`flex flex-col gap-2 ${withSeparator ? "border-t border-reticula/60 pt-4" : ""}`}>
      <p className="font-mono text-[0.65rem] uppercase tracking-widest text-tinta/40">{label}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-reticula text-left text-tinta/50">
              <th className="py-1 pr-3 font-medium">Último paso</th>
              <th className="py-1 px-3 font-medium">Detalle</th>
              <th className="py-1 pl-3 text-right font-medium">Personas</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.evento}-${row.paso}`} className="border-b border-reticula/50 text-tinta">
                <td className="py-1 pr-3">{row.evento}</td>
                <td className="py-1 px-3 text-tinta/60">{row.paso}</td>
                <td className="py-1 pl-3 text-right font-mono tabular-nums">{row.personas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
