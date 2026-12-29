import { getApps, initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, setPersistence, browserSessionPersistence, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getFirestore, onSnapshot, getDocFromServer, setDoc } from 'firebase/firestore';
import { firebaseConfig, adminAuthConfigured } from './firebase-config';
import { EMPTY_SOCIAL_LINKS, SOCIAL_PLATFORMS, normalizeSocialLink, parseSocialLinks, type SocialLinks } from './social-links';
import { getEnabledAdminRole, type AdminAccess } from './admin-access';

const APP_NAME = 'kaffy-store-admin';

function app() {
  if (!adminAuthConfigured) throw new Error('Firebase Authentication has not been configured.');
  return getApps().find(candidate => candidate.name === APP_NAME) ?? initializeApp(firebaseConfig, APP_NAME);
}
function auth() { return getAuth(app()); }

export async function signInAdmin(email: string, password: string) {
  const instance = auth();
  await setPersistence(instance, browserSessionPersistence);
  await signInWithEmailAndPassword(instance, email.trim(), password);
}

export async function signOutAdmin() {
  const instance = getApps().find(candidate => candidate.name === APP_NAME);
  if (instance) await signOut(getAuth(instance));
}

/**
 * Read only the signed-in user's own admins/{uid} record. Never authorize from
 * localStorage, decoded client data, a cached Firestore snapshot, or a query
 * parameter. Observe role changes so revocation closes the dashboard.
 */
export function watchAdminAccess(listener: (access: AdminAccess) => void): () => void {
  let alive = true;
  let sequence = 0;
  let stopRole: undefined | (() => void);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function clearTimer() {
    if (timer) clearTimeout(timer);
    timer = undefined;
  }
  function publish(access: AdminAccess, version: number) {
    if (alive && sequence === version) listener(access);
  }
  function waitForServer(version: number) {
    clearTimer();
    publish({ status: 'checking' }, version);
    timer = setTimeout(() => publish({
      status: 'unavailable',
      reason: 'Could not verify administrator access. Check your connection and try again.',
    }, version), 12000);
  }

  waitForServer(0);
  let stopAuth: () => void;
  try {
    stopAuth = onAuthStateChanged(auth(), user => {
      const version = ++sequence;
      clearTimer();
      stopRole?.();
      stopRole = undefined;
      if (!user) {
        publish({ status: 'signed-out' }, version);
        return;
      }

      waitForServer(version);
      try {
        const roleRef = doc(getFirestore(app()), 'admins', user.uid);
        stopRole = onSnapshot(roleRef, { includeMetadataChanges: true }, snapshot => {
          if (!alive || sequence !== version) return;
          if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) {
            waitForServer(version);
            return;
          }
          clearTimer();
          const role = snapshot.exists() ? getEnabledAdminRole(snapshot.data()) : null;
          publish(role ? { status: 'ready', role } : { status: 'denied' }, version);
        }, error => {
          if (!alive || sequence !== version) return;
          clearTimer();
          publish({
            status: 'unavailable',
            reason: error.code === 'permission-denied'
              ? 'Administrator access could not be verified. Check the admins document and Firestore rules.'
              : 'Could not connect to Firestore. Check your connection and try again.',
          }, version);
        });
      } catch {
        clearTimer();
        publish({ status: 'unavailable', reason: 'Failed to connect to the administrator record. Check the Firebase configuration.' }, version);
      }
    }, () => {
      clearTimer();
      publish({ status: 'unavailable', reason: 'Could not verify your Firebase sign-in. Please try again.' }, sequence);
    });
  } catch (error) {
    clearTimer();
    throw error;
  }

  return () => {
    alive = false;
    ++sequence;
    clearTimer();
    stopRole?.();
    stopAuth();
  };
}


export async function readManagedSocialLinks(): Promise<SocialLinks> {
  const snapshot = await getDocFromServer(doc(getFirestore(app()), 'publicSettings', 'socialLinks'));
  return snapshot.exists() ? parseSocialLinks(snapshot.data()) : { ...EMPTY_SOCIAL_LINKS };
}

export async function publishSocialLinks(links: SocialLinks): Promise<SocialLinks> {
  if (!auth().currentUser) throw new Error('Sign in as an administrator first.');
  const clean = { ...EMPTY_SOCIAL_LINKS };
  for (const { key, label } of SOCIAL_PLATFORMS) {
    const url = normalizeSocialLink(key, links[key]);
    if (url === null) throw new Error(`Enter a valid HTTPS ${label} profile or page link.`);
    clean[key] = url;
  }
  const reference = doc(getFirestore(app()), 'publicSettings', 'socialLinks');
  await setDoc(reference, clean);
  const saved = await getDocFromServer(reference);
  if (!saved.exists()) throw new Error('Could not verify the published links.');
  return parseSocialLinks(saved.data());
}
