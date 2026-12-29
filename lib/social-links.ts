export type SocialPlatform = 'tiktok' | 'instagram' | 'facebook';
export type SocialLinks = Record<SocialPlatform, string>;
export const EMPTY_SOCIAL_LINKS: SocialLinks = { tiktok: '', instagram: '', facebook: '' };
export const SOCIAL_PLATFORMS = [
  { key: 'tiktok', label: 'TikTok', example: 'https://www.tiktok.com/@yourbusiness' },
  { key: 'instagram', label: 'Instagram', example: 'https://www.instagram.com/yourbusiness/' },
  { key: 'facebook', label: 'Facebook', example: 'https://www.facebook.com/yourbusiness' },
] as const;

const hosts: Record<SocialPlatform, string[]> = {
  tiktok: ['tiktok.com', 'www.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
  instagram: ['instagram.com', 'www.instagram.com'],
  facebook: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.com', 'www.fb.com', 'fb.me'],
};

export function normalizeSocialLink(platform: SocialPlatform, input: string): string | null {
  const value = input.trim();
  if (!value) return '';
  if (value.length > 500) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || !hosts[platform].includes(url.hostname) || url.pathname.length < 2) return null;
    url.hash = '';
    return url.href.length <= 500 ? url.href : null;
  } catch { return null; }
}
export function parseSocialLinks(value: unknown): SocialLinks {
  const links = { ...EMPTY_SOCIAL_LINKS };
  if (typeof value !== 'object' || !value) return links;
  const input = value as Record<string, unknown>;
  for (const { key } of SOCIAL_PLATFORMS) {
    if (typeof input[key] === 'string') links[key] = normalizeSocialLink(key, input[key]) || '';
  }
  return links;
}
