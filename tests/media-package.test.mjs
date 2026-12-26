import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {readZip,writeZip,mediaMime} from '../server/media-package.mjs';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aif8AAAAASUVORK5CYII=','base64');
const pdf=Buffer.from('%PDF-1.4\n%%EOF');
test('ZIP integrity and path checks',()=>{
 const zip=writeZip(new Map([['images/a.png',png],['pdfs/a.pdf',pdf]]));
 assert.deepEqual(readZip(zip).get('images/a.png'),png);
 assert.throws(()=>writeZip(new Map([['../oops',png]])),/Unsafe/);
 assert.throws(()=>mediaMime('a.pdf',png),/invalid media/);
 const corrupt=Buffer.from(zip);corrupt[45]^=1;assert.throws(()=>readZip(corrupt));
});
test('all media modules import atomically, preview without writes, export and re-import',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'package-test-'));
 const proc=spawn(process.execPath,['server/index.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',DATA_DIR:dir,INITIAL_ADMIN_PASSWORD:'Test-zip-password-123'},stdio:['ignore','pipe','inherit']});
 try{
  const port=await new Promise((resolve,reject)=>{proc.stdout.on('data',b=>{const m=b.toString().match(/port (\d+)/);if(m)resolve(m[1])});proc.on('exit',reject)});
  const base='http://127.0.0.1:'+port;
  const login=await fetch(base+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'Sarthak8922981928',password:'Test-zip-password-123'})});assert.equal(login.status,200);
  const cookie=login.headers.get('set-cookie').split(';')[0];
  const pack=(section,records)=>writeZip(new Map([['manifest.json',Buffer.from(JSON.stringify({section,records}))],['images/a.png',png],['pdfs/a.pdf',pdf]]));
  const send=(section,records,dryRun=false,auth=true)=>fetch(base+'/api/admin/import-package?section='+section+'&dryRun='+dryRun,{method:'POST',headers:{'Content-Type':'application/zip',...(auth?{Cookie:cookie}:{})},body:pack(section,records)});
  const rows=async()=>await (await fetch(base+'/api/admin/content',{headers:{Cookie:cookie}})).json();
  const files=async()=>await (await fetch(base+'/api/admin/media',{headers:{Cookie:cookie}})).json();
  const project={title:'ZIP project',image:'images/a.png',gallery:['images/a.png'],github:'https://example.com/repo'};
  assert.equal((await send('projects',[project],false,false)).status,401);
  const preview=await send('projects',[project],true);assert.equal(preview.status,200);assert.equal((await preview.json()).mediaCount,1);assert.equal((await files()).length,0);
  const invalid=await send('projects',[project,{title:'Bad',gallery:['images/missing.png']}]);assert.equal(invalid.status,400);assert.equal((await files()).length,0);
  assert.equal((await send('projects',[project])).status,200);
  const imported=(await rows()).projects.find(x=>x.title===project.title);assert.equal(imported.image,imported.gallery[0]);assert.equal(imported.github,project.github);assert.equal((await fetch(base+imported.image)).status,200);
  for(const [section,record] of [
   ['profile',{image:'images/a.png',aboutImage:'images/a.png',resume:'pdfs/a.pdf'}],
   ['photography',{title:'ZIP photo',image:'images/a.png'}],
   ['achievements',{title:'ZIP achievement',image:'images/a.png'}],
   ['journey',{title:'ZIP journey',certificate:'pdfs/a.pdf'}],
   ['certifications',{title:'ZIP certificate',image:'images/a.png',certificateUrl:'pdfs/a.pdf',credentialUrl:'https://example.com/verify'}]
  ])assert.equal((await send(section,[record])).status,200,section);
  const cert=(await rows()).certifications.find(x=>x.title==='ZIP certificate');assert.match(cert.certificateUrl,/^\/media\//);assert.equal(cert.credentialUrl,'https://example.com/verify');assert.equal((await files()).length,2);
  const certUpdate=await fetch(base+'/api/admin/import-package?section=certifications&updateExisting=true',{method:'POST',headers:{Cookie:cookie,'Content-Type':'application/zip'},body:pack('certifications',[{title:'ZIP certificate',description:'Updated without duplicate',image:'images/a.png'}])});assert.equal(certUpdate.status,200);assert.equal((await certUpdate.json()).updatedCount,1);
  const matches=(await rows()).certifications.filter(x=>x.title==='ZIP certificate');assert.equal(matches.length,1);assert.equal(matches[0].id,cert.id);assert.equal(matches[0].certificateUrl,cert.certificateUrl);
  const viewPdf=await fetch(base+cert.certificateUrl);assert.match(viewPdf.headers.get('content-disposition'),/^inline/);
  const downloadPdf=await fetch(base+cert.certificateUrl+'?download=1');assert.match(downloadPdf.headers.get('content-disposition'),/^attachment/);
  const home=await fetch(base+'/');const html=await home.text();assert.match(html,/property="og:image" content="http:\/\/127\.0\.0\.1:\d+\/seo-share.png"/);assert.equal((await fetch(base+'/seo-share.png')).status,200);assert.equal((await fetch(base+'/favicon.png')).status,200);
  const before=(await rows()).photography;
  const del=await fetch(base+'/api/admin/bulk',{method:'POST',headers:{Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify({section:'photography',ids:[before[0].id,before[1].id],action:'delete'})});assert.equal(del.status,200);assert.equal((await rows()).photography.length,before.length-2);
  const remain=(await rows()).photography;const atomic=await fetch(base+'/api/admin/bulk',{method:'POST',headers:{Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify({section:'photography',ids:[remain[0].id,'unknown-id'],action:'delete'})});assert.equal(atomic.status,404);assert.equal((await rows()).photography.length,remain.length);
  const wrong=await send('photography',[{title:'Invalid image',image:'pdfs/a.pdf'}]);assert.equal(wrong.status,400);
  const response=await fetch(base+'/api/admin/export-package?section=certifications',{headers:{Cookie:cookie}});assert.equal(response.status,200);
  const exported=readZip(Buffer.from(await response.arrayBuffer()));const manifest=JSON.parse(exported.get('manifest.json'));const item=manifest.records.find(x=>x.title==='ZIP certificate');assert.ok(exported.has(item.image));assert.ok(exported.has(item.certificateUrl));
  const importResponse=await fetch(base+'/api/admin/import-package?section=certifications&dryRun=true',{method:'POST',headers:{Cookie:cookie,'Content-Type':'application/zip'},body:writeZip(exported)});assert.equal(importResponse.status,200);
 }finally{proc.kill('SIGTERM');await once(proc,'exit');rmSync(dir,{recursive:true,force:true})}
});
