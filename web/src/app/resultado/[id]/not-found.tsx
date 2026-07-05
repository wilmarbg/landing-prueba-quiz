import Link from "next/link";

// Mucha gente llegará por enlaces compartidos rotos o incompletos: la convertimos
// en entrada al test, no en un muro. CTA cálido a la landing (para que el funnel
// arranque con quiz_start).
export default function ResultNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col items-start justify-center gap-5 px-5 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-plano">Resultado no encontrado</p>
      <h1 className="font-display text-3xl font-extrabold leading-tight text-tinta">
        Ese enlace ya no lleva a ningún resultado
      </h1>
      <p className="text-base leading-relaxed text-tinta/70">
        Puede que el enlace esté incompleto o que ese resultado ya no exista. Lo bueno: hacer tu
        propio test toma cinco minutos.
      </p>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center justify-center rounded-btn bg-casco px-5 py-2.5 font-sans text-base font-semibold text-tinta transition-colors hover:bg-casco/90"
      >
        Hacer el test
      </Link>
    </main>
  );
}
