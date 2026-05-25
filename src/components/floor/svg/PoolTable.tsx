interface SvgProps {
  className?: string;
  occupied?: boolean;
}

export function PoolTableSvg({ className, occupied = false }: SvgProps) {
  const felt = occupied
    ? 'var(--color-felt-green)'
    : 'color-mix(in srgb, var(--color-felt-green) 80%, black)';
  return (
    <svg viewBox="0 0 200 110" className={className} aria-hidden="true">
      <rect x={4} y={4} width={192} height={102} rx={14} fill="#5a3d2a" />
      <rect x={12} y={12} width={176} height={86} rx={8} fill={felt} />
      {[
        [16, 16],
        [100, 14],
        [184, 16],
        [16, 94],
        [100, 96],
        [184, 94],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={5} fill="#1c1610" />
      ))}
      <line
        x1={100}
        y1={20}
        x2={100}
        y2={90}
        stroke="white"
        strokeOpacity={0.2}
        strokeWidth={0.8}
        strokeDasharray="3 3"
      />
      <circle cx={60} cy={55} r={4.5} fill="white" />
      <circle cx={140} cy={55} r={4.5} fill="var(--color-stamp-yellow)" />
      <circle cx={144} cy={55} r={4.5} fill="var(--color-stamp-red)" />
    </svg>
  );
}
