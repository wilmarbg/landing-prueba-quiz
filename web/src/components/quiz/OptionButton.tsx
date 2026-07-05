// Tarjeta de opción táctil (≥44px). Sin seleccionar: borde retícula. Seleccionada:
// borde azul plano + marca de check. Focus visible lo da el estilo global.
type OptionButtonProps = {
  label: string;
  hint?: string;
  selected: boolean;
  disabled: boolean;
  onClick: () => void;
};

export function OptionButton({ label, hint, selected, disabled, onClick }: OptionButtonProps) {
  const base =
    "flex w-full min-h-11 items-center gap-3 rounded-btn border px-4 py-3 text-left transition-colors";
  const state = selected
    ? "border-plano bg-plano/5"
    : "border-reticula bg-white hover:border-plano/50";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`${base} ${state} disabled:cursor-default`}
    >
      <span
        className={`flex h-5 w-5 flex-none items-center justify-center rounded-full border text-plano ${
          selected ? "border-plano" : "border-reticula"
        }`}
      >
        {selected && (
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M3 8.5 6.5 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="flex-1">
        <span className="block font-sans text-base text-tinta">{label}</span>
        {hint ? <span className="mt-0.5 block text-sm text-tinta/60">{hint}</span> : null}
      </span>
    </button>
  );
}
