import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import styles from './StampCard.module.css';

type Accent = 'red' | 'yellow' | 'green' | 'orange' | 'purple' | 'ink' | 'paper';

interface StampCardProps extends HTMLAttributes<HTMLDivElement> {
  accent?: Accent;
  interactive?: boolean;
  padded?: boolean;
  children: ReactNode;
}

export function StampCard({
  accent = 'paper',
  interactive = false,
  padded = true,
  className,
  children,
  ...rest
}: StampCardProps) {
  return (
    <div
      className={clsx(
        styles.card,
        styles[`accent-${accent}`],
        interactive && styles.interactive,
        padded && styles.padded,
        className,
      )}
      {...rest}
    >
      <div className={styles.inner}>{children}</div>
    </div>
  );
}
