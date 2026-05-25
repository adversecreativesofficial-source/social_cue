import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { tableModesSchema, type TableMode } from '@/lib/schemas';

export interface UseTableModeResult {
  mode: TableMode;
  loading: boolean;
  setMode: (next: TableMode) => Promise<void>;
}

export function useTableMode(): UseTableModeResult {
  const [mode, setModeLocal] = useState<TableMode>('split');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onSnapshot(doc(db, 'settings/tableModes'), (snap) => {
      const parsed = tableModesSchema.safeParse(snap.data());
      if (parsed.success) setModeLocal(parsed.data.large);
      setLoading(false);
    });
  }, []);

  return {
    mode,
    loading,
    setMode: async (next: TableMode) => {
      await setDoc(doc(db, 'settings/tableModes'), { large: next });
    },
  };
}
