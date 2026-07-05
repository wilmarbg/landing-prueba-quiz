import { StartQuiz } from "@/components/quiz/StartQuiz";
import { CAREERS } from "@/config/careers";

// Landing: abre con la pregunta del estudiante (no marketing). Fondo de retícula
// (grid-plano en el body). Las 6 ingenierías se muestran como etiquetas mono
// discretas para dar contexto de qué puede salir.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col justify-center px-5 py-12">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-plano">
        Universidad Galileo · Orientación
      </p>
      <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-tinta sm:text-5xl">
        ¿Qué ingeniería va con tu forma de pensar?
      </h1>
      <p className="mt-5 text-lg text-tinta/75">
        En unos 5 minutos y 8 pasos descubres tus 3 ingenierías más afines y una ruta
        para prepararte. Gratis y sin registrarte.
      </p>

      <div className="mt-8">
        <StartQuiz />
      </div>

      <div className="mt-12">
        <p className="font-mono text-[11px] uppercase tracking-widest text-tinta/50">Ingenierías a las que puedes aplicar</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {CAREERS.map((career) => (
            <li
              key={career.code}
              className="rounded-btn border border-reticula bg-white px-3 py-1.5 font-mono text-xs text-tinta/70"
            >
              {career.shortName}
            </li>
          ))}
        </ul>
      </div>

      <footer className="mt-14 border-t border-reticula pt-5 text-sm text-tinta/55">
        Herramienta orientativa: te sugiere carreras según tus respuestas, no es una prueba
        de admisión. Más información en{" "}
        <a
          href="https://www.galileo.edu"
          target="_blank"
          rel="noopener noreferrer"
          className="text-plano underline-offset-2 hover:underline"
        >
          galileo.edu
        </a>
        .
      </footer>
    </main>
  );
}
