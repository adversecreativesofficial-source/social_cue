interface SvgProps {
  className?: string;
  occupied?: boolean;
}

export function Ps4RoomSvg({ className, occupied = false }: SvgProps) {
  const wall = occupied
    ? 'var(--color-controller-purple)'
    : 'color-mix(in srgb, var(--color-controller-purple) 30%, var(--color-paper))';
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden="true">
      <rect x={4} y={4} width={192} height={232} rx={18} fill={wall} />
      <rect x={20} y={20} width={160} height={70} rx={6} fill="#1b1a24" />
      <rect x={32} y={28} width={136} height={54} rx={3} fill="#0d0c12" />
      <circle cx={100} cy={55} r={6} fill="var(--color-stamp-yellow)" opacity={0.85} />

      <rect
        x={28}
        y={130}
        width={144}
        height={50}
        rx={10}
        fill="color-mix(in srgb, #1b1a24 70%, transparent)"
      />
      <circle cx={60} cy={155} r={5} fill="var(--color-stamp-red)" />
      <circle cx={75} cy={150} r={3.5} fill="var(--color-felt-green)" />
      <circle cx={88} cy={155} r={3.5} fill="var(--color-stamp-yellow)" />
      <circle cx={140} cy={155} r={3.5} fill="var(--color-controller-purple)" />

      <rect
        x={30}
        y={195}
        width={140}
        height={30}
        rx={6}
        fill="color-mix(in srgb, var(--color-paper) 25%, var(--color-controller-purple))"
      />
      <circle cx={50} cy={210} r={4} fill="var(--color-paper)" />
      <circle cx={150} cy={210} r={4} fill="var(--color-paper)" />
    </svg>
  );
}
