import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

// Envoltorio común de cada tarjeta del panel: la primitiva Card + un título mono
// tipo etiqueta de instrumento (design.md) y una descripción humana opcional
// para audiencia de negocio. Extraído porque lo usan las 5 piezas.
type MetricCardProps = {
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
};

export function MetricCard({ title, description, className = "", children }: MetricCardProps) {
  return (
    <Card className={`flex flex-col gap-4 ${className}`}>
      <div className="flex flex-col gap-1">
        <h2 className="font-mono text-xs uppercase tracking-widest text-plano">{title}</h2>
        {description && <p className="text-sm text-tinta/60">{description}</p>}
      </div>
      {children}
    </Card>
  );
}
