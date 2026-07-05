import type { Metadata } from "next";
import { Archivo, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

// 3 roles tipográficos (docs/design.md). next/font los auto-hospeda: sin
// requests a Google desde el navegador, por eso la CSP no abre esos dominios.
const display = Archivo({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
});

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Descubre tu Ingeniería — Universidad Galileo",
  description:
    "Un test corto que te dice qué ingeniería de Universidad Galileo va con tu forma de pensar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full`}
    >
      <body className="grid-plano flex min-h-full flex-col">{children}</body>
    </html>
  );
}
