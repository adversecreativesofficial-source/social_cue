/**
 * Bootstrap the first admin for The Social Cue.
 *
 * Usage:
 *   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json \
 *     pnpm seed:admin user@example.com
 *
 * Idempotent: adds the email to settings/whitelist.emails and grants admin
 * role on the corresponding users/{uid} doc (looked up by email).
 */
import { cert, initializeApp, applicationDefault, getApps } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { readFileSync } from 'node:fs';
import process from 'node:process';

function loadCredential() {
  const path = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!path) return applicationDefault();
  const json = JSON.parse(readFileSync(path, 'utf-8')) as Record<string, unknown>;
  return cert(json);
}

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !email.includes('@')) {
    console.error('Usage: pnpm seed:admin <email>');
    process.exit(1);
  }

  if (getApps().length === 0) {
    initializeApp({ credential: loadCredential() });
  }

  const db = getFirestore();
  const auth = getAuth();

  const whitelistRef = db.doc('settings/whitelist');
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(whitelistRef);
    const emails = ((snap.data()?.emails as string[] | undefined) ?? []).map((e) =>
      e.toLowerCase(),
    );
    if (!emails.includes(email)) {
      tx.set(whitelistRef, { emails: FieldValue.arrayUnion(email) }, { merge: true });
    }
  });
  console.log(`whitelist: ${email} ensured`);

  let uid: string | null = null;
  try {
    const user = await auth.getUserByEmail(email);
    uid = user.uid;
  } catch {
    console.log(
      `users/${email}: no auth record yet — they must sign in once, then re-run this script.`,
    );
    return;
  }

  await db.doc(`users/${uid}`).set(
    {
      uid,
      email,
      role: 'admin',
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  console.log(`users/${uid}: role=admin set`);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
