import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { sessionSchema, type Session } from '@/lib/schemas';

export interface UseSessionsResult {
  sessions: Map<string, Session>;
  error: string | null;
}

/**
 * Live map of stationId → active or stopped session. A station with no entry
 * in the map is idle.
 */
export function useSessions(): UseSessionsResult {
  const [sessions, setSessions] = useState<Map<string, Session>>(new Map());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return onSnapshot(
      collection(db, 'sessions'),
      (snap) => {
        const next = new Map<string, Session>();
        snap.forEach((d) => {
          const parsed = sessionSchema.safeParse({ ...d.data(), stationId: d.id });
          if (parsed.success) next.set(d.id, parsed.data);
        });
        setSessions(next);
        setError(null);
      },
      (err) => {
        console.error('[useSessions] subscription failed:', err);
        setError(err.message);
      },
    );
  }, []);

  return { sessions, error };
}
