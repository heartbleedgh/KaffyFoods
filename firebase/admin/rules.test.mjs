import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, collection, updateDoc, deleteDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';

const env = await initializeTestEnvironment({
  projectId: 'demo-kaffy-auth',
  firestore: { host: '127.0.0.1', port: 18080, rules: readFileSync(new URL('firestore.bootstrap.rules', import.meta.url), 'utf8') }
});
try {
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'admins', 'owner-test'), { role: 'owner', enabled: true });
  });
  const owner = env.authenticatedContext('owner-test').firestore();
  const stranger = env.authenticatedContext('unapproved-test').firestore();
  const guest = env.unauthenticatedContext().firestore();
  const own = doc(owner, 'admins', 'owner-test');
  await assertSucceeds(getDoc(own));
  await assertFails(getDoc(doc(guest, 'admins', 'owner-test')));
  await assertFails(getDoc(doc(stranger, 'admins', 'owner-test')));
  await assertFails(getDocs(collection(owner, 'admins')));
  await assertFails(setDoc(doc(stranger, 'admins', 'unapproved-test'), { role: 'owner', enabled: true }));
  await assertFails(updateDoc(own, { enabled: false }));
  await assertFails(deleteDoc(own));
  await assertFails(getDoc(doc(owner, 'orders', 'order-test')));
  await assertFails(setDoc(doc(owner, 'orders', 'order-test'), { value: 10 }));
  console.log('Admin bootstrap rules: own role read allowed; unauthorized read, role listing, self-grant, changes, and unrelated collections denied.');
} finally {
  await env.cleanup();
}
