// Only cache this public atlas. Its single HTML response contains the whole
// reader, so losing any optional request cannot leave a partial installation.
const scope=self.registration.scope
const home=new URL('./',scope).href
const prefix='shiyouji-'+new URL(scope).pathname+'-'
const version=prefix+BUILD
const assets=prefix+'illustrations'
const current=new Set(FILES.map(file=>new URL(file,scope).href))
const isPage=url=>url.href===home||url.href===home+'index.html'
async function checked(response){
 if(!response.ok||response.redirected||response.type!=='basic')return false
 const data=await response.clone().arrayBuffer()
 const digest=await crypto.subtle.digest('SHA-256',data)
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')===BUILD
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Usually an HTTP cache hit. If the CDN still has the previous index,
 // revalidate it once. Never replace a working copy with a truncated page.
 // Opening a version link primes that URL's HTTP cache, not the root.
 // Use its bytes for the offline copy as well. Never forward arbitrary queries.
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
 const address=windows.some(c=>c.url.split('#')[0]===home+'?v=0.11.1')?home+'?v=0.11.1':home
 let response=await fetch(address,{cache:'force-cache'})
 if(!await checked(response)){
  response=await fetch(home,{cache:'reload'})
  if(!await checked(response))throw Error('Atlas revision not yet available')
 }
 // On WebKit a second HTTP-cache copy of a worker response can survive a
 // worker update. Only the versioned Cache Storage entry should be reused.
 const headers=new Headers(response.headers)
 headers.set('Cache-Control','no-store')
 headers.delete('Content-Encoding');headers.delete('Content-Length')
 await (await caches.open(version)).put(home,new Response(response.body,{headers}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const drawings=await caches.open(assets)
 await Promise.all((await drawings.keys()).filter(r=>!current.has(r.url)).map(r=>drawings.delete(r)))
 const old=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version&&k!==assets)
 await Promise.all(old.map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||request.headers.has('range'))return
 const url=new URL(request.url)
 if(request.mode==='navigate'){
  // Unrecognised query strings and explicit reloads ask the
  // server first. Preserve location.hash, including when entirely offline.
  const bare=new URL(url);bare.search='';bare.hash=''
  if(!isPage(bare))return
  event.respondWith((async()=>{
   const cached=await caches.match(home,{cacheName:version}).catch(()=>null)
   // Known edition links carry a version only to bypass pre-worker caches.
   const familiar=!url.search||/^\?v=0\.(?:10\.[012]|11\.[01])$/.test(url.search)
   if(cached&&familiar&&request.cache!=='reload'&&request.cache!=='no-cache')return cached
   try{
    const network=fetch(request)
    if(!cached)return await network
    let timer
    try{
     const fallback=new Promise(resolve=>{timer=setTimeout(()=>resolve(cached),2500)})
     const response=await Promise.race([network,fallback])
     return response.ok?response:cached
    }finally{clearTimeout(timer)}
   }catch(e){
    if(cached)return cached
    throw e
   }
  })())
  return
 }
 if(!current.has(url.href))return
 // The file names contain a content digest. A new edition reuses only
 // unchanged resources. Keep storage failures out of the rendering path.
 let done
 event.waitUntil(new Promise(resolve=>{done=resolve}))
 event.respondWith((async()=>{
  try{
   const hit=await caches.match(request,{cacheName:assets}).catch(()=>null)
   if(hit)return hit
   let response
   try{response=await fetch(request)}
   catch{return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}})}
   if(response.ok&&response.type==='basic'&&!response.redirected){
    const copy=response.clone()
    done(caches.open(assets).then(cache=>cache.put(request,copy)).catch(()=>{}))
   }
   return response
  }finally{done()}
 })())
})
