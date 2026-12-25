/* Lets the board open without internet. The newest page always wins: the network is asked first and
   the saved copy is used only when it does not answer. Records and the board key never pass through here. */
const NAME='our-2027-1',FILES=['./','world.js','manifest.webmanifest','icon-192.png'];
const PAPER='https://www.canada.ca/content/dam/ircc/images/services/new-immigrants/copr.jpg';
const plain=u=>{u=new URL(u);u.search='';u.hash='';return u.href};
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(u.origin===location.origin){const key=plain(q.url);e.respondWith((async()=>{const c=await caches.open(NAME),old=await c.match(key)||(q.mode==='navigate'?await c.match('./'):undefined);
      const net=fetch(q).then(r=>{if(r.ok)c.put(key,r.clone());return r.ok||!old?r:old});if(!old)return net;net.catch(()=>{});
      return Promise.race([net.catch(()=>old),new Promise(y=>setTimeout(()=>y(old),4000))])})())}
  else if(u.href===PAPER)e.respondWith((async()=>{const c=await caches.open(NAME),old=await c.match(q);if(old)return old;const r=await fetch(q);c.put(q,r.clone());return r})());
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith((async()=>{const c=await caches.open(NAME),old=await c.match(q);const net=fetch(q).then(r=>{if(r.ok)c.put(q,r.clone());return r});if(old){net.catch(()=>{});return old}return net})())});
