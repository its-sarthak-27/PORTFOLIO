import {useSyncExternalStore} from 'react';
import {mergeContent} from '../utils/cmsDisplay.js';
const CHANGE_KEY='portfolio:content-changed';
let content=null, started=false, pending=null, refreshAgain=false;
const listeners=new Set();
function subscribe(cb){listeners.add(cb);return ()=>listeners.delete(cb)}
function publish(data){
 const next=mergeContent(content,data);
 if(next!==content){content=next;listeners.forEach(cb=>cb())}
}
// Keep the last successful data on temporary network failures.
export function refreshContent(){
 if(pending)return pending;
 pending=fetch('/api/content',{cache:'no-cache',signal:AbortSignal.timeout(10000)})
  .then(r=>{if(!r.ok)throw Error('Content unavailable');return r.json()})
  .then(publish).catch(()=>{/* retry on the next refresh */})
  .finally(()=>{pending=null;if(refreshAgain){refreshAgain=false;refreshContent()}});
 return pending;
}
export function loadContent(){
 if(started)return;started=true;
 refreshContent();
 if(typeof window==='undefined')return;
 const visible=()=>{if(document.visibilityState!=='hidden')refreshContent()};
 window.addEventListener('focus',visible);
 window.addEventListener('pageshow',visible);
 document.addEventListener('visibilitychange',visible);
 window.addEventListener('storage',event=>{if(event.key===CHANGE_KEY){if(pending)refreshAgain=true;else refreshContent()}});
 window.setInterval(visible,45000);
}
export function useContent(section,fallback){return useSyncExternalStore(subscribe,()=>content?.[section]??fallback,()=>fallback)}
export function useSettings(section,fallback={}){return useSyncExternalStore(subscribe,()=>content?.[section]?.[0]??fallback,()=>fallback)}
export function mediaUrl(value){return typeof value==='string'&&(/^(https:\/\/|\/media\/)/.test(value))?value:null}
