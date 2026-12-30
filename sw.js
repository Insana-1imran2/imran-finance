/* Offline-first service worker for Imran's Hishab */
const CACHE_NAME = 'amar-hishab-v20';
const APP_SHELL = ['./','./index.html','./style.css','./app.js','./lab.js','./manifest.webmanifest'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('amar-hishab-')&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cached=await caches.match(request,{ignoreSearch:request.mode==='navigate'});
  if(cached){
   event.waitUntil(fetch(request).then(response=>{if(response&&response.ok)return caches.open(CACHE_NAME).then(cache=>cache.put(request,response.clone()))}).catch(()=>{}));
   return cached;
  }
  try{const response=await fetch(request);if(response&&response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.put(request,copy)))}return response}
  catch{return request.mode==='navigate'?(await caches.match('./index.html'))||new Response('অফলাইনে এই পৃষ্ঠাটি পাওয়া যাচ্ছে না। আগে ইন্টারনেট চালু রেখে ওয়েবসাইটটি একবার খুলুন।',{headers:{'Content-Type':'text/plain; charset=utf-8'}}):new Response('',{status:503,statusText:'Offline'})}
 })())
});