'use client';

import { useEffect, useState } from 'react';
import { EMPTY_SOCIAL_LINKS, SOCIAL_PLATFORMS, normalizeSocialLink, type SocialLinks } from '@/lib/social-links';
import { readManagedSocialLinks, publishSocialLinks } from '@/lib/firebase-admin-client';

export function SocialLinksPanel() {
  const [links, setLinks] = useState<SocialLinks>({ ...EMPTY_SOCIAL_LINKS });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [canSave, setCanSave] = useState(false);

  useEffect(() => {
    let active = true;
    readManagedSocialLinks().then(value => {
      if (active) { setLinks(value); setCanSave(true); }
    }).catch(() => {
      if (active) setError('Public social links are not connected yet. Publish the social-links Firestore rule, then reload this page.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving || !canSave) return;
    setNotice(''); setError('');
    for (const { key, label } of SOCIAL_PLATFORMS) {
      if (normalizeSocialLink(key, links[key]) === null) { setError(`Enter a valid HTTPS ${label} link, or leave it blank.`); return; }
    }
    setSaving(true);
    try {
      setLinks(await publishSocialLinks(links));
      setNotice('Social links published. The public footer will update within a minute.');
    } catch (error) {
      setError((error as { code?: string }).code === 'permission-denied' ? 'Permission denied. Check the social-links Firestore rule and your administrator role.' : 'Could not publish social links. Please try again.');
    } finally { setSaving(false); }
  }

  return <form onSubmit={submit} className="bg-white border border-[#E5E1D8] rounded-xl p-5 sm:p-6 space-y-4 text-sm">
    <div>
      <h3 className="font-semibold text-base">Social media links</h3>
      <p className="text-xs text-stone-500 mt-1">Only configured links appear in the public footer. Leave unused networks blank.</p>
    </div>
    {loading && <p role="status" className="text-xs text-stone-500">Loading public links…</p>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="text-sm text-emerald-800">{notice}</p>}
    {SOCIAL_PLATFORMS.map(({ key, label, example }) => <label key={key} className="block text-xs font-semibold">{label}
      <input type="url" value={links[key]} onChange={event => setLinks(old => ({ ...old, [key]: event.target.value }))} maxLength={500} placeholder={example} disabled={!canSave || saving} className="mt-1 min-h-11 w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg disabled:opacity-50" />
    </label>)}
    <button type="submit" disabled={!canSave || saving} className="min-h-11 rounded-lg bg-[#28513C] text-white text-sm font-semibold px-5 disabled:opacity-50">{saving ? 'Publishing…' : 'Publish social links'}</button>
  </form>;
}
