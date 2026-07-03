import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

if (typeof window !== 'undefined') {
  throw new Error('lib/config/firebase-admin.ts must only be imported from server-side code (API routes).');
}

function buildCredential() {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const rawKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;

  if (!projectId || !clientEmail || !rawKey) {
    return null;
  }

  // .env files can't hold real newlines, so the key is stored with literal
  // "\n" sequences that need to be converted back.
  const privateKey = rawKey.replace(/\\n/g, '\n');

  return cert({ projectId, clientEmail, privateKey });
}

let cachedApp: App | null = null;

function getAdminApp(): App | null {
  if (cachedApp) return cachedApp;
  if (getApps().length > 0) {
    cachedApp = getApps()[0];
    return cachedApp;
  }
  const credential = buildCredential();
  if (!credential) return null;
  cachedApp = initializeApp({ credential });
  return cachedApp;
}

/**
 * Returns a Firestore instance authenticated with the Admin SDK, or null if
 * FIREBASE_ADMIN_* env vars aren't configured. Callers must handle the null
 * case (e.g. reject the request with a clear "server not configured" error)
 * rather than silently no-op'ing, since that's exactly the bug that made the
 * original /api/burn route never persist anything.
 */
export function getAdminDb(): Firestore | null {
  const app = getAdminApp();
  if (!app) return null;
  return getFirestore(app);
}
