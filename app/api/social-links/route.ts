import { NextResponse } from 'next/server';
import { firebaseConfig } from '@/lib/firebase-config';
import { EMPTY_SOCIAL_LINKS, parseSocialLinks } from '@/lib/social-links';

// Only the three intentionally public social profile links are read. Never
// return other settings or use privileged credentials in this endpoint.
export async function GET() {
  const { projectId, apiKey } = firebaseConfig;
  if (!projectId || !apiKey || !/^[a-z0-9-]+$/.test(projectId)) return NextResponse.json(EMPTY_SOCIAL_LINKS);
  try {
    const endpoint = new URL(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/publicSettings/socialLinks`);
    endpoint.searchParams.set('key', apiKey);
    const response = await fetch(endpoint, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    if (!response.ok) return NextResponse.json(EMPTY_SOCIAL_LINKS, { headers: { 'Cache-Control': 'public, s-maxage=30' } });
    const json = await response.json();
    return NextResponse.json(parseSocialLinks({
      tiktok: json.fields?.tiktok?.stringValue,
      instagram: json.fields?.instagram?.stringValue,
      facebook: json.fields?.facebook?.stringValue,
    }), { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' } });
  } catch {
    return NextResponse.json(EMPTY_SOCIAL_LINKS, { headers: { 'Cache-Control': 'no-store' } });
  }
}
