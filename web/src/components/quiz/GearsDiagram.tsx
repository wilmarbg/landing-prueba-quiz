// Diagrama presentacional del reto r1: tres engranajes en fila, estilo plano
// técnico (trazo 1.5px, tokens). ESTÁTICO a propósito: animar los engranajes
// vecinos revelaría la respuesta (hacia dónde gira el tercero) y animar solo el
// primero sería físicamente incoherente. La flecha marca el giro horario DADO.
const CENTER_Y = 46;
const TEETH_COUNT = 12;
const RADIUS_INNER = 24;
const RADIUS_OUTER = 30;
const HUB_RADIUS = 5;
const GEARS = [
  { cx: 50, label: "1", withArrow: true },
  { cx: 108, label: "2", withArrow: false },
  { cx: 166, label: "3", withArrow: false },
];

function toothLines(cx: number) {
  return Array.from({ length: TEETH_COUNT }, (_, index) => {
    const angle = (index / TEETH_COUNT) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x1: cx + RADIUS_INNER * cos,
      y1: CENTER_Y + RADIUS_INNER * sin,
      x2: cx + RADIUS_OUTER * cos,
      y2: CENTER_Y + RADIUS_OUTER * sin,
    };
  });
}

export function GearsDiagram() {
  return (
    <svg
      viewBox="0 0 216 100"
      className="mx-auto mt-5 w-full max-w-[280px]"
      role="img"
      aria-label="Tres engranajes conectados en fila; el primero gira en sentido horario."
    >
      <defs>
        <marker id="gear-arrow" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto">
          <path d="M0 0L7 3.5L0 7Z" className="fill-plano" />
        </marker>
      </defs>

      {GEARS.map((gear) => (
        <g key={gear.label}>
          {toothLines(gear.cx).map((tooth, index) => (
            <line
              key={index}
              x1={tooth.x1}
              y1={tooth.y1}
              x2={tooth.x2}
              y2={tooth.y2}
              className="text-tinta"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          ))}
          <circle cx={gear.cx} cy={CENTER_Y} r={RADIUS_INNER} className="text-tinta" stroke="currentColor" strokeWidth={1.5} fill="none" />
          <circle cx={gear.cx} cy={CENTER_Y} r={HUB_RADIUS} className="text-plano" fill="currentColor" />
          <text x={gear.cx} y={CENTER_Y + RADIUS_OUTER + 12} textAnchor="middle" className="fill-tinta font-mono" fontSize={9}>
            {gear.label}
          </text>
        </g>
      ))}

      {/* Flecha de giro horario sobre el primer engranaje (el dato del enunciado). */}
      <text x={50} y={9} textAnchor="middle" className="fill-plano font-mono" fontSize={7}>
        horario
      </text>
      <path
        d="M22.4 22.9 A 36 36 0 0 1 83.8 33.7"
        className="text-plano"
        stroke="currentColor"
        strokeWidth={1.5}
        fill="none"
        markerEnd="url(#gear-arrow)"
      />
    </svg>
  );
}
