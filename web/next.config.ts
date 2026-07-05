import type { NextConfig } from "next";

// CSP básica. Las fuentes se auto-hospedan con next/font (mismo origen), así que
// no se abren dominios de Google. 'unsafe-inline'/'unsafe-eval' son necesarios
// por el runtime de Next (estilos inyectados y HMR en dev); se endurecerán con
// nonces cuando exista el middleware de la fase de features.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  // Necesario para la imagen Docker mínima de la fase final (docs/security.md #22).
  output: "standalone",
  // Oculta el indicador de desarrollo de Next (el botón "N" con Route/Bundler).
  // Solo aparecía en `next dev`, nunca en producción; se desactiva para que no
  // moleste al probar la experiencia.
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
