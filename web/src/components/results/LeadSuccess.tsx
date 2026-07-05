import type { ContactChannel } from "@/types/lead";

// Estado terminal tras un envío exitoso: reemplaza al formulario en su lugar
// (sin redirect ni modal). Cierra el ciclo con calidez y recuerda que el
// resultado sigue vivo en el enlace.
const CHANNEL_LABEL: Record<ContactChannel, string> = { whatsapp: "WhatsApp", email: "correo" };

type LeadSuccessProps = {
  name: string;
  channel: ContactChannel;
  careerShortName: string;
};

export function LeadSuccess({ name, channel, careerShortName }: LeadSuccessProps) {
  return (
    <div className="flex flex-col gap-4 rounded-card border border-reticula bg-white p-6 shadow-plano">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-reticula/50 text-plano">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <h2 className="font-display text-2xl font-bold text-tinta">¡Listo, {name}!</h2>
      <p className="text-base leading-relaxed text-tinta/80">
        En breve te escribimos por {CHANNEL_LABEL[channel]} con la información de {careerShortName} y cómo son los pasos
        de inscripción.
      </p>
      <p className="text-sm leading-relaxed text-tinta/60">
        Mientras tanto, tu resultado queda en este mismo enlace: guárdalo o compártelo con quien quieras.
      </p>
    </div>
  );
}
