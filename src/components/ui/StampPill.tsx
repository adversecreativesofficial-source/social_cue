import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './StampPill.module.css';

type Tone = 'neutral' | 'available' | 'occupied' | 'billing' | 'info';

interface StampPillProps {
  tone?: Tone;
  monogram?: string;
  children: ReactNode;
  className?: string;
}

export function StampPill({ tone = 'neutral', monogram, children, className }: StampPillProps) {
  return (
    <span className={clsx(styles.pill, styles[tone], className)}>
      {monogram ? <span className={styles.monogram}>{monogram}</span> : null}
      <span className={styles.label}>{children}</span>
    </span>
  );
}
