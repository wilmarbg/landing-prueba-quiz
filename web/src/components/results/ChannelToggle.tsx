"use client";

import type { ContactChannel } from "@/types/lead";

// Toggle de canal tipo tarjeta. WhatsApp por defecto (canal dominante en GT).
const OPTIONS: { value: ContactChannel; label: string; hint: string }[] = [
  { value: "whatsapp", label: "WhatsApp", hint: "Te escribimos por chat" },
  { value: "email", label: "Correo", hint: "Te llega a tu email" },
];

type ChannelToggleProps = {
  value: ContactChannel;
  onChange: (channel: ContactChannel) => void;
};

export function ChannelToggle({ value, onChange }: ChannelToggleProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-tinta">¿Por dónde te contactamos?</span>
      <div role="radiogroup" aria-label="Canal de contacto" className="grid grid-cols-2 gap-3">
        {OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={`flex min-h-11 flex-col items-start gap-0.5 rounded-btn border p-3 text-left transition-colors ${
                selected ? "border-plano bg-reticula/40" : "border-reticula bg-white hover:border-tinta/30"
              }`}
            >
              <span className="font-semibold text-tinta">{option.label}</span>
              <span className="font-mono text-xs text-tinta/50">{option.hint}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
