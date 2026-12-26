// Import a consistent SQLite backup into a NEW D1 database before first login/deploy.
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {cli,query,bucket,config} from './cli.mjs';
const source=process.argv[2];
if(!source||!process.argv.includes('--confirm-fresh-target'))throw Error('Usage: npm run cf:import-sqlite -- <consistent-backup.sqlite> --confirm-fresh-target. Target must be new and not serving traffic.');
if(config.d1_databases[0].database_id.startsWith('00000000-'))throw Error('D1 binding missing.');
const local=new DatabaseSync(resolve(source),{readOnly:true});const dir=mkdtempSync(join(tmpdir(),'portfolio-migration-'));
const sqlLiteral=v=>v===null||v===undefined?'NULL':typeof v==='number'?String(v):"'"+String(v).replaceAll("'","''")+"'";
const insert=(table,cols,values)=>'INSERT INTO '+table+'('+cols.join(',')+') VALUES('+values.map(sqlLiteral).join(',')+');';
const tables=Object.fromEntries(local.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x=>[x.name,true]));
const rows=(t)=>tables[t]?local.prepare('SELECT * FROM '+t).all():[];
const safeId=id=>{if(!/^[\w-]+$/.test(id))throw Error('Unsupported media ID');return id};
try{
 const counts=query("SELECT (SELECT COUNT(*) FROM admin) AS admin,(SELECT COUNT(*) FROM media) AS media,(SELECT COUNT(*) FROM messages) AS messages,(SELECT COUNT(*) FROM audit) AS audit");
 if(Object.values(counts[0]).some(Number))throw Error('Target already contains user data or login history. Migration cancelled.');
 const seed=JSON.parse(readFileSync('server/seed.json','utf8')),expected=new Map(Object.entries(seed).flatMap(([section,records])=>records.map(({id,archived,...body})=>[section+':'+id,{body,archived:archived?1:0}]))); 
 const existing=query('SELECT section,id,body,archived FROM content');
 if(existing.length!==expected.size||existing.some(r=>{const x=expected.get(r.section+':'+r.id);return !x||JSON.stringify(JSON.parse(r.body))!==JSON.stringify(x.body)||r.archived!==x.archived}))throw Error('Target content differs from original seed. Migration cancelled.');
 const statements=['DELETE FROM content;','DELETE FROM sessions;','DELETE FROM limits;','DELETE FROM meta;'];
 for(const r of rows('content'))statements.push(insert('content',['section','id','body','archived','updated'],[r.section,r.id,r.body,r.archived,r.updated]));
 for(const r of rows('admin'))statements.push(insert('admin',['id','username','salt','hash'],[r.id,r.username,r.salt,r.hash]));
 for(const r of rows('messages'))statements.push(insert('messages',['id','name','email','subject','message','status','created','company','opportunity'],[r.id,r.name,r.email,r.subject,r.message,r.status,r.created,r.company||'',r.opportunity||'']));
 for(const r of rows('audit'))statements.push(insert('audit',['id','action','created'],[r.id,r.action,r.created]));
 const upload=(key,data,mime)=>{const fp=join(dir,'object.bin');writeFileSync(fp,data,{mode:0o600});cli(['r2','object','put',bucket+'/'+key,'--remote','--file',fp,'--content-type',mime]);};
 for(const r of rows('media')){const id=safeId(r.id),bytes=Buffer.from(r.bytes);upload(id+'/full',bytes,r.mime);statements.push(insert('media',['id','name','mime','size','digest','created'],[id,r.name,r.mime,bytes.length,createHash('sha256').update(bytes).digest('hex'),r.created]));}
 for(const r of rows('media_variants')){const id=safeId(r.id),size=r.size;if(!['small','thumb'].includes(size))throw Error('Unsupported variant');const bytes=Buffer.from(r.bytes);upload(id+'/'+size,bytes,r.mime);statements.push(insert('media_variants',['id','size','mime','bytes_size'],[id,size,r.mime,bytes.length]));}
 for(const r of rows('meta'))statements.push(insert('meta',['key','value'],[r.key,r.value]));statements.push("INSERT OR IGNORE INTO meta VALUES('seeded','1');");
 const sql=join(dir,'data.sql');writeFileSync(sql,statements.join('\n'),{mode:0o600});cli(['d1','execute','DB','--remote','--file',sql]);
 console.log('Data imported. Source SQLite unchanged. Verify D1 counts and sign in after deploy; old sessions were deliberately not copied.');
}catch(e){console.error(e.message,'Do not deploy until the import succeeds; staged private R2 objects may remain after a failure.');process.exitCode=1;}finally{local.close();rmSync(dir,{recursive:true,force:true})}
