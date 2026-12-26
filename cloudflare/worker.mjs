import {randomBytes,randomUUID,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {Buffer} from 'node:buffer';
import legacyGithub from '../api/github.js';
import legacyContributions from '../api/github-contributions.js';
import legacyLeetcode from '../api/leetcode.js';
import {schema,sectionKeys} from '../public/schema.js';
import {readZip,writeZip,mediaMime,mediaFields,MAX_ZIP} from '../server/media-package.mjs';
import assetAliases from './asset-aliases.mjs';
// key-v1 verifiers are generated only by the CLI from 256-bit random keys;
// user-chosen passwords and migrated SQLite passwords retain scrypt.
const hash=async(password,salt)=>salt.startsWith('key-v1:')?createHash('sha256').update(salt+'\0'+password).digest('hex'):Buffer.from(await promisify(scrypt)(password,salt,64)).toString('hex');
const sha=s=>createHash('sha256').update(s).digest('hex');
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const fail=(code,message)=>Object.assign(new Error(message),{code});
const clean=(v,max=500)=>String(v??'').trim().slice(0,max);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>Date.now();
const sequential=async(items,fn)=>{const out=[];for(const item of items)out.push(await fn(item));return out};
function safeLink(v){return !v||/^#[a-zA-Z0-9_-]*$/.test(v)||/^https?:\/\/[^\s]+$/i.test(v)||/^\/(?!\/)[a-zA-Z0-9_./#?=&%~-]*$/.test(v)||/^mailto:[^\s]+@[^\s]+$/i.test(v)}
const assetName=v=>/^[a-zA-Z0-9_.-]+\.(png|jpe?g|webp|avif|pdf)$/i.test(v);
function validate(section,input){
 const def=schema[section];if(!def)throw fail(404,'Unknown section.');
 const out={};
 for(const field of def.fields){const v=input[field.key];
  if(field.type==='bool')out[field.key]=v===true;
  else if(field.type==='number')out[field.key]=Math.max(field.min??0,Math.min(field.max??99999,Math.trunc(Number(v??field.default)||0)));
  else if(field.type==='list'){out[field.key]=(Array.isArray(v)?v:[]).slice(0,60).map(a=>clean(a,500)).filter(Boolean);if(field.key==='gallery'&&out[field.key].some(x=>!safeLink(x)&&!assetName(x)))throw fail(400,'Invalid gallery URL.')}
  else{const val=clean(v,field.type==='textarea'?12000:1000);
   if(['link','file','image'].includes(field.type)&&!safeLink(val)&&!(['image','file'].includes(field.type)&&assetName(val)))throw fail(400,'Invalid URL in '+field.label);
   if(field.type==='email'&&val&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val))throw fail(400,'Invalid email.');
   if(field.type==='color'&&!/^#[0-9a-f]{6}$/i.test(val))throw fail(400,'Use a valid hex color.');
   if(field.type==='performance'&&val&&!['auto','balanced','lite','full'].includes(val))throw fail(400,'Invalid performance mode.');
   if(field.type==='theme'&&!['light','dark','system'].includes(val))throw fail(400,'Invalid theme.');
   if(field.type==='section'&&!sectionKeys.includes(val))throw fail(400,'Invalid section key.');
   out[field.key]=val;
  }
 }
 if((def.fields.some(x=>x.key==='title')&&!out.title)||(section==='profile'&&!out.name)||(section==='header'&&!out.brand))throw fail(400,'A title or name is required.');
 return out;
}
export default {async fetch(request,env,ctx){
 const url=new URL(request.url),path=url.pathname,method=request.method,ip=request.headers.get('CF-Connecting-IP')||'local';
 const req={method,headers:Object.fromEntries(request.headers),async *[Symbol.asyncIterator](){if(request.body)for await(const chunk of request.body)yield Buffer.from(chunk)}};
 const headers=new Headers({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"});
 let status=200;
 const finish=(code,value,extra={})=>{for(const [k,v] of new Headers(extra))headers.set(k,v);return new Response(value,{status:code,headers})};
 const res={setHeader(k,v){headers.set(k,v)},writeHead(code,extra={}){status=code;for(const [k,v] of Object.entries(extra))headers.set(k,v)},end(value){return finish(status,value)}};
 const json=(res,code,value)=>finish(code,JSON.stringify(value),{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
 const sendBytes=(req,res,bytes,mime,cache)=>{const etag='"'+sha(bytes)+'"';return finish(req.headers['if-none-match']===etag?304:200,req.headers['if-none-match']===etag||method==='HEAD'?null:bytes,{'Content-Type':mime,'Cache-Control':cache,'ETag':etag})};
 const db=env.DB;let transaction=null,staged=[];
 const stmt=(sql,...params)=>db.prepare(sql).bind(...params);
 const get=async(sql,...params)=>await stmt(sql,...params).first();
 const all=async(sql,...params)=>(await stmt(sql,...params).all()).results;
 const run=async(sql,...params)=>{const q=stmt(sql,...params);if(transaction){transaction.push(q);return;}return await q.run()};
 const begin=()=>{if(transaction)throw Error('Nested batch');transaction=[];staged=[]};
 const commit=async()=>{const q=transaction;transaction=null;if(q?.length)await db.batch(q);staged=[]};
 // D1 publication is atomic. If an R2 write or D1 commit fails, unreferenced objects may remain; do not delete after ambiguous DB commit.
 const rollback=()=>{transaction=null;staged=[]};
 const audit=action=>run('INSERT INTO audit(action) VALUES(?)',action);
 const content=async(admin=false)=>{
  const out=Object.fromEntries(Object.keys(schema).map(k=>[k,[]]));
  for(const row of await all('SELECT * FROM content '+(admin?'':'WHERE archived=0')))if(out[row.section])out[row.section].push({...JSON.parse(row.body),id:row.id,archived:!!row.archived,updated:row.updated});
  for(const a of Object.values(out))a.sort((x,y)=>(x.order??0)-(y.order??0)||String(x.id).localeCompare(String(y.id)));return out;
 };
 async function rate(key,max,ms){
  const t=now(),row=await get('INSERT INTO limits(key,count,until) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN until>? THEN count+1 ELSE 1 END,until=CASE WHEN until>? THEN until ELSE excluded.until END RETURNING count',key,t+ms,t,t);
  if(row.count>max)throw fail(429,'Too many attempts. Please try again later.');
 }
 async function session(){const t=req.headers.cookie?.match(/(?:^|;\s*)portfolio_session=([a-f0-9]{64})(?:;|$)/)?.[1];return t&&(await get('SELECT token FROM sessions WHERE token=? AND expires>?',sha(t),now()))?.token}
 const cookie=(_req,token,age)=>'portfolio_session='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+'; Secure';
 async function issue(req,res){const token=randomBytes(32).toString('hex');await run('INSERT INTO sessions VALUES(?,?)',sha(token),now()+8*3600000);res.setHeader('Set-Cookie',cookie(req,token,28800))}
 async function body(req,max=8*1024*1024){
  if(!String(req.headers['content-type']).startsWith('application/json'))throw fail(415,'JSON required.');
  let length=0,chunks=[];for await(const chunk of req){length+=chunk.length;if(length>max)throw fail(413,'Request is too large.');chunks.push(chunk)}
  try{const value=JSON.parse(Buffer.concat(chunks));if(!value||typeof value!=='object'||Array.isArray(value))throw Error();return value}catch{throw fail(400,'Invalid JSON.')}
 }
 const referenced=async id=>(await all('SELECT body FROM content')).some(r=>r.body.includes('/media/'+id));
 const storeMedia=async(id,name,mime,bytes,variants=[],digest=sha(bytes))=>{
  await env.MEDIA.put(id+'/full',bytes,{httpMetadata:{contentType:mime}});staged.push(id+'/full');
  await run('INSERT INTO media(id,name,mime,size,digest) VALUES(?,?,?,?,?)',id,name,mime,bytes.length,digest);
  for(const [size,v] of variants){await env.MEDIA.put(id+'/'+size,v,{httpMetadata:{contentType:'image/webp'}});staged.push(id+'/'+size);await run('INSERT INTO media_variants(id,size,mime,bytes_size) VALUES(?,?,?,?)',id,size,'image/webp',v.length)}
 };
 const loadMedia=async(id,size='full')=>{const o=await env.MEDIA.get(id+'/'+size);if(!o)throw fail(404,'Media object missing.');return Buffer.from(await o.arrayBuffer())};
 async function stats(path,username,ip){
  const handlers={'/api/github':legacyGithub,'/api/github-contributions':legacyContributions,'/api/leetcode':legacyLeetcode};
  if(!/^[a-zA-Z0-9_-]{1,40}$/.test(username))throw fail(400,'Invalid username.');
  if(!(await content()).activity.some(x=>x.value===username||x.githubUsername===username))throw fail(404,'Profile not configured.');
  const key=new Request(new URL('/__stats-cache'+path+'?username='+username,url));const cache=globalThis.caches?.default;
  if(cache){const cached=await cache.match(key);if(cached)return {status:200,result:await cached.json()}}
  await rate('stats:'+ip,30,60000);let status=200,result;const response={status(code){status=code;return this},json(value){result=value;return this}};
  try{await handlers[path]({method:'GET',query:{username},githubToken:env.GITHUB_TOKEN},response);if(status===200&&cache)ctx.waitUntil(cache.put(key,new Response(JSON.stringify(result),{headers:{'Cache-Control':'public,max-age=900','Content-Type':'application/json'}})));return {status,result}}catch{return {status:503,result:{error:'Statistics unavailable.'}}}
 }
 const started=performance.now();
 const telemetry=()=>({runtime:'Cloudflare Workers',requestMs:Math.round((performance.now()-started)*10)/10,storage:'D1 + R2'});
 try{
 if(!['GET','HEAD'].includes(method)){const origin=req.headers.origin;if(origin&&origin!==url.origin)throw fail(403,'Cross-origin request blocked.');if(req.headers['sec-fetch-site']==='cross-site')throw fail(403,'Cross-site request blocked.')}
 if(path==='/api/health'&&method==='GET')return json(res,200,{status:'ok'});
 if(path==='/api/content'&&method==='GET'){const bytes=Buffer.from(JSON.stringify(await content()));return sendBytes(req,res,bytes,'application/json; charset=utf-8','public, no-cache')}
 if(['/api/github','/api/github-contributions','/api/leetcode'].includes(path)&&method==='GET'){const r=await stats(path,url.searchParams.get('username')||'',ip);return json(res,r.status,r.result)}
 if(path==='/api/contact'&&method==='POST'){
  if(!(await content()).contact[0]?.formEnabled)throw fail(403,'Contact form is disabled.');
  await rate('contact:'+ip,8,3600000);const b=await body(req,20000);if(b.website)return json(res,200,{ok:true});
  const name=clean(b.name,120),email=clean(b.email,200),subject=clean(b.subject,200),message=clean(b.message,5000);
  if(!name||!subject||message.length<10||!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))throw fail(400,'Please provide a valid name, email, subject and message (at least 10 characters).');
  await run('INSERT INTO messages(id,name,email,subject,message,company,opportunity) VALUES(?,?,?,?,?,?,?)',randomUUID(),name,email,subject,message,clean(b.company,200),clean(b.opportunityType,100));return json(res,201,{ok:true})
 }
 if(path==='/api/login'&&method==='POST'){
  await rate('login:'+ip,8,15*60000);const b=await body(req,10000),a=await get('SELECT * FROM admin WHERE id=1');
  const password=clean(b.password,200);
  if(!a){
   if(!env.INITIAL_ADMIN_PASSWORD||env.INITIAL_ADMIN_PASSWORD.length<12||b.username!==String(env.ADMIN_USERNAME||'Sarthak8922981928')||!same(password,env.INITIAL_ADMIN_PASSWORD))throw fail(401,'Incorrect user ID or password.');
   const salt=randomBytes(16).toString('hex'),derived=await hash(password,salt);await run('INSERT OR IGNORE INTO admin VALUES(1,?,?,?)',b.username,salt,derived);
   const created=await get('SELECT * FROM admin WHERE id=1');if(!created||created.username!==b.username||!same(created.salt===salt?derived:await hash(password,created.salt),created.hash))throw fail(401,'Incorrect user ID or password.');
  }else if(b.username!==a.username||!same(await hash(password,a.salt),a.hash))throw fail(401,'Incorrect user ID or password.');
  await run('DELETE FROM limits WHERE key=?','login:'+ip);await run('DELETE FROM sessions WHERE expires<=?',now());await issue(req,res);await audit('Admin signed in');return json(res,200,{ok:true})
 }
 if(path.startsWith('/api/admin/')){
  const token=await session(req);if(!token)throw fail(401,'Please sign in.');
  const sub=path.slice(11);
  if(sub==='performance'&&method==='GET')return json(res,200,telemetry());
  if(sub==='session'&&method==='GET')return json(res,200,{username:(await get('SELECT username FROM admin WHERE id=1')).username});
  if(sub==='logout'&&method==='POST'){await run('DELETE FROM sessions WHERE token=?',token);res.setHeader('Set-Cookie',cookie(req,'',0));return json(res,200,{ok:true})}
  if(sub==='password'&&method==='POST'){
   const b=await body(req,10000),a=await get('SELECT * FROM admin WHERE id=1');await rate('password:'+ip,5,900000);
   if(!same(await hash(clean(b.current,200),a.salt),a.hash))throw fail(400,'Current password is incorrect.');
   if(typeof b.next!=='string'||b.next.length<12||b.next.length>128||b.next!==b.next.trim())throw fail(400,'Use 12–128 characters, without leading or trailing spaces.');
   const salt=randomBytes(16).toString('hex');await run('UPDATE admin SET salt=?,hash=? WHERE id=1',salt,await hash(b.next,salt));await run('DELETE FROM sessions');await issue(req,res);await audit('Password changed');return json(res,200,{ok:true})
  }
  if(['import','import-package'].includes(sub)&&method==='POST'){
   const packaged=sub==='import-package';
   const b=packaged?{section:url.searchParams.get('section'),archive:url.searchParams.get('archive')==='true',updateExisting:url.searchParams.get('updateExisting')==='true',dryRun:url.searchParams.get('dryRun')==='true'}:await body(req,2*1024*1024);
   const section=b.section;
   if(typeof section!=='string'||!Object.hasOwn(schema,section))throw fail(400,'Choose a valid content module.');
   const def=schema[section], pending=new Map();
   if(packaged){
    if(req.headers['content-type']!=='application/zip')throw fail(415,'ZIP required.');
    const chunks=[];let length=0;for await(const chunk of req){length+=chunk.length;if(length>MAX_ZIP)throw fail(413,'ZIP exceeds 25 MB.');chunks.push(chunk);}
    const files=readZip(Buffer.concat(chunks)),manifests=['manifest.json',section+'.json','records.json'].filter(name=>files.has(name));
    if(manifests.length!==1)throw fail(400,'Package must contain exactly one root manifest.json, '+section+'.json or records.json.');
    const manifest=files.get(manifests[0]);if(manifest.length>2*1024*1024)throw fail(400,'Manifest exceeds 2 MB.');
    let parsed;try{parsed=JSON.parse(manifest.toString('utf8'))}catch{throw fail(400,'Invalid package JSON.');}
    if(parsed?.section!==undefined&&parsed.section!==section)throw fail(400,'Package belongs to a different module.');
    b.records=Array.isArray(parsed)?parsed:Array.isArray(parsed?.records)?parsed.records:Array.isArray(parsed?.[section])?parsed[section]:Array.isArray(parsed?.items)?parsed.items:[parsed];
    const resolveMedia=async(v,field)=>{
     if(typeof v!=='string'||!v)return v;
     const relative=v.startsWith('./')?v.slice(2):v;
     if(!files.has(relative)){
      if(/^(media|images|pdfs|files)\//.test(relative))throw fail(400,'Missing package file: '+relative);
      return v;
     }
     const bytes=files.get(relative),mime=mediaMime(relative,bytes);
     if((field.type==='image'||field.key==='gallery')&&!mime.startsWith('image/'))throw fail(400,'Expected an image: '+relative);
     if(!pending.has(relative)){if(pending.size>=20)throw fail(400,"Cloudflare package limit: 20 distinct files. Split the package.");
      const digest=sha(bytes);const existingMedia=await get('SELECT id FROM media WHERE mime=? AND digest=?',mime,digest);
      pending.set(relative,{id:existingMedia?.id||randomUUID(),name:relative.split('/').pop(),mime,bytes,digest,reuse:!!existingMedia});
     }
     return '/media/'+pending.get(relative).id;
    };
    const resolvedRecords=[];for(const record of b.records){
     if(!record||typeof record!=='object'||Array.isArray(record)){resolvedRecords.push(record);continue;}
     const copy={...record};for(const field of mediaFields(def)){
      if(!Object.hasOwn(copy,field.key))continue;
      copy[field.key]=field.key==='gallery'&&Array.isArray(copy[field.key])?await sequential(copy[field.key],v=>resolveMedia(v,field)):await resolveMedia(copy[field.key],field);
     }resolvedRecords.push(copy);
    }b.records=resolvedRecords;
   }
   if(!Array.isArray(b.records)||!b.records.length||b.records.length>500||(def.single&&b.records.length!==1))throw fail(400,def.single?'Settings import requires exactly one record.':'Choose 1–500 records.');
   const existing=await all('SELECT * FROM content WHERE section=?',section),old=def.single?existing[0]:null;
   const permitted=new Set([...def.fields.map(f=>f.key),'id','archived','updated']);
   const sectionSet=new Set(section==='sections'?existing.map(r=>JSON.parse(r.body).key):[]);
   const normalized=v=>String(v??'').trim().toLowerCase();
   const existingTitles=new Map(),seenTitles=new Set();
   if(packaged&&!def.single&&def.fields.some(f=>f.key==='title'))for(const r of existing){const name=normalized(JSON.parse(r.body).title);if(name){const matches=existingTitles.get(name)||[];matches.push(r);existingTitles.set(name,matches);}}
   let duplicates=0;
   let nextOrder=Math.max(0,...existing.map(r=>Number(JSON.parse(r.body).order)||0));
   const records=b.records.map((record,i)=>{try{
    if(!record||typeof record!=='object'||Array.isArray(record))throw fail(400,'Expected an object.');
    const unknown=Object.keys(record).filter(k=>!permitted.has(k));if(unknown.length)throw fail(400,'Unknown fields: '+unknown.join(', '));
    if(!Object.keys(record).some(k=>def.fields.some(f=>f.key===k)))throw fail(400,'No recognized content fields.');
    for(const f of def.fields){if(!Object.hasOwn(record,f.key))continue;const v=record[f.key];if(f.type==='number'?(typeof v!=='number'||!Number.isFinite(v)||v<(f.min??0)||v>(f.max??99999)):f.type==='bool'?typeof v!=='boolean':f.type==='list'?(!Array.isArray(v)||v.length>60||v.some(x=>typeof x!=='string')):typeof v!=='string')throw fail(400,'Invalid value for '+f.key);}
    if(Object.hasOwn(record,'archived')&&typeof record.archived!=='boolean')throw fail(400,'archived must be boolean.');
    const titleKey=normalized(record.title),matches=existingTitles.get(titleKey)||[];
    if(matches.length)duplicates++;
    let target=old;
    if(packaged&&b.updateExisting&&!def.single&&mediaFields(def).length&&titleKey){
     if(seenTitles.has(titleKey)||matches.length>1)throw fail(400,'Ambiguous matching title: '+record.title);
     seenTitles.add(titleKey);target=matches[0]||null;
    }
    const input={...(target?JSON.parse(target.body):{}),...record};
    if(!target&&!def.single&&def.fields.some(f=>f.key==='order')&&!Object.hasOwn(record,'order'))input.order=++nextOrder;
    const value=validate(section,input);
    if(section==='sections'){if(sectionSet.has(value.key))throw fail(400,'Section already exists.');sectionSet.add(value.key);}
    return {value,target,archived:!def.single&&(b.archive===true||(Object.hasOwn(record,'archived')?record.archived===true:!!target?.archived))};
   }catch(err){throw fail(400,'Record '+(i+1)+': '+err.message)}});
   const updatedCount=records.filter(r=>r.target).length;
   const result={count:records.length,mediaCount:pending.size,duplicates,updatedCount,addedCount:records.length-updatedCount,mode:updatedCount?(updatedCount===records.length?'update':'add and update'):'add',items:records.map(r=>r.value.title||r.value.name||r.value.brand||r.value.headingAccent||'Settings')};
   if(b.dryRun===true)return json(res,200,result);
   if(pending.size>20)throw fail(400,'Cloudflare package limit: 20 distinct files. Split into smaller packages.');
   begin();try{for(const m of pending.values())if(!m.reuse)await storeMedia(m.id,m.name,m.mime,m.bytes,[],m.digest);for(const {value,archived,target} of records){if(target)await run('UPDATE content SET body=?,archived=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',JSON.stringify({...JSON.parse(target.body),...value}),archived?1:0,section,target.id);else await run('INSERT INTO content(section,id,body,archived) VALUES(?,?,?,?)',section,randomUUID(),JSON.stringify(value),archived?1:0);}await commit()}catch(err){rollback();throw err}
   await audit((packaged?'ZIP':'JSON')+' imported '+records.length+' '+section);return json(res,200,result);
  }
  if(sub==='export-package'&&method==='GET'){
   const section=url.searchParams.get('section');if(typeof section!=='string'||!Object.hasOwn(schema,section))throw fail(400,'Unknown module.');
   const def=schema[section],files=new Map(),mediaRows=new Map((await all('SELECT * FROM media')).map(m=>[m.id,m]));let totalBytes=0;const addFile=(name,bytes)=>{if(!files.has(name)){totalBytes+=bytes.length;if(files.size>=40||totalBytes>20*1024*1024)throw fail(413,'Export too large for one Worker request; use CLI backup.');files.set(name,bytes);}};
   const pack=async v=>{
    if(typeof v!=='string')return v;
    const match=v.match(/^\/media\/([\w-]+)$/);
    if(!match){
     const filename=assetAliases[v]||({'/profile.jpeg':'profile.jpeg','/resume.pdf':'resume.pdf','/seo-share.png':'seo-share.png'})[v];
     if(!filename)return v;
     const asset=await env.ASSETS.fetch(new Request(new URL('/'+filename,url)));if(!asset.ok)return v;
     const name='media/'+filename.split('/').pop();addFile(name,Buffer.from(await asset.arrayBuffer()));return name;
    }
    const m=mediaRows.get(match[1]);if(!m)throw fail(400,'Missing media: '+v);
    const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'}[m.mime];if(!ext)throw fail(400,'Unsupported stored media.');
    const name='media/'+m.id+'.'+ext;if(!files.has(name))addFile(name,await loadMedia(m.id));return name;
   };
   const records=await sequential((await content(true))[section],async row=>{
    const record=Object.fromEntries(def.fields.filter(f=>Object.hasOwn(row,f.key)).map(f=>[f.key,row[f.key]]));
    if(!def.single)record.archived=row.archived;
    for(const f of mediaFields(def)){if(!Object.hasOwn(record,f.key))continue;record[f.key]=f.key==='gallery'?await sequential(record[f.key],pack):await pack(record[f.key]);}return record;
   });
   files.set('manifest.json',Buffer.from(JSON.stringify({version:1,section,records},null,2)));
   const zip=writeZip(files);res.writeHead(200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="'+section+'-media.zip"','Cache-Control':'no-store','Content-Length':zip.length});return res.end(zip);
  }
  if(sub==='content'&&method==='GET')return json(res,200,await content(true));
  if(sub==='overview'&&method==='GET')return json(res,200,{counts:(await all('SELECT section,archived,COUNT(*) AS count FROM content GROUP BY section,archived')).filter(x=>schema[x.section]),messages:await all('SELECT status,COUNT(*) AS count FROM messages GROUP BY status'),media:await get('SELECT COUNT(*) AS count,COALESCE(SUM(size),0) AS bytes FROM media'),audit:await all('SELECT action,created FROM audit ORDER BY id DESC LIMIT 15')});
  if(sub==='bulk'&&method==='POST'){
   const b=await body(req,100000),def=schema[b.section];
   if(!def||def.single||!Array.isArray(b.ids)||!b.ids.length||b.ids.length>500||!['archive','restore','reorder','delete'].includes(b.action))throw fail(400,'Invalid bulk operation.');
   const ids=[...new Set(b.ids)],rows=new Map((await all('SELECT id,body FROM content WHERE section=?',b.section)).map(r=>[r.id,r]));if(ids.some(id=>typeof id!=='string'||!rows.has(id)))throw fail(404,'Record not found.');
   begin();try{for(const [index,id] of ids.entries()){if(b.action==='delete')await run('DELETE FROM content WHERE section=? AND id=?',b.section,id);else if(b.action==='reorder'){const row=rows.get(id);await run('UPDATE content SET body=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',JSON.stringify({...JSON.parse(row.body),order:index}),b.section,id)}else await run('UPDATE content SET archived=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',b.action==='archive'?1:0,b.section,id);}await commit()}catch(err){rollback();throw err}await audit(b.action+' '+ids.length+' '+b.section);return json(res,200,{ok:true,count:ids.length});
  }
  const match=sub.match(/^content\/([a-z]+)(?:\/([\w-]+))?$/);
  if(match){const [,section,id]=match,def=schema[section];if(!def)throw fail(404,'Unknown section.');
   if(method==='POST'&&!id){if(def.single&&await get('SELECT 1 FROM content WHERE section=?',section))throw fail(409,'This settings section already exists.');const b=await body(req),v=validate(section,b),rid=randomUUID();if(section==='sections'&&(await all('SELECT body FROM content WHERE section=?',section)).some(r=>JSON.parse(r.body).key===v.key))throw fail(409,'Section already exists.');await run('INSERT INTO content(section,id,body,archived) VALUES(?,?,?,?)',section,rid,JSON.stringify(v),b.archived?1:0);await audit('Added '+section);return json(res,201,{id:rid})}
   if(id){const old=await get('SELECT * FROM content WHERE section=? AND id=?',section,id);if(!old)throw fail(404,'Item not found.');
    if(method==='PUT'){const b=await body(req),v=validate(section,b);if(section==='sections'&&(await all('SELECT body FROM content WHERE section=? AND id<>?',section,id)).some(r=>JSON.parse(r.body).key===v.key))throw fail(409,'Section already exists.');await run('UPDATE content SET body=?,archived=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',JSON.stringify({...JSON.parse(old.body),...v}),def.single?0:b.archived?1:0,section,id);await audit('Updated '+section);return json(res,200,{ok:true})}
    if(method==='PATCH'&&!def.single){const b=await body(req);await run('UPDATE content SET archived=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',b.archived?1:0,section,id);await audit((b.archived?'Archived ':'Restored ')+section);return json(res,200,{ok:true})}
    if(method==='DELETE'&&!def.single){await run('DELETE FROM content WHERE section=? AND id=?',section,id);await audit('Deleted '+section);return json(res,200,{ok:true})}
   }
  }
  if(sub==='messages'&&method==='GET')return json(res,200,await all('SELECT * FROM messages ORDER BY created DESC'));
  const msg=sub.match(/^messages\/([\w-]+)$/);
  if(msg){if(method==='PATCH'){const b=await body(req);if(!['read','unread','archived'].includes(b.status))throw fail(400,'Invalid status.');await run('UPDATE messages SET status=? WHERE id=?',b.status,msg[1]);return json(res,200,{ok:true})}if(method==='DELETE'){await run('DELETE FROM messages WHERE id=?',msg[1]);await audit('Deleted message');return json(res,200,{ok:true})}}
  if(sub==='media'&&method==='GET'){const usedMedia=new Set((await all('SELECT body FROM content')).flatMap(r=>Array.from(r.body.matchAll(/\/media\/([\w-]+)/g),m=>m[1])));return json(res,200,(await all('SELECT id,name,mime,size,created FROM media ORDER BY created DESC')).map(x=>({...x,url:'/media/'+x.id,used:usedMedia.has(x.id)})));}
  if(sub==='media'&&method==='POST'){
   const b=await body(req,12*1024*1024),name=clean(b.name,150),mime=b.mime;
   if(typeof b.base64!=='string'||b.base64.length>7*1024*1024||!['image/jpeg','image/png','image/webp','application/pdf'].includes(mime))throw fail(400,'Upload JPG, PNG, WebP or PDF (max 5 MB).');
   const bytes=Buffer.from(b.base64,'base64');const valid=mime==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:mime==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):mime==='image/webp'?bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP':bytes.toString('ascii',0,5)==='%PDF-';
   if(!valid||bytes.length>5*1024*1024)throw fail(400,'Invalid or oversized file.');
   const id=randomUUID(),variants=[];
   if(mime.startsWith('image/'))for(const size of ['small','thumb']){const value=b.variants?.[size];if(value===undefined)continue;if(typeof value!=='string'||value.length>1400000)throw fail(400,'Invalid thumbnail.');const v=Buffer.from(value,'base64');if(v.toString('ascii',0,4)!=='RIFF'||v.toString('ascii',8,12)!=='WEBP')throw fail(400,'Invalid thumbnail image.');variants.push([size,v]);}
   begin();try{await storeMedia(id,name,mime,bytes,variants);await commit()}catch(error){rollback();throw error}
   await audit('Uploaded media');return json(res,201,{id,url:'/media/'+id})
  }
  const media=sub.match(/^media\/([\w-]+)$/);if(media&&method==='DELETE'){if(await referenced(media[1]))throw fail(409,'Remove this file from its content items first.');await run('DELETE FROM media WHERE id=?',media[1]);await env.MEDIA.delete([media[1]+'/full',media[1]+'/small',media[1]+'/thumb']);await audit('Deleted media');return json(res,200,{ok:true})}
  if(sub==='export'&&method==='GET'){
   const files=await all('SELECT * FROM media'),variants=await all('SELECT * FROM media_variants');
   if(files.length+variants.length>40||files.reduce((a,m)=>a+m.size,0)+variants.reduce((a,m)=>a+m.bytes_size,0)>20*1024*1024)throw fail(413,'Full backup exceeds Worker request limits. Use module ZIP exports or CLI backup.');
   res.setHeader('Content-Disposition','attachment; filename="portfolio-backup.json"');
   return json(res,200,{version:2,exported:new Date().toISOString(),content:await content(true),messages:await all('SELECT * FROM messages'),media:await sequential(files,async x=>({...x,bytes:(await loadMedia(x.id)).toString('base64')})),mediaVariants:await sequential(variants,async x=>({...x,bytes:(await loadMedia(x.id,x.size)).toString('base64')}))})
  }
  throw fail(404,'Admin endpoint not found.');
 }
 if(path.startsWith('/media/')&&['GET','HEAD'].includes(method)){
  const id=path.slice(7),size=url.searchParams.get('size');if(!/^[\w-]+$/.test(id))throw fail(404,'File not found.');
  const m=await get('SELECT mime FROM media WHERE id=?',id);if(!m)throw fail(404,'File not found.');
  let variant=['small','thumb'].includes(size)?await get('SELECT mime FROM media_variants WHERE id=? AND size=?',id,size):null;
  const object=await env.MEDIA.get(id+'/'+(variant?size:'full'));if(!object)throw fail(404,'File not found.');
  const mime=variant?.mime||m.mime,headers={'Content-Type':mime,'Cache-Control':'public, max-age=3600','ETag':object.httpEtag,'Content-Length':String(object.size)};
  if(url.searchParams.get('download')==='1')headers['Content-Disposition']='attachment; filename="'+(mime==='application/pdf'?'certificate.pdf':'image.'+({'image/png':'png','image/webp':'webp','image/jpeg':'jpg'}[mime]||'bin'))+'"';
  else if(mime==='application/pdf')headers['Content-Disposition']='inline; filename="certificate.pdf"';
  if(req.headers['if-none-match']===object.httpEtag)return finish(304,null,headers);
  return finish(200,method==='HEAD'?null:object.body,headers);
 }
 if(path==='/robots.txt'){const allowed=(await content()).settings[0]?.indexable;return finish(200,allowed?'User-agent: *\nDisallow: /admin\nDisallow: /api/':'User-agent: *\nDisallow: /',{'Content-Type':'text/plain'})}
 if((path==='/admin'||path==='/admin/'||path==='/admin.html')&&method==='GET'){const a=await env.ASSETS.fetch(new Request(new URL('/admin.html',url)));return finish(a.status,a.body,{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'})}
 if(path.startsWith('/api/')||path.startsWith('/media/'))throw fail(404,'Page not found.');
 if(['GET','HEAD'].includes(method)){
  const known=['/','/index.html','/projects','/journey','/gallery','/art-gallery','/photography','/skills','/contact'].includes(path);
  if(!known){const a=await env.ASSETS.fetch(request);if(a.ok)return finish(a.status,a.body,a.headers);}
  const settings=(await content()).settings[0]||{},title=settings.title||'Sarthak | Portfolio',description=settings.description||'Developer portfolio of Sarthak Kumar Srivastav';
  const pageUrl=new URL(path==='/index.html'?'/':path,url.origin).href;let seoImage;
  try{const u=new URL(settings.seoImage||'/seo-share.png',url.origin);if(!['http:','https:'].includes(u.protocol))throw Error();seoImage=u.href}catch{seoImage=url.origin+'/seo-share.png'}
  const metas=[['name','description',description],['property','og:type','website'],['property','og:title',title],['property','og:description',description],['property','og:url',pageUrl],['property','og:image',seoImage],['name','twitter:card','summary_large_image'],['name','twitter:title',title],['name','twitter:description',description],['name','twitter:image',seoImage]].map(([a,k,v])=>'<meta '+a+'="'+esc(k)+'" content="'+esc(v)+'">').join('');
  const a=await env.ASSETS.fetch(new Request(new URL('/index.html',url)));if(!a.ok)throw fail(503,'Frontend not built.');
  const html=(await a.text()).replace(/<title>.*?<\/title>/,()=>'<title>'+esc(title)+'</title>').replace('</head>',()=>metas+'<link rel="canonical" href="'+esc(pageUrl)+'"></head>');
  return finish(known?200:404,method==='HEAD'?null:html,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache',...(!settings.indexable||!known?{'X-Robots-Tag':'noindex'}:{})});
 }
 throw fail(404,'Page not found.');
 }catch(e){if(e.code>=400&&e.code<600)return json(res,e.code,{error:e.message});console.error('Worker error:',e.message);return json(res,500,{error:'Something went wrong. Please try again.'});}
},async scheduled(_event,env){const t=Date.now();await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE expires<=?').bind(t),env.DB.prepare('DELETE FROM limits WHERE until<=?').bind(t)])}};
