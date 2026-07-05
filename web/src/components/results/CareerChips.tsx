"use client";

import type { CareerCode } from "@/types/quiz";
import type { LeadCareer } from "./useLeadForm";

// Chips de las 3 carreras del top (selección única). Es un dato, no una pregunta
// abierta: la #1 viene preseleccionada para cero fricción. Muestran shortName;
// el valor que viaja es el code.
type CareerChipsProps = {
  careers: LeadCareer[];
  value: CareerCode;
  onChange: (code: CareerCode) => void;
};

export function CareerChips({ careers, value, onChange }: CareerChipsProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-tinta">¿Cuál te interesa más?</span>
      <div role="radiogroup" aria-label="Carrera de interés" className="flex flex-wrap gap-2">
        {careers.map((career) => {
          const selected = value === career.code;
          return (
            <button
              key={career.code}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(career.code)}
              className={`min-h-11 rounded-btn border px-3.5 py-2 text-sm font-medium transition-colors ${
                selected ? "border-plano bg-plano text-white" : "border-reticula bg-white text-tinta hover:border-tinta/30"
              }`}
            >
              {career.shortName}
            </button>
          );
        })}
      </div>
    </div>
  );
}
