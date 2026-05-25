import { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { userSchema, type User, type UserRole } from '@/lib/schemas';

export interface UseUsersResult {
  users: User[];
  loading: boolean;
  setRole: (uid: string, role: UserRole) => Promise<void>;
}

export function useUsers(): UseUsersResult {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onSnapshot(collection(db, 'users'), (snap) => {
      const next: User[] = [];
      snap.forEach((d) => {
        const parsed = userSchema.safeParse({ ...d.data(), uid: d.id });
        if (parsed.success) next.push(parsed.data);
      });
      next.sort((a, b) => a.email.localeCompare(b.email));
      setUsers(next);
      setLoading(false);
    });
  }, []);

  return {
    users,
    loading,
    setRole: async (uid: string, role: UserRole) => {
      await updateDoc(doc(db, 'users', uid), { role });
    },
  };
}
