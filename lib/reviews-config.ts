// Enabled only after the Firebase services and review-specific rules are verified.
export const reviewConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const reviewsConfigured = Boolean(
  reviewConfig.apiKey && reviewConfig.authDomain && reviewConfig.projectId &&
  reviewConfig.storageBucket && reviewConfig.appId
);
export const reviewsEnabled = reviewsConfigured &&
  process.env.NEXT_PUBLIC_KAFFY_REVIEWS_ENABLED === 'true';

export type ReviewKind = 'whatsapp' | 'video';
export interface CustomerReview {
  id: string;
  kind: ReviewKind;
  caption: string;
  published: boolean;
}
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const videoTypes = ['video/mp4', 'video/webm'];

export function validateReviewFile(file: Pick<File, 'type' | 'size'>, kind: ReviewKind): string | null {
  const types = kind === 'whatsapp' ? imageTypes : videoTypes;
  const maximum = kind === 'whatsapp' ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (!types.includes(file.type)) return kind === 'whatsapp'
    ? 'Choose a JPG, PNG or WebP screenshot.'
    : 'Choose an MP4 or WebM video.';
  if (file.size <= 0) return 'The file is empty.';
  if (file.size > maximum) return kind === 'whatsapp'
    ? 'Screenshots must be 8 MB or smaller.'
    : 'Videos must be 50 MB or smaller.';
  return null;
}
