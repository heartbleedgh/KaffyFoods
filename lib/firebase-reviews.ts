import { getApps, initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, setPersistence, browserSessionPersistence, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { collection, doc, getDocFromServer, getDocsFromServer, getFirestore, limit, orderBy, query, serverTimestamp, setDoc, updateDoc, deleteDoc, where, startAfter, type QueryDocumentSnapshot, type DocumentData } from 'firebase/firestore';
import { deleteObject, getDownloadURL, getMetadata, getStorage, ref, uploadBytesResumable } from 'firebase/storage';
import { type CustomerReview, type ReviewKind, reviewsEnabled, reviewConfig, validateReviewFile } from './reviews-config';

const APP_NAME = 'kaffy-customer-reviews';
const COLLECTION = 'customerReviews';
const MANAGERS = 'reviewManagers';
const mediaPath = (id: string) => 'customer-reviews/' + id + '/media';

function app() {
  if (!reviewsEnabled) throw new Error('Customer reviews have not been configured.');
  return getApps().find(item => item.name === APP_NAME) ?? initializeApp(reviewConfig, APP_NAME);
}
function db() { return getFirestore(app()); }
function storage() { return getStorage(app()); }
function auth() { return getAuth(app()); }

function readReview(snapshot: QueryDocumentSnapshot<DocumentData>): CustomerReview | null {
  const data = snapshot.data();
  if (!['whatsapp', 'video'].includes(data.kind) || typeof data.caption !== 'string' || typeof data.published !== 'boolean') return null;
  return { id: snapshot.id, kind: data.kind, caption: data.caption.slice(0, 120), published: data.published };
}
export async function hasPublishedReviews() {
  const snapshot = await getDocsFromServer(query(collection(db(), COLLECTION), where('published', '==', true), limit(1)));
  return !snapshot.empty;
}
export type ReviewsCursor = QueryDocumentSnapshot<DocumentData>;
export async function fetchPublishedReviews(cursor?: ReviewsCursor) {
  const perPage = 12;
  const constraints = [where('published', '==', true), orderBy('createdAt', 'desc'), ...(cursor ? [startAfter(cursor)] : []), limit(perPage)];
  const snapshot = await getDocsFromServer(query(collection(db(), COLLECTION), ...constraints));
  return {
    reviews: snapshot.docs.map(readReview).filter((r): r is CustomerReview => r !== null && r.published),
    cursor: snapshot.docs[snapshot.docs.length - 1],
    more: snapshot.size === perPage
  };
}

export async function getReviewMediaUrl(id: string) {
  return getDownloadURL(ref(storage(), mediaPath(id)));
}

export async function signInReviewManager(email: string, password: string) {
  const instance = auth();
  await setPersistence(instance, browserSessionPersistence);
  await signInWithEmailAndPassword(instance, email.trim(), password);
}
export function watchReviewManager(listener: (user: User | null) => void) {
  return onAuthStateChanged(auth(), listener);
}
export async function isReviewManager(uid: string) {
  const record = await getDocFromServer(doc(db(), MANAGERS, uid));
  return record.exists() && record.data().enabled === true;
}
export async function logoutReviewManager() {
  const instance = getApps().find(item => item.name === APP_NAME);
  if (instance) await signOut(getAuth(instance));
}
export async function fetchManagedReviews() {
  const snapshot = await getDocsFromServer(query(collection(db(), COLLECTION), orderBy('createdAt', 'desc')));
  return snapshot.docs.map(readReview).filter((r): r is CustomerReview => r !== null);
}

export async function uploadReview(
  file: File, kind: ReviewKind, caption: string, consentConfirmed: boolean,
  onProgress: (percent: number) => void,
) {
  const error = validateReviewFile(file, kind);
  if (error) throw new Error(error);
  if (!consentConfirmed) throw new Error('Confirm permission to share this review.');
  if (caption.trim().length > 120) throw new Error('Caption must be 120 characters or fewer.');
  const user = auth().currentUser;
  if (!user || !(await isReviewManager(user.uid))) throw new Error('A review manager account is required.');
  const record = doc(collection(db(), COLLECTION));
  const object = ref(storage(), mediaPath(record.id));
  // Keep the document unpublished until upload completes and the owner explicitly publishes.
  const task = uploadBytesResumable(object, file, { contentType: file.type, cacheControl: 'private, no-store' });
  await new Promise<void>((resolve, reject) => {
    task.on('state_changed', progress => onProgress(Math.round(progress.bytesTransferred / progress.totalBytes * 100)), reject, resolve);
  });
  try {
    await setDoc(record, {
      kind, caption: caption.trim(), published: false, consentConfirmed: true,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Clean up an uploaded file if creating its metadata failed.
    await deleteObject(object).catch(() => undefined);
    throw error;
  }
}

export async function changeReviewVisibility(review: CustomerReview, published: boolean) {
  if (published) await getMetadata(ref(storage(), mediaPath(review.id)));
  await updateDoc(doc(db(), COLLECTION, review.id), { published });
}
export async function removeReview(review: CustomerReview) {
  // Hide before deleting media; if deletion fails the review stays hidden.
  const record = doc(db(), COLLECTION, review.id);
  await updateDoc(record, { published: false });
  try {
    await deleteObject(ref(storage(), mediaPath(review.id)));
  } catch (error) {
    if ((error as { code?: string }).code !== 'storage/object-not-found') throw error;
  }
  await deleteDoc(record);
}
export async function updateReviewCaption(id: string, caption: string) {
  if (caption.trim().length > 120) throw new Error('Caption must be 120 characters or fewer.');
  await updateDoc(doc(db(), COLLECTION, id), { caption: caption.trim() });
}
