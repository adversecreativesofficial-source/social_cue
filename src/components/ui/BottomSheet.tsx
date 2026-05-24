import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './BottomSheet.module.css';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  size?: 'auto' | 'large';
  className?: string;
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  size = 'auto',
  className,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === 'string' ? title : undefined}
    >
      <button type="button" className={styles.scrim} aria-label="Dismiss" onClick={onClose} />
      <div className={clsx(styles.sheet, styles[size], className)}>
        <div className={styles.handle} />
        {title ? (
          <header className={styles.header}>
            <h2 className={styles.title}>{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className={styles.close}>
              ×
            </button>
          </header>
        ) : null}
        <div className={styles.body}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}
