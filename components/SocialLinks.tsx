'use client';
import { useEffect, useState } from 'react';
import { EMPTY_SOCIAL_LINKS, parseSocialLinks, SOCIAL_PLATFORMS, type SocialPlatform, type SocialLinks as SocialLinkValues } from '@/lib/social-links';

function SocialLogo({ platform }: { platform: SocialPlatform }) {
  // Recognisable monochrome platform marks, with accessible names on the links.
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    {platform === 'facebook' && <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.5-3.88 3.78-3.88 1.1 0 2.24.2 2.24.2v2.46H15.2c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />}
    {platform === 'instagram' && <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2.1"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="2.1"/><circle cx="17.5" cy="6.6" r="1.15"/></>}
    {platform === 'tiktok' && <path d="M14.4 2h3.2c.2 2.5 1.7 4.1 4.4 4.6v3.3a8.5 8.5 0 0 1-4.4-1.4v6.6A6.2 6.2 0 1 1 11 9v3.3a3 3 0 1 0 3.4 2.9V2Z"/>}
  </svg>;
}

let cached: { links: SocialLinkValues; at: number } | undefined;
let pending: Promise<SocialLinkValues> | undefined;
function loadLinks() {
  if (cached && Date.now() - cached.at < 60000) return Promise.resolve(cached.links);
  if (!pending) pending = fetch('/api/social-links').then(response => {
    if (!response.ok) throw new Error('Social links unavailable');
    return response.json();
  }).then(parseSocialLinks).then(links => {
    cached = { links, at: Date.now() };
    return links;
  }).catch(() => ({ ...EMPTY_SOCIAL_LINKS })).finally(() => { pending = undefined; });
  return pending;
}

export function SocialLinks({ variant = 'footer' }: { variant?: 'footer' | 'menu' } = {}) {
  const [links, setLinks] = useState<SocialLinkValues>(EMPTY_SOCIAL_LINKS);
  useEffect(() => {
    let active = true;
    loadLinks().then(links => { if (active) setLinks(links); });
    return () => { active = false; };
  }, []);
  const visible = SOCIAL_PLATFORMS.filter(({ key }) => Boolean(links[key]));
  if (!visible.length) return null;
  return <nav aria-label="Social media" className={`flex shrink-0 items-center ${variant === 'menu' ? 'gap-2.5' : 'gap-1'}`}>
    {visible.map(({ key, label }) => <a key={key} href={links[key]} target="_blank" rel="noopener noreferrer" aria-label={`Kaffy Foodz on ${label}`} className={`${variant === 'menu' ? 'w-12 h-12' : 'w-10 h-10'} shrink-0 rounded-full border border-[#DDE6D9] bg-white flex items-center justify-center text-[#28513C] hover:bg-[#E8EFE7] transition-colors`}><SocialLogo platform={key}/></a>)}
  </nav>;
}
