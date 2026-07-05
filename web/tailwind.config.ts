import type { Config } from "tailwindcss";

// Design tokens del sistema "Plano de ingeniero" (ver docs/design.md).
// Los nombres en español son intencionales: son el vocabulario canónico del
// diseño y se usan como clases (bg-papel, text-tinta, border-reticula...).
// Prohibido usar hex sueltos en componentes: todo color sale de estos tokens.
const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        papel: "#F5F7FA",
        tinta: "#0B1526",
        plano: "#2350F5",
        reticula: "#DCE6F5",
        casco: "#FF7A1C",
      },
      fontFamily: {
        // Cargadas con next/font en src/app/layout.tsx (self-hosted).
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        // 12px tarjetas, 8px botones (docs/design.md).
        card: "12px",
        btn: "8px",
      },
      boxShadow: {
        // Una sola sombra sutil en todo el sistema. Sin glow.
        plano: "0 1px 3px rgb(11 21 38 / 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
