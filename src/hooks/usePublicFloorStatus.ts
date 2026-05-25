import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { floorStatusSchema, type FloorStatus } from '@/lib/schemas';

export interface UsePublicFloorStatusResult {
  status: FloorStatus | null;
  loading: boolean;
  error: string | null;
}

export function usePublicFloorStatus(): UsePublicFloorStatusResult {
  const [status, setStatus] = useState<FloorStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return onSnapshot(
      doc(db, 'public/floorStatus'),
      (snap) => {
        const parsed = floorStatusSchema.safeParse(snap.data());
        setStatus(parsed.success ? parsed.data : null);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );
  }, []);

  return { status, loading, error };
}
