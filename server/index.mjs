import http from 'node:http';
import {performance,monitorEventLoopDelay} from 'node:perf_hooks';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes,randomUUID,createHash,scryptSync,timingSafeEqual} from 'node:crypto';
import {gzipSync,brotliCompressSync,constants as zconst} from 'node:zlib';
import legacyGithub from '../api/github.js';
import legacyContributions from '../api/github-contributions.js';
import legacyLeetcode from '../api/leetcode.js';
import {schema,sectionKeys} from '../public/schema.js';
import {readZip,writeZip,mediaMime,mediaFields,MAX_ZIP} from './media-package.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'), data=resolve(process.env.DATA_DIR||resolve(root,'data'));
mkdirSync(data,{recursive:true});
const db=new DatabaseSync(resolve(data,'portfolio.sqlite'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA synchronous=NORMAL;
CREATE TABLE IF NOT EXISTS content(section TEXT,id TEXT,body TEXT NOT NULL,archived INTEGER DEFAULT 0,updated TEXT DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(section,id));
CREATE TABLE IF NOT EXISTS admin(id INTEGER PRIMARY KEY CHECK(id=1),username TEXT NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY,name TEXT,mime TEXT,bytes BLOB,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS messages(id TEXT PRIMARY KEY,name TEXT,email TEXT,subject TEXT,message TEXT,status TEXT DEFAULT 'unread',created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS limits(key TEXT PRIMARY KEY,count INTEGER,until INTEGER);
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,action TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY,value TEXT);
CREATE TABLE IF NOT EXISTS media_variants(id TEXT NOT NULL,size TEXT NOT NULL,mime TEXT NOT NULL,bytes BLOB NOT NULL,PRIMARY KEY(id,size),FOREIGN KEY(id) REFERENCES media(id) ON DELETE CASCADE);
CREATE INDEX IF NOT EXISTS content_visibility ON content(archived,section);
CREATE INDEX IF NOT EXISTS messages_status_created ON messages(status,created DESC);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
CREATE INDEX IF NOT EXISTS limits_expiry ON limits(until);
`);
for(const col of ['company','opportunity'])try{db.exec("ALTER TABLE messages ADD COLUMN "+col+" TEXT DEFAULT ''")}catch{}
const seed=JSON.parse(readFileSync(resolve(root,'server/seed.json')));
const boot=JSON.parse(readFileSync(resolve(root,'server/bootstrap.json')));
let publicCache=null,publicPayload=null;
const statements=new Map();
function stmt(sql){if(!statements.has(sql))statements.set(sql,db.prepare(sql));return statements.get(sql)}
const get=(sql,...params)=>stmt(sql).get(...params),all=(sql,...params)=>stmt(sql).all(...params),run=(sql,...params)=>{const r=stmt(sql).run(...params);if(/^(INSERT INTO|UPDATE|DELETE FROM) content\b/i.test(sql)){publicCache=null;publicPayload=null}return r};
if(!get("SELECT value FROM meta WHERE key='seeded'")){
 db.exec('BEGIN');try{for(const [section,rows] of Object.entries(seed))for(const row of rows){const {id,archived,...body}=row;run('INSERT INTO content(section,id,body,archived) VALUES(?,?,?,?)',section,id,JSON.stringify(body),archived?1:0)}
 const password=process.env.INITIAL_ADMIN_PASSWORD;
 if(password&&(password.length<12||password.length>128||password.trim()!==password))throw Error('INITIAL_ADMIN_PASSWORD must be 12–128 characters without surrounding whitespace.');
 const salt=password?randomBytes(16).toString('hex'):boot.salt;
 run('INSERT INTO admin VALUES(1,?,?,?)',boot.username,salt,password?scryptSync(password,salt,64).toString('hex'):boot.hash);run("INSERT INTO meta VALUES('seeded','1')");db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
}
// Legacy gallery remains in old database backups; migrate unique images once, never overwrite photography.
if(!get("SELECT value FROM meta WHERE key='photography-only-v1'")){
 db.exec('BEGIN');try{
 const existing=new Set(all("SELECT body FROM content WHERE section='photography'").map(r=>JSON.parse(r.body).image).filter(Boolean));
 for(const row of all("SELECT * FROM content WHERE section='gallery'")){
  const original=JSON.parse(row.body);if(!original.image||existing.has(original.image))continue;
  const id='legacy-photo-'+row.id;run('INSERT OR IGNORE INTO content(section,id,body,archived) VALUES(?,?,?,?)','photography',id,JSON.stringify({title:original.title||'Photograph',image:original.image,category:'Photography',year:original.year||'',description:original.description||'',alt:original.alt||'',type:'photo',featured:false,order:original.order||999}),row.archived);existing.add(original.image);
 }
 for(const row of all("SELECT id,body FROM content WHERE section='navigation'")){const b=JSON.parse(row.body);if(['gallery','art gallery','art-gallery'].includes(String(b.title||'').toLowerCase())||['/gallery','#gallery','/art-gallery','#art-gallery'].includes(b.href))run('UPDATE content SET body=? WHERE section=? AND id=?',JSON.stringify({...b,title:'Photography',href:'#photography'}),'navigation',row.id)}
 run("INSERT INTO meta VALUES('photography-only-v1','1')");db.exec('COMMIT')
 }catch(err){db.exec('ROLLBACK');throw err}
}
const sha=s=>createHash('sha256').update(s).digest('hex');
const now=()=>Date.now(), hash=(password,salt)=>scryptSync(password,salt,64).toString('hex');
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const audit=action=>run('INSERT INTO audit(action) VALUES(?)',action);
const fail=(code,message)=>Object.assign(new Error(message),{code});
const clean=(v,max=500)=>String(v??'').trim().slice(0,max);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const content=(admin=false)=>{
 if(!admin&&publicCache)return publicCache;
 const out=Object.fromEntries(Object.keys(schema).map(k=>[k,[]]));
 for(const row of all('SELECT * FROM content '+(admin?'':'WHERE archived=0'))){
  if(out[row.section])out[row.section].push({...JSON.parse(row.body),id:row.id,archived:!!row.archived,updated:row.updated});
 }
 for(const a of Object.values(out))a.sort((x,y)=>(x.order??0)-(y.order??0)||String(x.id).localeCompare(String(y.id)));
 if(!admin)publicCache=out;return out;
};
function rate(key,max,ms){
 const t=now(), row=get('SELECT * FROM limits WHERE key=?',key);
 if(row&&row.until>t&&row.count>=max)throw fail(429,'Too many attempts. Please try again later.');
 run('INSERT INTO limits VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET count=excluded.count,until=excluded.until',key,row&&row.until>t?row.count+1:1,row&&row.until>t?row.until:t+ms);
}
function session(req){const t=req.headers.cookie?.match(/(?:^|;\s*)portfolio_session=([a-f0-9]{64})(?:;|$)/)?.[1];return t&&get('SELECT token FROM sessions WHERE token=? AND expires>?',sha(t),now())?.token}
const secure=req=>process.env.COOKIE_SECURE==='true'||req.socket.encrypted||req.headers['x-forwarded-proto']==='https';
const cookie=(req,token,age)=>'portfolio_session='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+(secure(req)?'; Secure':'');
function issue(req,res){const token=randomBytes(32).toString('hex');run('INSERT INTO sessions VALUES(?,?)',sha(token),now()+8*3600000);res.setHeader('Set-Cookie',cookie(req,token,28800))}
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
async function body(req,max=8*1024*1024){
 if(!String(req.headers['content-type']).startsWith('application/json'))throw fail(415,'JSON required.');
 let size=0,chunks=[]; for await(const chunk of req){size+=chunk.length;if(size>max)throw fail(413,'Request is too large.');chunks.push(chunk)}
 try{const v=JSON.parse(Buffer.concat(chunks));if(!v||typeof v!=='object'||Array.isArray(v))throw Error();return v}catch{throw fail(400,'Invalid JSON.')}
}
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
const types={'.png':'image/png','.jpeg':'image/jpeg','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.pdf':'application/pdf','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.html':'text/html; charset=utf-8','.svg':'image/svg+xml'};
const staticCache=new Map();
let staticBytes=0;
function cachePut(key,value){if(staticCache.has(key)){staticBytes-=staticCache.get(key).length;staticCache.delete(key)}const size=value.length;if(size>8*1024*1024)return;while(staticBytes+size>48*1024*1024&&staticCache.size){const [k,v]=staticCache.entries().next().value;staticBytes-=v.length;staticCache.delete(k)}staticCache.set(key,value);staticBytes+=size}
function encoding(req){const options=String(req.headers['accept-encoding']||'').split(',').map(x=>x.trim().split(';'));const q=name=>{const a=options.find(x=>x[0]===name)||options.find(x=>x[0]==='*');return a?Number(a[1]?.trim().replace(/^q=/,'')??1):0};return q('br')>0&&q('br')>=q('gzip')?'br':q('gzip')>0?'gzip':null}
function sendBytes(req,res,bytes,mime,cache,status=200,key=null,extra={}){
 const etag='"'+sha(bytes)+'"';
 const enc=/^(text\/|application\/json|image\/svg)/.test(mime)&&bytes.length>=512?encoding(req):null;
 const headers={'Content-Type':mime,'Cache-Control':cache,'Vary':'Accept-Encoding','ETag':etag,...extra};
 if(req.headers['if-none-match']===etag&&status===200){res.writeHead(304,headers);return res.end()}
 let payload=bytes;
 if(enc){const ck=key?key+':'+enc+':'+etag:null;payload=ck&&staticCache.get(ck);if(!payload&&key?.startsWith(resolve(root,'dist/assets')+sep)){const sidecar=key+(enc==='br'?'.br':'.gz');if(existsSync(sidecar)){payload=readFileSync(sidecar);if(ck)cachePut(ck,payload)}}if(!payload){payload=enc==='br'?brotliCompressSync(bytes,{params:{[zconst.BROTLI_PARAM_QUALITY]:4}}):gzipSync(bytes);if(ck)cachePut(ck,payload)}headers['Content-Encoding']=enc}
 res.writeHead(status,{...headers,'Content-Length':payload.length});res.end(req.method==='HEAD'?undefined:payload);
}
function sendFile(req,res,name,replace=null,status=200,folder='public'){
 const dir=resolve(root,folder),fp=resolve(dir,name);if(!fp.startsWith(dir+sep)||!existsSync(fp))throw fail(404,'Not found.');
 let bytes=staticCache.get(fp);if(!bytes){bytes=readFileSync(fp);if(folder==='dist'&&name.startsWith('assets/'))cachePut(fp,bytes)}
 if(replace)bytes=Buffer.from(replace(bytes.toString()));
 const mime=types[extname(name)]||'application/octet-stream';
 const cache=folder==='dist'&&name.startsWith('assets/')?'public, max-age=31536000, immutable':name.endsWith('.html')?'no-store':'public, max-age=300';
 return sendBytes(req,res,bytes,mime,cache,status,fp);
}
function referenced(id){return all('SELECT body FROM content').some(r=>r.body.includes('/media/'+id))}
const statCache=new Map(), statPending=new Map();
async function stats(path,username,ip){
 const handlers={'/api/github':legacyGithub,'/api/github-contributions':legacyContributions,'/api/leetcode':legacyLeetcode};
 if(!/^[a-zA-Z0-9_-]{1,40}$/.test(username))throw fail(400,'Invalid username.');
 if(!content().activity.some(x=>x.value===username||x.githubUsername===username))throw fail(404,'Profile not configured.');
 const key=path+':'+username,cached=statCache.get(key);if(cached&&cached.until>now())return cached;
 if(statPending.has(key))return statPending.get(key);
 rate('stats:'+ip,30,60000);
 const pending=(async()=>{let status=200,result;const response={status(code){status=code;return this},json(value){result=value;return this}};
 try{await handlers[path]({method:'GET',query:{username}},response);const value={status,result,until:now()+15*60000};if(status===200){for(const [k,v] of statCache)if(v.until<now())statCache.delete(k);if(statCache.size>=128)statCache.delete(statCache.keys().next().value);statCache.set(key,value);return value}return cached||value}catch{return cached||{status:503,result:{error:'Statistics unavailable.'}}}finally{statPending.delete(key)}})();
 statPending.set(key,pending);return pending
}
const metrics={requests:0,errors:0,latencies:[]};const loop=monitorEventLoopDelay({resolution:20});loop.enable();
function telemetry(){const sorted=[...metrics.latencies].sort((a,b)=>a-b),m=process.memoryUsage(),round=n=>Math.round(n*10)/10;return {requests:metrics.requests,errors:metrics.errors,sampleSize:sorted.length,averageMs:round(sorted.reduce((a,b)=>a+b,0)/(sorted.length||1)),p95Ms:round(sorted[Math.max(0,Math.ceil(sorted.length*.95)-1)]||0),heapMB:round(m.heapUsed/1048576),rssMB:round(m.rss/1048576),eventLoopP95Ms:round(loop.percentile(95)/1e6),uptimeSeconds:process.uptime(),cacheEntries:staticCache.size,cacheMB:round(staticBytes/1048576),externalCacheEntries:statCache.size,externalPending:statPending.size}}
const server=http.createServer(async(req,res)=>{
 const started=performance.now();res.once('finish',()=>{metrics.requests++;if(res.statusCode>=500)metrics.errors++;metrics.latencies.push(performance.now()-started);if(metrics.latencies.length>500)metrics.latencies.shift()});
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
 try{
 const url=new URL(req.url,'http://localhost'), path=url.pathname, method=req.method, ip=req.socket.remoteAddress||'unknown';
 if(!['GET','HEAD'].includes(method)){
  const origin=req.headers.origin; if(origin){let host;try{host=new URL(origin).host}catch{}if(host!==req.headers.host)throw fail(403,'Cross-origin request blocked.')}
  if(req.headers['sec-fetch-site']==='cross-site')throw fail(403,'Cross-site request blocked.');
 }
 if(path==='/api/health'&&method==='GET')return json(res,200,{status:'ok'});
 if(path==='/api/content'&&method==='GET'){publicPayload??=Buffer.from(JSON.stringify(content()));return sendBytes(req,res,publicPayload,'application/json; charset=utf-8','public, no-cache',200,'content')}
 if(['/api/github','/api/github-contributions','/api/leetcode'].includes(path)&&method==='GET'){const r=await stats(path,url.searchParams.get('username')||'',ip);return json(res,r.status,r.result)}
 if(path==='/api/contact'&&method==='POST'){
  if(!content().contact[0]?.formEnabled)throw fail(403,'Contact form is disabled.');
  rate('contact:'+ip,8,3600000);const b=await body(req,20000);if(b.website)return json(res,200,{ok:true});
  const name=clean(b.name,120),email=clean(b.email,200),subject=clean(b.subject,200),message=clean(b.message,5000);
  if(!name||!subject||message.length<10||!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))throw fail(400,'Please provide a valid name, email, subject and message (at least 10 characters).');
  run('INSERT INTO messages(id,name,email,subject,message,company,opportunity) VALUES(?,?,?,?,?,?,?)',randomUUID(),name,email,subject,message,clean(b.company,200),clean(b.opportunityType,100));return json(res,201,{ok:true})
 }
 if(path==='/api/login'&&method==='POST'){
  rate('login:'+ip,8,15*60000);const b=await body(req,10000),a=get('SELECT * FROM admin WHERE id=1');
  const password=clean(b.password,200);
  if(!same(hash(password,a.salt),a.hash)||b.username!==a.username)throw fail(401,'Incorrect user ID or password.');
  run('DELETE FROM limits WHERE key=?','login:'+ip);run('DELETE FROM sessions WHERE expires<=?',now());issue(req,res);audit('Admin signed in');return json(res,200,{ok:true})
 }
 if(path.startsWith('/api/admin/')){
  const token=session(req);if(!token)throw fail(401,'Please sign in.');
  const sub=path.slice(11);
  if(sub==='performance'&&method==='GET')return json(res,200,telemetry());
  if(sub==='session'&&method==='GET')return json(res,200,{username:get('SELECT username FROM admin WHERE id=1').username});
  if(sub==='logout'&&method==='POST'){run('DELETE FROM sessions WHERE token=?',token);res.setHeader('Set-Cookie',cookie(req,'',0));return json(res,200,{ok:true})}
  if(sub==='password'&&method==='POST'){
   const b=await body(req,10000),a=get('SELECT * FROM admin WHERE id=1');rate('password:'+ip,5,900000);
   if(!same(hash(clean(b.current,200),a.salt),a.hash))throw fail(400,'Current password is incorrect.');
   if(typeof b.next!=='string'||b.next.length<12||b.next.length>128||b.next!==b.next.trim())throw fail(400,'Use 12–128 characters, without leading or trailing spaces.');
   const salt=randomBytes(16).toString('hex');run('UPDATE admin SET salt=?,hash=? WHERE id=1',salt,hash(b.next,salt));run('DELETE FROM sessions');issue(req,res);audit('Password changed');return json(res,200,{ok:true})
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
    const resolveMedia=(v,field)=>{
     if(typeof v!=='string'||!v)return v;
     const relative=v.startsWith('./')?v.slice(2):v;
     if(!files.has(relative)){
      if(/^(media|images|pdfs|files)\//.test(relative))throw fail(400,'Missing package file: '+relative);
      return v;
     }
     const bytes=files.get(relative),mime=mediaMime(relative,bytes);
     if((field.type==='image'||field.key==='gallery')&&!mime.startsWith('image/'))throw fail(400,'Expected an image: '+relative);
     if(!pending.has(relative)){
      const existingMedia=all('SELECT id FROM media WHERE mime=? AND bytes=?',mime,bytes)[0];
      pending.set(relative,{id:existingMedia?.id||randomUUID(),name:relative.split('/').pop(),mime,bytes,reuse:!!existingMedia});
     }
     return '/media/'+pending.get(relative).id;
    };
    b.records=b.records.map(record=>{
     if(!record||typeof record!=='object'||Array.isArray(record))return record;
     const copy={...record};for(const field of mediaFields(def)){
      if(!Object.hasOwn(copy,field.key))continue;
      copy[field.key]=field.key==='gallery'&&Array.isArray(copy[field.key])?copy[field.key].map(v=>resolveMedia(v,field)):resolveMedia(copy[field.key],field);
     }return copy;
    });
   }
   if(!Array.isArray(b.records)||!b.records.length||b.records.length>500||(def.single&&b.records.length!==1))throw fail(400,def.single?'Settings import requires exactly one record.':'Choose 1–500 records.');
   const existing=all('SELECT * FROM content WHERE section=?',section),old=def.single?existing[0]:null;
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
   db.exec('BEGIN');try{for(const m of pending.values())if(!m.reuse)run('INSERT INTO media(id,name,mime,bytes) VALUES(?,?,?,?)',m.id,m.name,m.mime,m.bytes);for(const {value,archived,target} of records){if(target)run('UPDATE content SET body=?,archived=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',JSON.stringify({...JSON.parse(target.body),...value}),archived?1:0,section,target.id);else run('INSERT INTO content(section,id,body,archived) VALUES(?,?,?,?)',section,randomUUID(),JSON.stringify(value),archived?1:0);}db.exec('COMMIT')}catch(err){db.exec('ROLLBACK');throw err}
   audit((packaged?'ZIP':'JSON')+' imported '+records.length+' '+section);return json(res,200,result);
  }
  if(sub==='export-package'&&method==='GET'){
   const section=url.searchParams.get('section');if(typeof section!=='string'||!Object.hasOwn(schema,section))throw fail(400,'Unknown module.');
   const def=schema[section],files=new Map();
   const pack=v=>{
    if(typeof v!=='string')return v;
    const match=v.match(/^\/media\/([\w-]+)$/);
    if(!match){
     // Resolve existing built-in media aliases without fetching arbitrary remote URLs.
     const assetDir=resolve(root,'dist/assets');
     const base=/^[a-zA-Z0-9_.-]+\.(png|jpe?g|webp)$/i.test(v)?v.replace(/\.[^.]+$/,''):null;
     let local=null,filename=null;
     if(base&&existsSync(assetDir)){filename=readdirSync(assetDir).find(n=>n.startsWith(base+'-')&&/^[A-Za-z0-9_-]{8,}\.webp$/.test(n.slice(base.length+1))&&!n.startsWith(base+'-small-')&&!n.startsWith(base+'-thumb-'));if(filename)local=resolve(assetDir,filename);}
     if(v==='/profile.jpeg'&&existsSync(resolve(root,'public/profile.jpeg'))){local=resolve(root,'public/profile.jpeg');filename='profile.jpeg';}
     if(v==='/resume.pdf'&&existsSync(resolve(root,'public/resume.pdf'))){local=resolve(root,'public/resume.pdf');filename='resume.pdf';}
     if(v==='/seo-share.png'&&existsSync(resolve(root,'public/seo-share.png'))){local=resolve(root,'public/seo-share.png');filename='seo-share.png';}
     if(!local)return v;
     const name='media/'+filename;files.set(name,readFileSync(local));return name;
    }
    const m=get('SELECT * FROM media WHERE id=?',match[1]);if(!m)throw fail(400,'Missing media: '+v);
    const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'}[m.mime];if(!ext)throw fail(400,'Unsupported stored media.');
    const name='media/'+m.id+'.'+ext;files.set(name,Buffer.from(m.bytes));return name;
   };
   const records=content(true)[section].map(row=>{
    const record=Object.fromEntries(def.fields.filter(f=>Object.hasOwn(row,f.key)).map(f=>[f.key,row[f.key]]));
    if(!def.single)record.archived=row.archived;
    for(const f of mediaFields(def)){if(!Object.hasOwn(record,f.key))continue;record[f.key]=f.key==='gallery'?record[f.key].map(pack):pack(record[f.key]);}return record;
   });
   files.set('manifest.json',Buffer.from(JSON.stringify({version:1,section,records},null,2)));
   const zip=writeZip(files);res.writeHead(200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="'+section+'-media.zip"','Cache-Control':'no-store','Content-Length':zip.length});return res.end(zip);
  }
  if(sub==='content'&&method==='GET')return json(res,200,content(true));
  if(sub==='overview'&&method==='GET')return json(res,200,{counts:all('SELECT section,archived,COUNT(*) AS count FROM content GROUP BY section,archived').filter(x=>schema[x.section]),messages:all('SELECT status,COUNT(*) AS count FROM messages GROUP BY status'),media:get('SELECT COUNT(*) AS count,COALESCE(SUM(length(bytes)),0) AS bytes FROM media'),audit:all('SELECT action,created FROM audit ORDER BY id DESC LIMIT 15')});
  if(sub==='bulk'&&method==='POST'){
   const b=await body(req,100000),def=schema[b.section];
   if(!def||def.single||!Array.isArray(b.ids)||!b.ids.length||b.ids.length>500||!['archive','restore','reorder','delete'].includes(b.action))throw fail(400,'Invalid bulk operation.');
   const ids=[...new Set(b.ids)];if(ids.some(id=>typeof id!=='string'||!get('SELECT id FROM content WHERE section=? AND id=?',b.section,id)))throw fail(404,'Record not found.');
   db.exec('BEGIN');try{for(const [index,id] of ids.entries()){if(b.action==='delete')run('DELETE FROM content WHERE section=? AND id=?',b.section,id);else if(b.action==='reorder'){const row=get('SELECT body FROM content WHERE section=? AND id=?',b.section,id);run('UPDATE content SET body=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',JSON.stringify({...JSON.parse(row.body),order:index}),b.section,id)}else run('UPDATE content SET archived=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',b.action==='archive'?1:0,b.section,id);}db.exec('COMMIT')}catch(err){db.exec('ROLLBACK');throw err}audit(b.action+' '+ids.length+' '+b.section);return json(res,200,{ok:true,count:ids.length});
  }
  const match=sub.match(/^content\/([a-z]+)(?:\/([\w-]+))?$/);
  if(match){const [,section,id]=match,def=schema[section];if(!def)throw fail(404,'Unknown section.');
   if(method==='POST'&&!id){if(def.single&&get('SELECT 1 FROM content WHERE section=?',section))throw fail(409,'This settings section already exists.');const b=await body(req),v=validate(section,b),rid=randomUUID();if(section==='sections'&&all('SELECT body FROM content WHERE section=?',section).some(r=>JSON.parse(r.body).key===v.key))throw fail(409,'Section already exists.');run('INSERT INTO content(section,id,body,archived) VALUES(?,?,?,?)',section,rid,JSON.stringify(v),b.archived?1:0);audit('Added '+section);return json(res,201,{id:rid})}
   if(id){const old=get('SELECT * FROM content WHERE section=? AND id=?',section,id);if(!old)throw fail(404,'Item not found.');
    if(method==='PUT'){const b=await body(req),v=validate(section,b);if(section==='sections'&&all('SELECT body FROM content WHERE section=? AND id<>?',section,id).some(r=>JSON.parse(r.body).key===v.key))throw fail(409,'Section already exists.');run('UPDATE content SET body=?,archived=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',JSON.stringify({...JSON.parse(old.body),...v}),def.single?0:b.archived?1:0,section,id);audit('Updated '+section);return json(res,200,{ok:true})}
    if(method==='PATCH'&&!def.single){const b=await body(req);run('UPDATE content SET archived=?,updated=CURRENT_TIMESTAMP WHERE section=? AND id=?',b.archived?1:0,section,id);audit((b.archived?'Archived ':'Restored ')+section);return json(res,200,{ok:true})}
    if(method==='DELETE'&&!def.single){run('DELETE FROM content WHERE section=? AND id=?',section,id);audit('Deleted '+section);return json(res,200,{ok:true})}
   }
  }
  if(sub==='messages'&&method==='GET')return json(res,200,all('SELECT * FROM messages ORDER BY created DESC'));
  const msg=sub.match(/^messages\/([\w-]+)$/);
  if(msg){if(method==='PATCH'){const b=await body(req);if(!['read','unread','archived'].includes(b.status))throw fail(400,'Invalid status.');run('UPDATE messages SET status=? WHERE id=?',b.status,msg[1]);return json(res,200,{ok:true})}if(method==='DELETE'){run('DELETE FROM messages WHERE id=?',msg[1]);audit('Deleted message');return json(res,200,{ok:true})}}
  if(sub==='media'&&method==='GET')return json(res,200,all('SELECT id,name,mime,length(bytes) AS size,created FROM media ORDER BY created DESC').map(x=>({...x,url:'/media/'+x.id,used:referenced(x.id)})));
  if(sub==='media'&&method==='POST'){
   const b=await body(req,12*1024*1024),name=clean(b.name,150),mime=b.mime;
   if(typeof b.base64!=='string'||b.base64.length>7*1024*1024||!['image/jpeg','image/png','image/webp','application/pdf'].includes(mime))throw fail(400,'Upload JPG, PNG, WebP or PDF (max 5 MB).');
   const bytes=Buffer.from(b.base64,'base64');const valid=mime==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:mime==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):mime==='image/webp'?bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP':bytes.toString('ascii',0,5)==='%PDF-';
   if(!valid||bytes.length>5*1024*1024)throw fail(400,'Invalid or oversized file.');
   const id=randomUUID(),variants=[];
   if(mime.startsWith('image/'))for(const size of ['small','thumb']){const value=b.variants?.[size];if(value===undefined)continue;if(typeof value!=='string'||value.length>1400000)throw fail(400,'Invalid thumbnail.');const v=Buffer.from(value,'base64');if(v.toString('ascii',0,4)!=='RIFF'||v.toString('ascii',8,12)!=='WEBP')throw fail(400,'Invalid thumbnail image.');variants.push([size,v]);}
   db.exec('BEGIN');try{run('INSERT INTO media(id,name,mime,bytes) VALUES(?,?,?,?)',id,name,mime,bytes);for(const [size,v] of variants)run('INSERT INTO media_variants VALUES(?,?,?,?)',id,size,'image/webp',v);db.exec('COMMIT')}catch(error){db.exec('ROLLBACK');throw error}
   audit('Uploaded media');return json(res,201,{id,url:'/media/'+id})
  }
  const media=sub.match(/^media\/([\w-]+)$/);if(media&&method==='DELETE'){if(referenced(media[1]))throw fail(409,'Remove this file from its content items first.');run('DELETE FROM media WHERE id=?',media[1]);audit('Deleted media');return json(res,200,{ok:true})}
  if(sub==='export'&&method==='GET'){res.setHeader('Content-Disposition','attachment; filename="portfolio-backup.json"');return json(res,200,{version:2,exported:new Date().toISOString(),content:content(true),messages:all('SELECT * FROM messages'),media:all('SELECT * FROM media').map(x=>({...x,bytes:Buffer.from(x.bytes).toString('base64')})),mediaVariants:all('SELECT * FROM media_variants').map(x=>({...x,bytes:Buffer.from(x.bytes).toString('base64')}))})}
  throw fail(404,'Admin endpoint not found.');
 }
 if(path.startsWith('/media/')&&method==='GET'){const id=path.slice(7),size=url.searchParams.get('size');const requested=['small','thumb'].includes(size)?get('SELECT mime,bytes FROM media_variants WHERE id=? AND size=?',id,size):null;const m=requested||get('SELECT mime,bytes FROM media WHERE id=?',id);if(!m)throw fail(404,'File not found.');return sendBytes(req,res,Buffer.from(m.bytes),m.mime,'public, max-age=3600',200,null,url.searchParams.get('download')==='1'?{'Content-Disposition':'attachment; filename="'+(m.mime==='application/pdf'?'certificate.pdf':'image.'+({'image/png':'png','image/webp':'webp','image/jpeg':'jpg'}[m.mime]||'bin'))+'"'}:m.mime==='application/pdf'?{'Content-Disposition':'inline; filename="certificate.pdf"'}:{})}
 if(path==='/robots.txt'){const allowed=content().settings[0]?.indexable;res.writeHead(200,{'Content-Type':'text/plain'});return res.end(allowed?'User-agent: *\nDisallow: /admin\nDisallow: /api/':'User-agent: *\nDisallow: /')}
 if(['/admin.js','/common.js','/schema.js','/style.css','/admin.css','/favicon.svg','/favicon.png'].includes(path)&&method==='GET')return sendFile(req,res,path.slice(1));
 if((path==='/admin'||path==='/admin/')&&method==='GET'){res.setHeader('X-Robots-Tag','noindex, nofollow');return sendFile(req,res,'admin.html')}
 if(method==='GET'&&path.startsWith('/assets/')&&!/\.(br|gz)$/.test(path))return sendFile(req,res,path.slice(1),null,200,'dist');
 if(method==='GET'&&['/profile.jpeg','/icons.svg','/resume.pdf','/seo-share.png'].includes(path))return sendFile(req,res,path.slice(1));
 if(method==='GET'&&!path.startsWith('/api/')&&!path.startsWith('/media/')){
 const settings=content().settings[0]||{},known=['/','/projects','/journey','/gallery','/art-gallery','/photography','/skills','/contact'].includes(path);
 if(!settings.indexable||!known)res.setHeader('X-Robots-Tag','noindex');
 if(!existsSync(resolve(root,'dist/index.html')))throw fail(503,'Frontend not built. Run npm run build.');
 const title=settings.title||'Sarthak | Portfolio',description=settings.description||'Developer portfolio of Sarthak Kumar Srivastav';
 let origin;try{const configured=process.env.APP_BASE_URL||((secure(req)?'https':'http')+'://'+req.headers.host);const parsed=new URL(configured);if(!['https:','http:'].includes(parsed.protocol))throw Error();origin=parsed.origin}catch{origin='http://localhost:'+server.address().port}
 const pageUrl=new URL(path,origin).href;
 let seoImage;try{const raw=String(settings.seoImage||'/seo-share.png');const u=new URL(raw,origin);if(!['http:','https:'].includes(u.protocol))throw Error();seoImage=u.href}catch{seoImage=origin+'/seo-share.png'}
 const metas=[['name','description',description],['property','og:type','website'],['property','og:title',title],['property','og:description',description],['property','og:url',pageUrl],['property','og:image',seoImage],['property','og:image:alt','Sarthak Kumar Srivastav — Developer Portfolio'],['name','twitter:card','summary_large_image'],['name','twitter:title',title],['name','twitter:description',description],['name','twitter:image',seoImage]].map(([a,k,v])=>'<meta '+a+'="'+esc(k)+'" content="'+esc(v)+'">').join('');
 return sendFile(req,res,'index.html',html=>html.replace(/<title>.*?<\/title>/,()=>'<title>'+esc(title)+'</title>').replace('</head>',()=>metas+'<link rel="canonical" href="'+esc(pageUrl)+'"></head>'),known?200:404,'dist')}
 throw fail(404,'Page not found.');
 }catch(e){if(e.code>=400&&e.code<600)return json(res,e.code,{error:e.message});console.error(e);if(!res.headersSent)json(res,500,{error:'Something went wrong. Please try again.'});else res.end()}
});
server.requestTimeout=30000;server.headersTimeout=10000;
const port=Number(process.env.PORT||3000);server.listen(port,process.env.HOST||'0.0.0.0',()=>console.log('Portfolio running on port '+server.address().port));
const timer=setInterval(()=>{run('DELETE FROM sessions WHERE expires<=?',now());run('DELETE FROM limits WHERE until<=?',now())},3600000);timer.unref();
function stop(){clearInterval(timer);loop.disable();server.close(()=>{db.close();process.exit(0)})}process.on('SIGTERM',stop);process.on('SIGINT',stop);
