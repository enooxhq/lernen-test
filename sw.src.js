// Offline: App-Dateien sofort, Texterkennung im Hintergrund
const V='__V__',APP='lfd2-app-'+V,BIG='lfd2-gross-__B__',SHELL=__SHELL__,HEAVY=__HEAVY__;
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^lfd2-(app|gross)-/.test(n)&&n!==APP&&n!==BIG).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const heavy=async()=>{const a=await caches.open(APP);for(const u of SHELL)if(!await a.match(u)){try{await a.add(u)}catch{}}const c=await caches.open(BIG);for(const u of HEAVY)if(!await c.match(u)){try{await c.add(u)}catch{}}};
self.addEventListener('message',e=>{if(e.data==='alles')e.waitUntil(heavy())});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.ics')||u.pathname.includes('/vendor/stimme/'))return;
 e.respondWith((async()=>{const m=await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await caches.match('./'));if(m)return m;
  const r=await fetch(e.request);if(r.ok&&/\/(vendor|audio)\//.test(u.pathname))(await caches.open(BIG)).put(e.request,r.clone());return r})())});
