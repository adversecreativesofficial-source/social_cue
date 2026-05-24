import clsx from 'clsx';
import styles from './Logo.module.css';

interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

const STAMP_FILLS = [
  'var(--color-stamp-red)',
  'var(--color-stamp-yellow)',
  'var(--color-eight-ball)',
  'var(--color-carrom-orange)',
  'var(--color-controller-purple)',
  'color-mix(in srgb, var(--color-controller-purple) 30%, var(--color-paper))',
];

export function Logo({ size = 48, showWordmark = true, className }: LogoProps) {
  return (
    <div
      className={clsx(styles.logo, className)}
      style={{ ['--logo-size' as string]: `${size}px` }}
    >
      <svg
        viewBox="0 0 60 90"
        width={size}
        height={size * 1.5}
        aria-hidden="true"
        className={styles.stamps}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = col * 30 + 1;
          const y = row * 30 + 1;
          const fill = STAMP_FILLS[i]!;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect
                width={28}
                height={28}
                rx={4}
                fill={fill}
                opacity={0.18}
                stroke="currentColor"
                strokeOpacity={0.35}
                strokeDasharray="2 2"
                strokeWidth={0.6}
              />
              <Glyph index={i} />
            </g>
          );
        })}
      </svg>
      {showWordmark ? (
        <div className={styles.wordmark}>
          <span>THE</span>
          <span>SOCIAL</span>
          <span>CUE.</span>
        </div>
      ) : null}
    </div>
  );
}

function Glyph({ index }: { index: number }) {
  const cx = 14;
  const cy = 14;
  switch (index) {
    case 0:
      return (
        <g fill="currentColor">
          <rect
            x={6}
            y={6}
            width={16}
            height={16}
            rx={3}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
          />
          <circle cx={10} cy={10} r={1.4} />
          <circle cx={18} cy={10} r={1.4} />
          <circle cx={14} cy={14} r={1.4} />
          <circle cx={10} cy={18} r={1.4} />
          <circle cx={18} cy={18} r={1.4} />
        </g>
      );
    case 1:
      return (
        <g fill="none" stroke="currentColor" strokeWidth={1.4}>
          <rect x={6} y={7} width={12} height={14} rx={1.5} />
          <rect x={9} y={4} width={12} height={14} rx={1.5} />
        </g>
      );
    case 2:
      return (
        <g>
          <circle cx={cx} cy={cy} r={7} fill="currentColor" />
          <circle cx={cx} cy={cy} r={3} fill="var(--color-paper)" />
          <text
            x={cx}
            y={cy + 1.1}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="3.5"
            fontFamily="var(--font-display)"
            fontWeight="700"
            fill="currentColor"
          >
            8
          </text>
        </g>
      );
    case 3:
      return (
        <g fill="none" stroke="currentColor" strokeWidth={1.3}>
          <rect x={5} y={5} width={18} height={18} rx={2} />
          <circle cx={cx} cy={cy} r={6} />
          <circle cx={cx} cy={cy} r={1.4} fill="currentColor" />
          <circle cx={9} cy={9} r={1} fill="currentColor" />
          <circle cx={19} cy={9} r={1} fill="currentColor" />
          <circle cx={9} cy={19} r={1} fill="currentColor" />
          <circle cx={19} cy={19} r={1} fill="currentColor" />
        </g>
      );
    case 4:
      return (
        <g fill="none" stroke="currentColor" strokeWidth={1.3}>
          <path
            d="M6 12 q0 -4 4 -4 h8 q4 0 4 4 v4 q0 4 -4 4 q-2 0 -3 -2 h-2 q-1 2 -3 2 q-4 0 -4 -4 z"
            fill="currentColor"
            fillOpacity={0.85}
            stroke="none"
          />
          <circle cx={10} cy={13} r={0.9} fill="var(--color-paper)" />
          <circle cx={18} cy={13} r={0.9} fill="var(--color-paper)" />
        </g>
      );
    case 5:
      return (
        <g fill="none" stroke="currentColor" strokeWidth={1.3}>
          <rect x={5} y={7} width={18} height={12} rx={1.5} />
          <rect x={11} y={19} width={6} height={2} />
        </g>
      );
    default:
      return null;
  }
}
