/**
 * Maps raw Firestore error messages to something a lounge operator can act on.
 * Most often this surfaces "permission-denied" as a whitelist hint, which is
 * the #1 cause of bewilderment after a fresh deploy.
 */
export function describeFirestoreError(message: string): string {
  if (/permission/i.test(message) || /Missing or insufficient/i.test(message)) {
    return 'Your account is not authorized for this data. Ask an admin to add your email to the whitelist (Admin → Allowed emails).';
  }
  if (/failed-precondition.*index/i.test(message)) {
    return 'A query needs a Firestore index that does not exist yet. Check the browser console for the link to create it.';
  }
  if (/unavailable/i.test(message)) {
    return 'Lost connection to Firestore. Changes will sync when you are back online.';
  }
  return message;
}
