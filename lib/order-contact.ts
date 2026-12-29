import type { SiteSettings } from './types';

// Owner-confirmed order and support contact. Keep this authoritative across
// devices until the store settings are backed by a shared, secured database.
export const OFFICIAL_ORDER_CONTACT = {
  whatsappNumber: '233598956509',
  phoneDisplay: '059 895 6509',
} as const;

export function applyOfficialOrderContact(settings: SiteSettings): SiteSettings {
  return { ...settings, ...OFFICIAL_ORDER_CONTACT };
}
