import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { z } from "zod";
import { env } from "@/lib/env";
import { getResultDetail } from "@/lib/services/result-service";
import { shortCareerLabel } from "@/lib/short-label";
import { ResultViewTracker } from "@/components/results/ResultViewTracker";
import { ResultHeader } from "@/components/results/ResultHeader";
import { AffinityGauges } from "@/components/results/AffinityGauges";
import { CareerCard } from "@/components/results/CareerCard";
import { MathSection } from "@/components/results/MathSection";
import { PrepPlan } from "@/components/results/PrepPlan";
import { LeadForm } from "@/components/results/LeadForm";
import { ShareBlock } from "@/components/results/ShareBlock";
import { ResultFooter } from "@/components/results/ResultFooter";

// Memoiza la carga por request: generateMetadata y la página comparten UNA sola
// llamada. Sin esto, una fila legacy dispararía el backfill de IA dos veces.
// El id no-UUID se descarta antes de tocar la BD (evita error de tipo en Postgres).
const loadResult = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null;
  return getResultDetail(id);
});

export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await props.params;
  const detail = await loadResult(id);
  if (!detail) return { title: "Resultado no encontrado — Descubre tu Ingeniería" };

  const labels = detail.topCareers.map((entry) => shortCareerLabel(entry.career.shortName));
  const title = `Mis ingenierías: ${labels[0]}, ${labels[1]} y ${labels[2]}`;
  const description =
    "Hice el test de Universidad Galileo y estas son las ingenierías que van con mi forma de pensar. Haz el tuyo en 5 minutos.";
  const url = `${env.NEXT_PUBLIC_SITE_URL}/resultado/${id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", locale: "es_GT" },
  };
}

// Server Component: llama directo a getResultDetail (excepción de solo-lectura a
// la regla "pages hablan con app/api"; ver docs/architecture.md). El perfil viene
// SIEMPRE completo (IA o fallback); la UI no distingue el origen ni menciona IA.
export default async function ResultadoPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const detail = await loadResult(id);
  if (!detail) notFound();

  const labels = detail.topCareers.map((entry) => shortCareerLabel(entry.career.shortName));
  const leadCareers = detail.topCareers.map((entry) => ({
    code: entry.career.code,
    shortName: entry.career.shortName,
  }));

  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-12 px-5 py-12">
      <ResultViewTracker />
      <ResultHeader topCareer={detail.topCareers[0].career} intro={detail.profile.intro} />
      <AffinityGauges topCareers={detail.topCareers} scores={detail.scores} />
      <div className="flex flex-col gap-5">
        {detail.topCareers.map((entry, index) => (
          <CareerCard
            key={entry.career.code}
            career={entry.career}
            entry={detail.profile.careers[index]}
            rank={index + 1}
          />
        ))}
      </div>
      <MathSection section={detail.profile.mathSection} />
      <PrepPlan weeks={detail.profile.prepPlan} closing={detail.profile.closing} />
      <LeadForm careers={leadCareers} />
      <ShareBlock labels={labels} />
      <ResultFooter />
    </main>
  );
}
