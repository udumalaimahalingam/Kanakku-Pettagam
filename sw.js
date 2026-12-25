const V="ledger-v3";
const CORE=["./","./index.html","./manifest.json","./icons/icon-192.png","./icons/icon-512.png","./favicon.png"];
const CDN=["cdn.tailwindcss.com","cdn.jsdelivr.net","fonts.googleapis.com","fonts.gstatic.com"];
self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(V);
  await Promise.all(CORE.map(u=>c.add(u).catch(()=>{})));
  await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET")return;
  if(u.origin!==self.location.origin&&!CDN.includes(u.hostname))return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const hit=await c.match(e.request);
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==="opaque")c.put(e.request,r.clone());return r}).catch(()=>null);
    return hit||(await net)||Response.error();
  })());
});
