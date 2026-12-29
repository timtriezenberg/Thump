const CACHE='thump-v10';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(e.request.url.includes('sw.js'))return;
  if(e.request.mode==='navigate'){                       // newest page first, saved copy if offline or slow
    e.respondWith((async()=>{const c=await caches.open(CACHE),old=await c.match('./index.html');
      const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put('./index.html',r.clone());return r});
      if(!old)return net;
      return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),3000))])})());return}
  e.respondWith(caches.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
