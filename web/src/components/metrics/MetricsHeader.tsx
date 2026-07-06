// Encabezado del panel: eyebrow que deja claro que es interno, título y el
// timestamp de generación en mono (la página se sirve fresca en cada request).
type MetricsHeaderProps = {
  generatedAt: Date;
};

function formatStamp(date: Date): string {
  // Hora local de Guatemala, formato corto y legible en mono.
  return date.toLocaleString("es-GT", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MetricsHeader({ generatedAt }: MetricsHeaderProps) {
  return (
    <header className="flex flex-col gap-2">
      <p className="font-mono text-xs uppercase tracking-widest text-plano">Panel interno — solo lectura</p>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-tinta">Métricas del funnel</h1>
      <p className="font-mono text-xs text-tinta/50">Generado {formatStamp(generatedAt)} (hora GT)</p>
    </header>
  );
}
