const base=self.registration.scope
const prefix='k-danse:'+base+':'
const cacheName=prefix+'1'
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(f=>new URL(f,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search=''
 const key=url.href===base?files[0]:url.href
 if(!files.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const saved=await cache.match(key)
  if(saved)return saved
  const response=await fetch(req)
  if(response.ok)await cache.put(key,response.clone())
  return response
 })())
})
