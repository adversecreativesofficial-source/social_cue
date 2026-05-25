import { useLazyMonths } from './useLazyMonths';
import { sessionLogSchema, type SessionLog } from '@/lib/schemas';

export function useSessionLog() {
  return useLazyMonths<SessionLog>({
    collectionPath: 'sessionLog',
    orderByField: 'startTime',
    orderByDir: 'desc',
    parse: (id, data) => {
      const parsed = sessionLogSchema.safeParse({ ...data, id });
      return parsed.success ? parsed.data : undefined;
    },
  });
}
