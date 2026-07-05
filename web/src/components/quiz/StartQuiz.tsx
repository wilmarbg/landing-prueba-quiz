"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { trackEvent } from "@/lib/analytics";
import { createSession } from "./quiz-api";

// CTA del landing + bootstrap de sesión. Al montar crea la sesión (page_view),
// así v_funnel mide visitas vs inicios. El CTA solo registra quiz_start y navega.
export function StartQuiz() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const sessionRef = useRef<Promise<boolean> | null>(null);

  useEffect(() => {
    if (sessionRef.current) return;
    const params = new URLSearchParams(window.location.search);
    sessionRef.current = createSession({
      logPageView: true,
      referrer: document.referrer || null,
      utmSource: params.get("utm_source"),
      utmMedium: params.get("utm_medium"),
      utmCampaign: params.get("utm_campaign"),
    });
  }, []);

  async function start(): Promise<void> {
    setLoading(true);
    if (sessionRef.current) await sessionRef.current; // asegura la cookie antes de /quiz
    trackEvent("quiz_start");
    router.push("/quiz");
  }

  return (
    <Button
      variant="cta"
      onClick={start}
      disabled={loading}
      aria-busy={loading}
      className="w-full sm:w-auto"
    >
      {loading ? "Abriendo…" : "Empezar (toma 5 min)"}
    </Button>
  );
}
