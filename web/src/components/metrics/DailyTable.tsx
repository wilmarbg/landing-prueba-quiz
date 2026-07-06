import type { DailyMetric } from "@/lib/db/metrics";

// Tabla mono compacta de los últimos días. Sin librerías de gráficas.
type DailyTableProps = {
  rows: DailyMetric[];
};

export function DailyTable({ rows }: DailyTableProps) {
  if (rows.length === 0) {
    return <p className="text-sm text-tinta/50">Sin datos todavía.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full font-mono text-xs tabular-nums">
        <thead>
          <tr className="border-b border-reticula text-left text-tinta/50">
            <th className="py-1 pr-3 font-medium">Día</th>
            <th className="py-1 px-3 text-right font-medium">Inic.</th>
            <th className="py-1 px-3 text-right font-medium">Compl.</th>
            <th className="py-1 pl-3 text-right font-medium">Leads</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.dia} className="border-b border-reticula/50 text-tinta">
              <td className="py-1 pr-3">{row.dia}</td>
              <td className="py-1 px-3 text-right">{row.iniciaron}</td>
              <td className="py-1 px-3 text-right">{row.completaron}</td>
              <td className="py-1 pl-3 text-right">{row.leads}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
