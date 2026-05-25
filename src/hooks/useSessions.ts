import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { sessionSchema, type Session } from '@/lib/schemas';

/**
 * Live map of stationId → active or stopped session. A station with no entry
 * in the map is idle.
 */
export function useSessions(): Map<string, Session> {
  const [sessions, setSessions] = useState<Map<string, Session>>(new Map());

  useEffect(() => {
    return onSnapshot(collection(db, 'sessions'), (snap) => {
      const next = new Map<string, Session>();
      snap.forEach((d) => {
        const parsed = sessionSchema.safeParse({ ...d.data(), stationId: d.id });
        if (parsed.success) next.set(d.id, parsed.data);
      });
      setSessions(next);
    });
  }, []);

  return sessions;
}
