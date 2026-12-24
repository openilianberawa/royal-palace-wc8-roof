const C='offline-3d-v1';
const PAGES=["./"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PAGES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(new Promise(res=>{
    let done=false;
    const fromCache=()=>caches.match(r,{ignoreSearch:true}).then(m=>{if(!done&&m){done=true;res(m);}return m;});
    const t=setTimeout(fromCache,4000);
    fetch(r).then(n=>{clearTimeout(t);if(n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(r,cp));}if(!done){done=true;res(n);}})
    .catch(()=>{clearTimeout(t);fromCache().then(m=>{if(!done){done=true;res(m||Response.error());}});});
  }));
});
