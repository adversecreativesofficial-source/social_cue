interface SvgProps {
  className?: string;
  occupied?: boolean;
}

export function BoardTableSvg({ className, occupied = false }: SvgProps) {
  const top = occupied
    ? 'var(--color-carrom-orange)'
    : 'color-mix(in srgb, var(--color-carrom-orange) 75%, var(--color-paper))';
  return (
    <svg viewBox="0 0 160 110" className={className} aria-hidden="true">
      <rect x={4} y={4} width={152} height={102} rx={10} fill="#7a4f30" />
      <rect x={14} y={14} width={132} height={82} rx={6} fill={top} />
      <circle
        cx={80}
        cy={55}
        r={26}
        fill="none"
        stroke="white"
        strokeOpacity={0.45}
        strokeWidth={1.2}
      />
      <circle cx={80} cy={55} r={4} fill="white" />
      {[
        [22, 22],
        [138, 22],
        [22, 88],
        [138, 88],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={5} fill="#2a1b0e" />
      ))}
    </svg>
  );
}
