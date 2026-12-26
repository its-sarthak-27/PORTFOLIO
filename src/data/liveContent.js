import {useSyncExternalStore} from 'react';
let content=null, started=false;
const listeners=new Set();
function subscribe(cb){listeners.add(cb);return ()=>listeners.delete(cb)}
function snapshot(){return content}
export function loadContent(){
 if(started)return;started=true;
 fetch('/api/content',{signal:AbortSignal.timeout(5000)}).then(r=>{if(!r.ok)throw Error('Content unavailable');return r.json()}).then(data=>{if(data&&typeof data==='object'){content=data;listeners.forEach(cb=>cb())}}).catch(()=>{/* bundled original content remains available */});
}
export function useContent(section,fallback){return useSyncExternalStore(subscribe,()=>content?.[section]??fallback,()=>fallback)}
export function useSettings(section,fallback={}){return useSyncExternalStore(subscribe,()=>content?.[section]?.[0]??fallback,()=>fallback)}
export function mediaUrl(value){return typeof value==='string'&&(/^(https:\/\/|\/media\/)/.test(value))?value:null}
