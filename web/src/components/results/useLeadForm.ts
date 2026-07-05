"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { leadSubmitSchema } from "@/lib/validation/lead";
import { trackEvent } from "@/lib/analytics";
import type { ContactChannel } from "@/types/lead";
import type { CareerCode } from "@/types/quiz";

export type LeadCareer = { code: CareerCode; shortName: string };

type FieldName = "fullName" | "contactValue" | "consent";

type LeadValues = {
  fullName: string;
  contactChannel: ContactChannel;
  contactValue: string;
  careerInterest: CareerCode;
  consent: boolean;
  website: string; // honeypot
};

type LeadStatus = "editing" | "submitting" | "success";
type Banner = null | "rate" | "generic";

// Mensajes amables por campo (el de contacto depende del canal). Se usan al
// mapear los issues de zod, no los mensajes técnicos del esquema.
function messageFor(field: FieldName, channel: ContactChannel): string {
  if (field === "fullName") return "Escribe tu nombre para saber cómo llamarte.";
  if (field === "consent") return "Necesitamos tu permiso para poder escribirte.";
  return channel === "whatsapp"
    ? "Tu número debe tener 8 dígitos (ej. 5555 1234)."
    : "Escribe un correo válido, como nombre@correo.com.";
}

export function useLeadForm(careers: LeadCareer[]) {
  const [values, setValues] = useState<LeadValues>({
    fullName: "",
    contactChannel: "whatsapp", // canal dominante en GT
    contactValue: "",
    careerInterest: careers[0].code, // la #1 preseleccionada
    consent: false,
    website: "",
  });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [status, setStatus] = useState<LeadStatus>("editing");
  const [banner, setBanner] = useState<Banner>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const viewedRef = useRef(false);

  // lead_form_viewed: una sola vez cuando el bloque entra al viewport. Separa
  // "vio el formulario" de "vio la página" (base del pct de conversión).
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || viewedRef.current) return;

    if (!("IntersectionObserver" in window)) {
      viewedRef.current = true;
      trackEvent("lead_form_viewed");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || viewedRef.current) return;
        viewedRef.current = true;
        trackEvent("lead_form_viewed");
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function setField<K extends keyof LeadValues>(key: K, value: LeadValues[K]): void {
    setValues((prev) => ({ ...prev, [key]: value }));
    // Al editar un campo con error, limpio SOLO su error (no revalido al vuelo).
    if (key === "fullName" || key === "contactValue" || key === "consent") {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    // Cambiar de canal invalida el error del contacto anterior.
    if (key === "contactChannel") setErrors((prev) => ({ ...prev, contactValue: undefined }));
  }

  function focusFirstError(next: Partial<Record<FieldName, string>>): void {
    if (next.fullName) return nameRef.current?.focus();
    if (next.contactValue) return contactRef.current?.focus();
    if (next.consent) return consentRef.current?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (status === "submitting") return;

    const payload = { ...values, fullName: values.fullName.trim() };
    const parsed = leadSubmitSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if ((field === "fullName" || field === "contactValue" || field === "consent") && !next[field]) {
          next[field] = messageFor(field, payload.contactChannel);
        }
      }
      setErrors(next);
      focusFirstError(next);
      return;
    }

    setStatus("submitting");
    setBanner(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        credentials: "same-origin",
      });
      if (res.ok) {
        setStatus("success");
        return;
      }
      setStatus("editing");
      setBanner(res.status === 429 ? "rate" : "generic");
    } catch {
      setStatus("editing");
      setBanner("generic");
    }
  }

  return { values, errors, status, banner, nameRef, contactRef, consentRef, sectionRef, setField, onSubmit };
}
