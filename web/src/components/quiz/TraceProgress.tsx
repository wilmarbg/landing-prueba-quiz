// Elemento firma: la "línea de trazo" del plano técnico. Una línea recta con un
// nodo numerado (mono) por paso; el trazo azul se dibuja con stroke-dashoffset
// conforme se avanza. Los nodos de reto se numeran en casco.
type TraceProgressProps = {
  total: number;
  currentIndex: number;
  challengeIndices: number[];
  complete?: boolean;
};

const WIDTH = 320;
const HEIGHT = 44;
const PAD = 16;
const CENTER_Y = 18;

export function TraceProgress({ total, currentIndex, challengeIndices, complete = false }: TraceProgressProps) {
  const usableWidth = WIDTH - PAD * 2;
  const spacing = total > 1 ? usableWidth / (total - 1) : 0;
  const fraction = complete ? 1 : total > 1 ? currentIndex / (total - 1) : 0;
  const dashOffset = usableWidth * (1 - fraction);
  const nodes = Array.from({ length: total }, (_, index) => ({ index, x: PAD + index * spacing }));

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full"
      role="img"
      aria-label={`Paso ${Math.min(currentIndex + 1, total)} de ${total}`}
    >
      <line x1={PAD} y1={CENTER_Y} x2={WIDTH - PAD} y2={CENTER_Y} className="text-reticula" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      <line
        x1={PAD}
        y1={CENTER_Y}
        x2={WIDTH - PAD}
        y2={CENTER_Y}
        className="text-plano"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray={usableWidth}
        strokeDashoffset={dashOffset}
        style={{ transition: "stroke-dashoffset 300ms ease-out" }}
      />
      {nodes.map((node) => {
        const reached = complete || node.index <= currentIndex;
        const isCurrent = !complete && node.index === currentIndex;
        const isChallenge = challengeIndices.includes(node.index);
        return (
          <g key={node.index}>
            <line x1={node.x} y1={CENTER_Y - 6} x2={node.x} y2={CENTER_Y + 6} className="text-reticula" stroke="currentColor" strokeWidth={1} />
            <circle
              cx={node.x}
              cy={CENTER_Y}
              r={4}
              className={reached ? "text-plano" : "text-reticula"}
              fill={reached && !isCurrent ? "currentColor" : "white"}
              stroke="currentColor"
              strokeWidth={isCurrent ? 2 : 1.5}
            />
            <text
              x={node.x}
              y={HEIGHT - 4}
              textAnchor="middle"
              className={`font-mono ${isChallenge ? "text-casco" : "text-tinta/50"}`}
              fontSize={7}
              fill="currentColor"
            >
              {String(node.index + 1).padStart(2, "0")}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
