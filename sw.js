const C='momentum-v13';
const PRE=['./','./index.html','./manifest.json'];
const HOSTS=['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{
  // each file cached on its own: one missing file no longer kills the whole precache
  e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())
));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||!(u.origin===location.origin||HOSTS.includes(u.hostname)))return;
  e.respondWith(
    fetch(e.request).then(r=>{
      // only cache good responses (never 404/500 pages)
      if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));}
      return r;
    }).catch(()=>
      caches.match(e.request,{ignoreSearch:true}).then(m=>m||(e.request.mode==='navigate'?caches.match('./index.html'):undefined))
    )
  );
});
