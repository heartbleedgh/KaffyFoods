import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { readFile } from 'node:fs/promises';
const env = await initializeTestEnvironment({ projectId: 'demo-kaffy-social-links', firestore: { rules: await readFile(new URL('./firestore.rules', import.meta.url), 'utf8') } });
const links = { tiktok: 'https://www.tiktok.com/@kaffy', instagram: 'https://www.instagram.com/kaffy/', facebook: '' };
try {
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'admins', 'owner'), { enabled: true, role: 'owner' });
    await setDoc(doc(context.firestore(), 'admins', 'disabled'), { enabled: false, role: 'admin' });
    await setDoc(doc(context.firestore(), 'publicSettings', 'private'), { hidden: true });
  });
  const owner = env.authenticatedContext('owner').firestore();
  const visitor = env.unauthenticatedContext().firestore();
  const unapproved = env.authenticatedContext('other').firestore();
  const disabled = env.authenticatedContext('disabled').firestore();
  const ref = db => doc(db, 'publicSettings', 'socialLinks');
  await assertFails(setDoc(ref(visitor), links));
  await assertFails(setDoc(ref(unapproved), links));
  await assertFails(setDoc(ref(disabled), links));
  await assertSucceeds(setDoc(ref(owner), links));
  await assertSucceeds(getDoc(ref(visitor)));
  await assertFails(getDocs(collection(visitor, 'publicSettings')));
  await assertFails(getDoc(doc(visitor, 'publicSettings', 'private')));
  await assertFails(getDoc(doc(visitor, 'admins', 'owner')));
  await assertFails(setDoc(doc(unapproved, 'admins', 'other'), { enabled: true, role: 'owner' }));
  await assertFails(updateDoc(ref(owner), { facebook: 'https://facebook.com.evil.example/profile' }));
  await assertFails(updateDoc(ref(owner), { tiktok: 'javascript:alert(1)' }));
  await assertFails(updateDoc(ref(owner), { instagram: 'x'.repeat(501) }));
  await assertFails(updateDoc(ref(owner), { facebook: 123 }));
  await assertFails(updateDoc(ref(owner), { extra: 'private data' }));
  await assertFails(setDoc(ref(owner), { facebook: '' }));
  await assertFails(deleteDoc(ref(owner)));
  await assertSucceeds(setDoc(ref(owner), { tiktok: '', instagram: '', facebook: '' }));
  console.log('Social links rule tests passed');
} finally { await env.cleanup(); }
