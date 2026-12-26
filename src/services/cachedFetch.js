// Share successful short-lived request bodies across mounts; return fresh Response wrappers.
const cache=new Map(),pending=new Map();
export async function cachedFetch(url){
 const existing=cache.get(url);if(existing&&existing.until>Date.now())return new Response(existing.text,{status:existing.status,headers:{"Content-Type":"application/json"}});
 if(!pending.has(url))pending.set(url,(async()=>{const r=await fetch(url,{signal:AbortSignal.timeout(18000)}),text=await r.text(),data={text,status:r.status,until:Date.now()+120000};if(r.ok){for(const [key,v] of cache)if(v.until<Date.now())cache.delete(key);if(cache.size>=32)cache.delete(cache.keys().next().value);cache.set(url,data)}return data})().finally(()=>pending.delete(url)));
 const v=await pending.get(url);return new Response(v.text,{status:v.status,headers:{"Content-Type":"application/json"}});
}
