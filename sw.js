const C='sopravvivenza-farmaci-v1.1';
const F=['./','./index.html','./manifest.json','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* Pagina: con rete apre l'ultima versione pubblicata; senza rete, o se la rete non risponde entro 2,5 s, apre la copia salvata.
   Altri file (icone, manifest): dalla copia salvata, aggiornata in background. */
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
 const net=fetch(q).then(n=>{if(n&&n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(q,cp))}return n});
 e.waitUntil(net.catch(()=>{}));
 const saved=()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'));
 if(q.mode==='navigate'){
  const ok=net.then(n=>n.ok?n:Promise.reject());
  e.respondWith(Promise.race([ok,new Promise((_,no)=>setTimeout(no,2500))]).catch(()=>saved()));
 }else{
  e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||net.catch(()=>caches.match('./index.html'))));
 }});
