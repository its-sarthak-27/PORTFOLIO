export const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const safe=v=>typeof v==='string'&&v&&( /^https?:\/\/[^\s]+$/i.test(v)||/^\/(?!\/)[a-zA-Z0-9_./#?=&%~-]*$/.test(v)||/^mailto:[^\s]+@[^\s]+$/i.test(v))?e(v):'';
export async function api(path,method='GET',body){const res=await fetch('/api/'+path,{method,credentials:'same-origin',...(body!==undefined?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});const data=await res.json();if(!res.ok){const err=new Error(data.error||'Request failed');err.status=res.status;throw err}return data}
export const one=(d,k)=>d[k]?.[0]||{};
export const date=v=>v?new Date(v.replace(' ','T')+(v.includes('Z')?'':'Z')).toLocaleString():'';
export function theme(mode='dark'){let chosen=localStorage.getItem('portfolio-theme')||mode;const apply=()=>{document.documentElement.dataset.theme=chosen==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):chosen};apply();return ()=>{chosen=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.setItem('portfolio-theme',chosen);apply()}}
export const moneySize=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
