import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
  type User as FbUser,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';
import { userRoleSchema, type UserRole } from '@/lib/schemas';

export type AuthStatus =
  | { state: 'loading' }
  | { state: 'signed-out' }
  | { state: 'unauthorized'; email: string; reason: string }
  | { state: 'authed'; user: AuthedUser };

export interface AuthedUser {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
}

export interface UseAuthResult {
  status: AuthStatus;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

export function useAuth(): UseAuthResult {
  const [status, setStatus] = useState<AuthStatus>({ state: 'loading' });

  useEffect(() => {
    let unsubUser: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      unsubUser?.();
      unsubUser = undefined;

      if (!fbUser?.email) {
        setStatus({ state: 'signed-out' });
        return;
      }

      void provisionAndSubscribe(fbUser, setStatus).then((cleanup) => {
        unsubUser = cleanup;
      });
    });

    return () => {
      unsubAuth();
      unsubUser?.();
    };
  }, []);

  return {
    status,
    signIn: async () => {
      await signInWithPopup(auth, googleProvider);
    },
    signOut: async () => {
      await fbSignOut(auth);
    },
  };
}

function noop() {
  /* unsubscribe placeholder for early-exit paths */
}

async function provisionAndSubscribe(
  fbUser: FbUser,
  setStatus: (s: AuthStatus) => void,
): Promise<() => void> {
  const email = fbUser.email;
  if (!email) {
    setStatus({ state: 'signed-out' });
    return noop;
  }

  const userRef = doc(db, `users/${fbUser.uid}`);
  const existing = await getDoc(userRef);

  if (!existing.exists()) {
    try {
      await setDoc(userRef, {
        uid: fbUser.uid,
        email,
        displayName: fbUser.displayName ?? undefined,
        photoURL: fbUser.photoURL ?? undefined,
        role: 'staff',
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      const isPermissionDenied = err instanceof FirebaseError && err.code === 'permission-denied';
      await fbSignOut(auth);
      setStatus({
        state: 'unauthorized',
        email,
        reason: isPermissionDenied
          ? 'Your account is not on the staff list. Ask an admin to add you.'
          : 'Could not sign you in. Try again or contact an admin.',
      });
      return noop;
    }
  }

  return onSnapshot(
    userRef,
    (snap) => {
      const data = snap.data();
      const role = userRoleSchema.safeParse(data?.role);
      if (!role.success) {
        setStatus({
          state: 'unauthorized',
          email,
          reason: 'Your account is misconfigured. Contact an admin.',
        });
        return;
      }
      setStatus({
        state: 'authed',
        user: {
          uid: fbUser.uid,
          email,
          displayName: fbUser.displayName,
          photoURL: fbUser.photoURL,
          role: role.data,
        },
      });
    },
    () => {
      setStatus({
        state: 'unauthorized',
        email,
        reason: 'Lost access to your profile. Ask an admin to verify your account.',
      });
    },
  );
}
