// Alles bleibt in der Datenbank dieses Geräts (IndexedDB)
const ST=['kv','topics','images','prog','exams','grades','log','mocks'],ALL=[...ST,'audio'];let db;
const open=()=>db?Promise.resolve(db):new Promise((ok,no)=>{const r=indexedDB.open('lernen-test2',2);r.onupgradeneeded=()=>ALL.forEach(s=>r.result.objectStoreNames.contains(s)||r.result.createObjectStore(s,{keyPath:'id'}));r.onsuccess=()=>{db=r.result;db.onversionchange=()=>{db.close();db=null};db.onclose=()=>db=null;ok(db)};r.onerror=()=>no(r.error)});
const tx=async(s,m,f)=>{const d=await open();return new Promise((ok,no)=>{const t=d.transaction(s,m);let r;const q=f(t);if(q)q.onsuccess=()=>r=q.result;t.oncomplete=()=>ok(r);t.onerror=t.onabort=()=>no(t.error)})};
export const all=s=>tx(s,'readonly',t=>t.objectStore(s).getAll());
export const get=(s,id)=>tx(s,'readonly',t=>t.objectStore(s).get(id));
export const put=(s,v)=>tx(s,'readwrite',t=>{t.objectStore(s).put(v)});
export const del=(s,id)=>tx(s,'readwrite',t=>{t.objectStore(s).delete(id)});
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const key=async(pw,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
export async function backup(pw){
 const out={};for(const s of ST)out[s]=await all(s);out.images=out.images.map(i=>({...i,data:b64(new Uint8Array(i.data))}));
 const json=JSON.stringify({app:'lernen-fuer-dumme',v:1,date:new Date().toISOString(),data:out});if(!pw)return json;
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pw,salt),new TextEncoder().encode(json));
 return JSON.stringify({app:'lernen-fuer-dumme',v:1,enc:1,salt:b64(salt),iv:b64(iv),ct:b64(new Uint8Array(ct))})}
export async function restore(text,pw){
 let j;try{j=JSON.parse(text)}catch{throw Error('Das ist keine Sicherung dieser App.')}
 if(j?.app!=='lernen-fuer-dumme')throw Error('Das ist keine Sicherung dieser App.');
 if(j.enc){if(!pw)throw Object.assign(Error('Passwort nötig'),{needPw:true});try{j=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(j.iv)},await key(pw,un(j.salt)),un(j.ct))))}catch{throw Error('Das Passwort stimmt nicht.')}}
 if(!j.data||!Array.isArray(j.data.kv))throw Error('Die Sicherung ist beschädigt.');
 const im=(j.data.images||[]).map(i=>({...i,data:un(i.data).buffer}));
 await tx(ST,'readwrite',t=>{for(const s of ST){const o=t.objectStore(s);o.clear();(s==='images'?im:j.data[s]||[]).forEach(v=>v?.id&&o.put(v))}})}
