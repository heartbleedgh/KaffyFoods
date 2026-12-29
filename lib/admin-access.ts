export type AdminRole = 'owner' | 'admin';
export type AdminAccess =
  | { status: 'checking' }
  | { status: 'signed-out' }
  | { status: 'denied' }
  | { status: 'unavailable'; reason: string }
  | { status: 'ready'; role: AdminRole };

export function getEnabledAdminRole(value: unknown): AdminRole | null {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as Record<string, unknown>;
  if (record.enabled !== true) return null;
  return record.role === 'owner' || record.role === 'admin' ? record.role : null;
}
