interface SplittableBoardSvgProps {
  className?: string;
  mode: 'split' | 'full';
  leftOccupied?: boolean;
  rightOccupied?: boolean;
}

export function SplittableBoardSvg({
  className,
  mode,
  leftOccupied = false,
  rightOccupied = false,
}: SplittableBoardSvgProps) {
  if (mode === 'full') {
    return (
      <svg viewBox="0 0 320 110" className={className} aria-hidden="true">
        <rect x={4} y={4} width={312} height={102} rx={10} fill="#7a4f30" />
        <rect
          x={14}
          y={14}
          width={292}
          height={82}
          rx={6}
          fill={
            leftOccupied || rightOccupied
              ? 'var(--color-carrom-orange)'
              : 'color-mix(in srgb, var(--color-carrom-orange) 75%, var(--color-paper))'
          }
        />
        <circle
          cx={160}
          cy={55}
          r={34}
          fill="none"
          stroke="white"
          strokeOpacity={0.45}
          strokeWidth={1.4}
        />
        <circle cx={160} cy={55} r={6} fill="white" />
      </svg>
    );
  }
  const leftTop = leftOccupied
    ? 'var(--color-carrom-orange)'
    : 'color-mix(in srgb, var(--color-carrom-orange) 75%, var(--color-paper))';
  const rightTop = rightOccupied
    ? 'var(--color-carrom-orange)'
    : 'color-mix(in srgb, var(--color-carrom-orange) 75%, var(--color-paper))';
  return (
    <svg viewBox="0 0 320 110" className={className} aria-hidden="true">
      <rect x={4} y={4} width={152} height={102} rx={10} fill="#7a4f30" />
      <rect x={14} y={14} width={132} height={82} rx={6} fill={leftTop} />
      <circle
        cx={80}
        cy={55}
        r={22}
        fill="none"
        stroke="white"
        strokeOpacity={0.45}
        strokeWidth={1.2}
      />

      <rect x={164} y={4} width={152} height={102} rx={10} fill="#7a4f30" />
      <rect x={174} y={14} width={132} height={82} rx={6} fill={rightTop} />
      <circle
        cx={240}
        cy={55}
        r={22}
        fill="none"
        stroke="white"
        strokeOpacity={0.45}
        strokeWidth={1.2}
      />
    </svg>
  );
}
