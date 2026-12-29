import test from 'node:test';
import assert from 'node:assert/strict';
import { getEnabledAdminRole } from './admin-access';

test('only explicitly enabled owner and admin roles are accepted', () => {
  assert.equal(getEnabledAdminRole({ role: 'owner', enabled: true }), 'owner');
  assert.equal(getEnabledAdminRole({ role: 'admin', enabled: true }), 'admin');
  for (const record of [undefined, null, false, {}, { role: 'owner' }, { role: 'owner', enabled: false }, { role: 'owner', enabled: 'true' }, { role: 'viewer', enabled: true }, { owner: 'owner', enabled: true }]) {
    assert.equal(getEnabledAdminRole(record), null);
  }
});
