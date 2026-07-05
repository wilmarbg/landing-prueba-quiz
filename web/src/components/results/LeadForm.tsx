"use client";

import { Button } from "@/components/ui/Button";
import { ChannelToggle } from "./ChannelToggle";
import { CareerChips } from "./CareerChips";
import { LeadSuccess } from "./LeadSuccess";
import { useLeadForm, type LeadCareer } from "./useLeadForm";

// El acento casco es la única señal de atención disponible en la paleta (no hay
// rojo): se usa aquí para marcar campos con error sin caer en el drama.
function inputClass(hasError: boolean): string {
  const base =
    "min-h-11 w-full rounded-btn border bg-white px-3.5 py-2.5 text-base text-tinta placeholder:text-tinta/40 focus:border-plano";
  return `${base} ${hasError ? "border-casco" : "border-reticula"}`;
}

export function LeadForm({ careers }: { careers: LeadCareer[] }) {
  const { values, errors, status, banner, nameRef, contactRef, consentRef, sectionRef, setField, onSubmit } =
    useLeadForm(careers);

  if (status === "success") {
    const selected = careers.find((career) => career.code === values.careerInterest) ?? careers[0];
    const firstName = values.fullName.trim().split(/\s+/)[0];
    return (
      <section ref={sectionRef} id="recibir-info" className="scroll-mt-6">
        <LeadSuccess name={firstName} channel={values.contactChannel} careerShortName={selected.shortName} />
      </section>
    );
  }

  const isPhone = values.contactChannel === "whatsapp";

  return (
    <section
      ref={sectionRef}
      id="recibir-info"
      className="flex scroll-mt-6 flex-col gap-5 rounded-card border border-reticula bg-white p-6 shadow-plano"
    >
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-plano">Siguiente paso</p>
        <h2 className="font-display text-2xl font-bold text-tinta">¿Quieres que te acompañemos?</h2>
        <p className="text-sm leading-relaxed text-tinta/70">
          Te enviamos la información de tus carreras top y los pasos para inscribirte. Sin compromiso: tú decides si das
          el siguiente paso.
        </p>
      </div>

      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lead-name" className="text-sm font-medium text-tinta">
            ¿Cómo te llamas?
          </label>
          <input
            id="lead-name"
            ref={nameRef}
            type="text"
            autoComplete="name"
            value={values.fullName}
            onChange={(event) => setField("fullName", event.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "lead-name-error" : undefined}
            className={inputClass(Boolean(errors.fullName))}
          />
          {errors.fullName ? (
            <p id="lead-name-error" className="text-sm text-casco">
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <ChannelToggle value={values.contactChannel} onChange={(channel) => setField("contactChannel", channel)} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="lead-contact" className="text-sm font-medium text-tinta">
            {isPhone ? "Tu número de WhatsApp" : "Tu correo"}
          </label>
          <input
            id="lead-contact"
            ref={contactRef}
            type={isPhone ? "tel" : "email"}
            inputMode={isPhone ? "tel" : "email"}
            autoComplete={isPhone ? "tel" : "email"}
            placeholder={isPhone ? "5555 1234" : "nombre@correo.com"}
            value={values.contactValue}
            onChange={(event) => setField("contactValue", event.target.value)}
            aria-invalid={Boolean(errors.contactValue)}
            aria-describedby={errors.contactValue ? "lead-contact-error" : undefined}
            className={inputClass(Boolean(errors.contactValue))}
          />
          {isPhone ? <p className="font-mono text-xs text-tinta/50">+502 opcional</p> : null}
          {errors.contactValue ? (
            <p id="lead-contact-error" className="text-sm text-casco">
              {errors.contactValue}
            </p>
          ) : null}
        </div>

        <CareerChips careers={careers} value={values.careerInterest} onChange={(code) => setField("careerInterest", code)} />

        <div className="flex flex-col gap-1.5">
          <label className="flex items-start gap-3 text-sm leading-relaxed text-tinta/80">
            <input
              ref={consentRef}
              type="checkbox"
              checked={values.consent}
              onChange={(event) => setField("consent", event.target.checked)}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? "lead-consent-error" : undefined}
              className="mt-0.5 h-5 w-5 shrink-0 accent-plano"
            />
            <span>
              Acepto que Universidad Galileo use estos datos para contactarme con información sobre estas carreras y los
              pasos de inscripción. No se usarán para nada más.
            </span>
          </label>
          {errors.consent ? (
            <p id="lead-consent-error" className="text-sm text-casco">
              {errors.consent}
            </p>
          ) : null}
        </div>

        {/* Honeypot: oculto fuera de pantalla (no display:none). Siempre se envía. */}
        <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
          <label>
            No llenes este campo
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={(event) => setField("website", event.target.value)}
            />
          </label>
        </div>

        {banner ? (
          <div className="flex flex-col items-start gap-2 rounded-btn border border-casco/40 bg-casco/10 p-3 text-sm text-tinta">
            <p>
              {banner === "rate"
                ? "Demasiados intentos. Espera un momento y vuelve a intentarlo."
                : "No pudimos guardar tus datos. Inténtalo de nuevo."}
            </p>
            <button type="submit" className="font-mono text-xs uppercase tracking-widest text-plano underline">
              Reintentar
            </button>
          </div>
        ) : null}

        <Button type="submit" variant="cta" disabled={status === "submitting"} className="w-full sm:w-auto">
          {status === "submitting" ? "Enviando…" : "Enviarme mi información"}
        </Button>
      </form>
    </section>
  );
}
