import {initializeTestEnvironment, assertSucceeds, assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,updateDoc,deleteDoc,getDoc,getDocs,collection,query,where,orderBy,limit,serverTimestamp} from 'firebase/firestore';
import {ref,uploadBytes,getDownloadURL,deleteObject,listAll,updateMetadata} from 'firebase/storage';
import fs from 'node:fs';
const dir=new URL('./',import.meta.url);
const env=await initializeTestEnvironment({
 projectId:'demo-kaffy-reviews',
 firestore:{host:'127.0.0.1',port:18080,rules:fs.readFileSync(new URL('firestore.rules',dir),'utf8')},
 storage:{host:'127.0.0.1',port:19199,rules:fs.readFileSync(new URL('storage.rules',dir),'utf8')},
});
try {
 await env.withSecurityRulesDisabled(async context=>{await setDoc(doc(context.firestore(),'reviewManagers','owner'),{enabled:true});});
 const owner=env.authenticatedContext('owner'), stranger=env.authenticatedContext('stranger'), publicUser=env.unauthenticatedContext();
 const manager=owner.firestore(), unapproved=stranger.firestore(), visitor=publicUser.firestore();
 const docRef=db=>doc(db,'customerReviews','r1');
 const data={kind:'whatsapp',caption:'Local test only',published:false,consentConfirmed:true,createdAt:serverTimestamp()};
 await assertFails(setDoc(doc(unapproved,'reviewManagers','stranger'),{enabled:true}));
 await assertFails(updateDoc(doc(manager,'reviewManagers','owner'),{enabled:false}));
 await assertFails(setDoc(docRef(unapproved),data));
 await assertFails(setDoc(docRef(visitor),data));
 await assertFails(setDoc(docRef(manager),{...data,published:true}));
 await assertFails(setDoc(docRef(manager),{...data,secret:'test'}));
 await assertSucceeds(setDoc(docRef(manager),data));
 await assertFails(getDoc(docRef(visitor)));
 await assertFails(getDocs(collection(visitor,'customerReviews')));
 const filtered=db=>query(collection(db,'customerReviews'),where('published','==',true),orderBy('createdAt','desc'),limit(12));
 const empty=await assertSucceeds(getDocs(filtered(visitor))); if(!empty.empty)throw Error('draft leak');
 await assertFails(updateDoc(docRef(manager),{caption:'x'.repeat(121)}));
 await assertFails(updateDoc(docRef(manager),{kind:'video'}));
 await assertFails(updateDoc(docRef(manager),{consentConfirmed:false}));
 await assertFails(updateDoc(docRef(manager),{createdAt:serverTimestamp()}));
 await assertFails(updateDoc(docRef(unapproved),{published:true}));
 console.log('Firestore: denied self-grant, anonymous and unapproved writes, draft reads, invalid schema/updates.');
 const obj=ctx=>ref(ctx.storage(),'customer-reviews/r1/media');
 const bytes=Uint8Array.of(0xff,0xd8,0xff,0xd9);
 await assertFails(uploadBytes(obj(publicUser),bytes,{contentType:'image/jpeg'}));
 await assertFails(uploadBytes(obj(stranger),bytes,{contentType:'image/jpeg'}));
 await assertFails(uploadBytes(obj(owner),bytes,{contentType:'text/html'}));
 await assertFails(uploadBytes(obj(owner),new Uint8Array(8*1024*1024+1),{contentType:'image/png'}));
 await assertSucceeds(uploadBytes(obj(owner),bytes,{contentType:'image/jpeg'}));
 await assertFails(uploadBytes(obj(owner),bytes,{contentType:'image/jpeg'}));
 await assertFails(updateMetadata(obj(owner),{contentType:'text/html'}));
 await assertSucceeds(getDownloadURL(obj(owner)));
 await assertFails(getDownloadURL(obj(publicUser)));
 await assertSucceeds(updateDoc(docRef(manager),{published:true}));
 await assertSucceeds(getDoc(docRef(visitor)));
 const published=await assertSucceeds(getDocs(filtered(visitor))); if(published.size!==1)throw Error('missing published');
 await assertSucceeds(getDownloadURL(obj(publicUser)));
 await assertFails(listAll(ref(publicUser.storage(),'customer-reviews')));
 await assertFails(deleteObject(obj(stranger)));
 await assertSucceeds(updateDoc(docRef(manager),{published:false}));
 await assertFails(getDoc(docRef(visitor)));
 await assertFails(getDownloadURL(obj(publicUser)));
 await assertSucceeds(deleteObject(obj(owner)));
 await assertSucceeds(deleteDoc(docRef(manager)));
 console.log('Storage & publication: upload size/type/role checks, draft/visibility, immutable media, public read only after publish, unpublish and delete passed.');
}finally{await env.cleanup();}
