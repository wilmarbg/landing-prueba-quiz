"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";

// Islote mínimo: emite result_viewed UNA vez al montar y no renderiza nada.
// El resto de la pantalla permanece Server Component.
export function ResultViewTracker() {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackEvent("result_viewed");
  }, []);

  return null;
}
