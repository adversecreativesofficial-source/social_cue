import { useCallback, useEffect, useRef, useState } from 'react';
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { format, subMonths } from 'date-fns';
import { db } from '@/lib/firebase';
import { businessMonth } from '@/lib/businessDay';

export interface UseLazyMonthsResult<T> {
  /** Concatenated rows across every loaded month, in the order each subscription delivers them. */
  rows: T[];
  /** Months currently subscribed, oldest to newest. */
  loadedMonths: string[];
  loadOlder: () => void;
  hasMore: boolean;
  loading: boolean;
}

export interface UseLazyMonthsOptions<T> {
  collectionPath: string;
  /** Field used to filter rows to a single business month (e.g. 'businessMonth'). */
  monthField?: string;
  /** Ordering inside each month's query. */
  orderByField: string;
  orderByDir?: 'asc' | 'desc';
  extraConstraints?: QueryConstraint[];
  /** Validator / parser. Return undefined for rows that should be filtered out. */
  parse: (id: string, data: Record<string, unknown>) => T | undefined;
  /** How far back you're willing to scroll. Defaults to 24 months. */
  maxMonths?: number;
}

/**
 * Subscribes one Firestore listener per business month, oldest paginated on
 * demand. Used by the session log and the accounts ledger — both follow the
 * same pattern.
 */
export function useLazyMonths<T>({
  collectionPath,
  monthField = 'businessMonth',
  orderByField,
  orderByDir = 'desc',
  extraConstraints,
  parse,
  maxMonths = 24,
}: UseLazyMonthsOptions<T>): UseLazyMonthsResult<T> {
  const [activeMonths, setActiveMonths] = useState<string[]>(() => [businessMonth(new Date())]);
  const [byMonth, setByMonth] = useState<Map<string, T[]>>(() => new Map());
  const [loading, setLoading] = useState(true);
  const parseRef = useRef(parse);
  parseRef.current = parse;

  useEffect(() => {
    const unsubs: (() => void)[] = [];
    setLoading(true);
    let pendingFirstSnapshots = activeMonths.length;

    for (const month of activeMonths) {
      const col = collection(db, collectionPath);
      const q = query(
        col,
        where(monthField, '==', month),
        orderBy(orderByField, orderByDir),
        ...(extraConstraints ?? []),
      );
      const unsub = onSnapshot(q, (snap) => {
        const rows: T[] = [];
        snap.forEach((d: QueryDocumentSnapshot) => {
          const parsed = parseRef.current(d.id, d.data());
          if (parsed) rows.push(parsed);
        });
        setByMonth((prev) => {
          const next = new Map(prev);
          next.set(month, rows);
          return next;
        });
        pendingFirstSnapshots = Math.max(0, pendingFirstSnapshots - 1);
        if (pendingFirstSnapshots === 0) setLoading(false);
      });
      unsubs.push(unsub);
    }
    return () => {
      unsubs.forEach((u) => {
        u();
      });
    };
  }, [activeMonths, collectionPath, monthField, orderByField, orderByDir, extraConstraints]);

  const rows = activeMonths.flatMap((m) => byMonth.get(m) ?? []);
  const earliest = activeMonths[activeMonths.length - 1] ?? businessMonth(new Date());
  const hasMore = activeMonths.length < maxMonths;

  const loadOlder = useCallback(() => {
    setActiveMonths((curr) => {
      if (curr.length >= maxMonths) return curr;
      const oldest = curr[curr.length - 1] ?? businessMonth(new Date());
      const [y, m] = oldest.split('-').map(Number);
      if (!y || !m) return curr;
      const previous = format(subMonths(new Date(y, m - 1, 15), 1), 'yyyy-MM');
      if (curr.includes(previous)) return curr;
      return [...curr, previous];
    });
  }, [maxMonths]);

  return { rows, loadedMonths: activeMonths, loadOlder, hasMore, loading };
  // earliest is exported via loadedMonths for callers that need it
  void earliest;
}
