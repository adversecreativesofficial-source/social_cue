import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { whitelistSchema } from '@/lib/schemas';

export interface UseWhitelistResult {
  emails: string[];
  loading: boolean;
  addEmail: (email: string) => Promise<void>;
  removeEmail: (email: string) => Promise<void>;
}

export function useWhitelist(): UseWhitelistResult {
  const [emails, setEmails] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onSnapshot(doc(db, 'settings/whitelist'), (snap) => {
      const parsed = whitelistSchema.safeParse(snap.data());
      setEmails(parsed.success ? parsed.data.emails : []);
      setLoading(false);
    });
  }, []);

  async function save(next: string[]) {
    await setDoc(doc(db, 'settings/whitelist'), { emails: next });
  }

  return {
    emails,
    loading,
    addEmail: async (email: string) => {
      const cleaned = email.trim().toLowerCase();
      if (!cleaned.includes('@')) throw new Error('Enter a valid email.');
      if (emails.map((e) => e.toLowerCase()).includes(cleaned)) return;
      await save([...emails, cleaned]);
    },
    removeEmail: async (email: string) => {
      await save(emails.filter((e) => e.toLowerCase() !== email.toLowerCase()));
    },
  };
}
