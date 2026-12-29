/* Service worker: lưu toàn bộ app trên máy để dùng không cần mạng */
const CORE='behoc-core-766534c726';
const FILES=["./", "./app.js", "./audio/story1.mp3", "./audio/story10.mp3", "./audio/story11.mp3", "./audio/story12.mp3", "./audio/story13.mp3", "./audio/story15.mp3", "./audio/story16.mp3", "./audio/story17.mp3", "./audio/story18.mp3", "./audio/story19.mp3", "./audio/story2.mp3", "./audio/story3.mp3", "./audio/story4.mp3", "./audio/story5.mp3", "./audio/story6.mp3", "./audio/story7.mp3", "./audio/story8.mp3", "./audio/story9.mp3", "./data.js", "./fonts/ComicRelief-Bold.ttf", "./fonts/ComicRelief-Regular.ttf", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./index.html", "./manifest.json", "./practice.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('behoc-core-')&&k!==CORE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.pathname.includes('/api/'))return; /* tiến độ: luôn hỏi mạng, app tự lưu trên máy khi offline */
 if(u.origin===location.origin){
  if(r.mode==='navigate'){e.respondWith(caches.match('./index.html',{ignoreSearch:true}).then(m=>m||fetch(r)));return}
  /* file ghi âm: trả về cả khi trình duyệt xin một đoạn (Range) */
  if(r.headers.has('range')){e.respondWith(rangeFromCache(r));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CORE).then(c=>c.put(r,cp))}return res})));return}
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open('behoc-fonts').then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>m);return m||f})))}});
async function rangeFromCache(r){const m=await caches.match(r.url,{ignoreSearch:true});if(!m)return fetch(r);const buf=await m.arrayBuffer();const h=r.headers.get('range');const mm=/bytes=(\d*)-(\d*)/.exec(h)||[];const size=buf.byteLength;let a=mm[1]?+mm[1]:0,b=mm[2]?+mm[2]:size-1;if(!mm[1]&&mm[2]){a=size-+mm[2];b=size-1}b=Math.min(b,size-1);
 return new Response(buf.slice(a,b+1),{status:206,headers:{'Content-Type':m.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${a}-${b}/${size}`,'Content-Length':String(b-a+1),'Accept-Ranges':'bytes'}})}
