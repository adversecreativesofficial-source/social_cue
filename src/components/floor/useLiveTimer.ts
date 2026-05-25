import { useEffect, useState } from 'react';

/**
 * Returns the live elapsed seconds since `startMs`, updating every second
 * while `running` is true. Returns 0 when startMs is null.
 */
export function useLiveTimer(startMs: number | null, running: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);

  if (startMs == null) return 0;
  return Math.max(0, Math.floor((now - startMs) / 1000));
}
