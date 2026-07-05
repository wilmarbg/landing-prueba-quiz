import Link from "next/link";

// Cierre orientativo: aclara que la herramienta no sustituye asesoría académica y
// deja dos salidas — la universidad y rehacer el test (sin borrar nada).
export function ResultFooter() {
  return (
    <footer className="flex flex-col gap-3 border-t border-reticula pt-6 text-sm text-tinta/50">
      <p>Esta herramienta es orientativa y no sustituye la asesoría académica de la universidad.</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <a
          href="https://www.galileo.edu/"
          target="_blank"
          rel="noreferrer noopener"
          className="font-mono text-xs uppercase tracking-widest text-plano hover:underline"
        >
          galileo.edu
        </a>
        <Link
          href="/"
          className="font-mono text-xs uppercase tracking-widest text-tinta/50 transition-colors hover:text-plano"
        >
          Volver a hacer el test
        </Link>
      </div>
    </footer>
  );
}
