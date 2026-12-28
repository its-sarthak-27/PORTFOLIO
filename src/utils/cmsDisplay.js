// The same published CMS records drive all public connection areas.
const text = value => typeof value === "string" ? value.trim() : "";
const ordered = rows => (Array.isArray(rows) ? rows : []).filter(row => row && !row.archived).slice().sort((a,b)=>(Number(a.order)||0)-(Number(b.order)||0));
export function safeSocialHref(value) {
  const href = text(value);
  try {
    if (/^mailto:[^\s@]+@[^\s@]+$/i.test(href)) return href;
    const url = new URL(href);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? href : "";
  } catch { return ""; }
}
export function socialKind(label,href) {
  if (/^mailto:/i.test(href)) return "email";
  let host = "";
  try { host = new URL(href).hostname.toLowerCase().replace(/^www\./,""); } catch { /* label fallback */ }
  const name = text(label).toLowerCase().replace(/[^a-z]/g,"");
  if (host==="github.com" || ["github","git"].includes(name)) return "github";
  if (host==="linkedin.com" || name==="linkedin") return "linkedin";
  if (host==="instagram.com" || ["instagram","insta"].includes(name)) return "instagram";
  if (["x.com","twitter.com"].includes(host) || ["x","twitter"].includes(name)) return "x";
  if (["email","mail"].includes(name)) return "email";
  return "link";
}
export function publicSocials(rows) {
  return ordered(rows).flatMap((row,i)=>{
    const href=safeSocialHref(row.href);
    if(!href) return [];
    const label=text(row.title)||"Social profile",kind=socialKind(label,href);
    let username=label;
    if(kind==="email"&&/^mailto:/i.test(href)) username=href.slice(7);
    else {
      const url=new URL(href);
      const parts=url.pathname.split("/").filter(Boolean);
      username=parts.at(-1)||url.hostname.replace(/^www\./,"");
      try { username=decodeURIComponent(username); } catch { /* use raw path */ }
    }
    return [{key:row.id||href+"-"+i,label,href,kind,username}];
  });
}
export function footerNavigation(rows, sections, normalize, homeIds) {
  return ordered(rows).flatMap((row,i)=>{
    const label=text(row.title)||text(row.label),raw=text(row.href);
    if(!label||!raw) return [];
    const local=raw.startsWith("#")||raw.startsWith("/#")||raw==="/";
    const id=local?normalize(raw):null;
    if(id&&homeIds.includes(id)){
      if(id!=="home"&&Array.isArray(sections)&&!sections.some(section=>!section.archived&&normalize(section.key)===id)){
        return id==="photography"?[{key:row.id||raw+"-"+i,label,href:"/photography",id:null}]:[];
      }
      return [{key:row.id||raw+"-"+i,label,href:id==="home"?"/":"/#"+id,id}];
    }
    if(safeSocialHref(raw)||(/^\/(?!\/)[^\s]*$/.test(raw)&&!raw.includes("\\"))) return [{key:row.id||raw+"-"+i,label,href:raw,id:null}];
    return [];
  }).map((row,i)=>({...row,number:String(i+1).padStart(2,"0")}));
}
export function resolveGitHubUsername(row,fallback=""){
  const valid=value=>{const name=text(value).replace(/^@/,"");return /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(name)?name:""};
  let urlName="";
  try{const url=new URL(row?.href);if(["github.com","www.github.com"].includes(url.hostname)&&url.protocol==="https:")urlName=valid(url.pathname.split("/").filter(Boolean)[0])}catch{/* missing URL */}
  return valid(row?.githubUsername)||urlName||valid(row?.value)||fallback;
}

/** Preserve unchanged section references, so CMS polling does not rerender everything. */
export function mergeContent(previous,data){
  if(!data||typeof data!=="object"||Array.isArray(data))return previous;
  const next={};let changed=!previous;
  for(const [key,value] of Object.entries(data)){
    if(previous&&JSON.stringify(previous[key])===JSON.stringify(value))next[key]=previous[key];
    else{next[key]=value;changed=true}
  }
  if(previous&&Object.keys(previous).some(key=>!Object.hasOwn(next,key)))changed=true;
  return changed?next:previous;
}
