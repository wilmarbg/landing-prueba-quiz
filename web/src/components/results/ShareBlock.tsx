"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { trackEvent } from "@/lib/analytics";

// Bloque de compartir (islote cliente): navigator.share en móvil; si no existe,
// enlace directo a WhatsApp. Botón de copiar con confirmación visual. Las labels
// llegan ya recortadas para que mensaje y preview de la metadata sean idénticos.
type ShareBlockProps = {
  labels: string[];
};

export function ShareBlock({ labels }: ShareBlockProps) {
  const [copied, setCopied] = useState(false);
  const careerList = `${labels[0]}, ${labels[1]} y ${labels[2]}`;
  const message = `Descubrí que mis ingenierías son ${careerList}. Haz el test:`;

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Descubre tu Ingeniería", text: message, url });
        trackEvent("result_shared", "native", { method: "native" });
      } catch {
        // El usuario canceló el diálogo nativo: no es un error.
      }
      return;
    }
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    trackEvent("result_shared", "whatsapp", { method: "whatsapp" });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      trackEvent("result_shared", "copy", { method: "copy" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sin permiso de portapapeles: silencioso, el botón de compartir sigue.
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-reticula bg-white p-6 shadow-plano">
      <h2 className="font-display text-xl font-bold text-tinta">¿Le puede servir a alguien más?</h2>
      <p className="text-sm text-tinta/70">Compártelo con quien esté por decidir qué estudiar.</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button variant="cta" onClick={share} className="w-full sm:w-auto">
          Compartir mi resultado
        </Button>
        <Button variant="ghost" onClick={copyLink} className="w-full sm:w-auto">
          {copied ? "¡Enlace copiado!" : "Copiar enlace"}
        </Button>
      </div>
    </section>
  );
}
