import { useState } from 'react';
import { Button } from '@/components/ui';
import { canFlipTo } from '@/lib/tableMode';
import { useTableMode } from '@/hooks/useTableMode';
import { useAuthContext } from '@/auth/useAuthContext';
import { describeFirestoreError } from '@/lib/firestoreErrors';
import type { Session } from '@/lib/schemas';
import styles from './TableModeSwitch.module.css';

interface TableModeSwitchProps {
  sessions: Map<string, Session>;
}

export function TableModeSwitch({ sessions }: TableModeSwitchProps) {
  const auth = useAuthContext();
  const { mode, setMode } = useTableMode();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signedIn = auth.status.state === 'authed';
  const target = mode === 'split' ? 'full' : 'split';
  const activeIds = [...sessions.keys()];
  const guard = canFlipTo(target, activeIds);
  const disabled = !signedIn || !guard.ok || busy;

  async function flip() {
    setError(null);
    setBusy(true);
    try {
      await setMode(target);
    } catch (err) {
      setError(
        err instanceof Error
          ? describeFirestoreError(err.message)
          : 'Could not change the table mode.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.label}>
        <strong>Board 1</strong>
        <span className={styles.modeTag}>{mode === 'split' ? '2 halves' : 'one full table'}</span>
      </div>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => void flip()}
        disabled={disabled}
        title={guard.ok ? undefined : guard.reason}
      >
        {busy ? 'Switching…' : target === 'full' ? 'Merge to full' : 'Split into halves'}
      </Button>
      {!guard.ok ? (
        <p className={styles.hint} role="status">
          {guard.reason}
        </p>
      ) : null}
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
