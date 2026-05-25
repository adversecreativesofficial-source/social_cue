import { useLazyMonths } from './useLazyMonths';
import { accountSchema, type Account } from '@/lib/schemas';

export function useAccounts() {
  return useLazyMonths<Account>({
    collectionPath: 'accounts',
    orderByField: 'businessDate',
    orderByDir: 'desc',
    parse: (id, data) => {
      const parsed = accountSchema.safeParse({ ...data, id });
      return parsed.success ? parsed.data : undefined;
    },
  });
}
