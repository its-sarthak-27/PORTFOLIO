import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
const folder=mkdtempSync(join(tmpdir(),'portfolio-test-'));
let proc,base,cookie='';
async function start(){
 proc=spawn(process.execPath,['server/index.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',DATA_DIR:folder},stdio:['ignore','pipe','inherit']});
 const port=await new Promise((resolve,reject)=>{proc.stdout.on('data',b=>{const m=b.toString().match(/port (\d+)/);if(m)resolve(m[1])});proc.on('exit',c=>reject(Error('Server exited: '+c)))});
 base='http://127.0.0.1:'+port;
}
async function stop(){if(proc&&!proc.killed){proc.kill('SIGTERM');await once(proc,'exit')}}
async function req(path,method='GET',data,auth=false){
 const res=await fetch(base+path,{method,headers:{...(data!==undefined?{'Content-Type':'application/json'}:{}),...(auth?{Cookie:cookie}:{})},...(data!==undefined?{body:JSON.stringify(data)}:{})});return {status:res.status,body:await res.json(),cookie:res.headers.get('set-cookie')};
}
test('portfolio public routes, authentication, CMS, upload, inbox and persistence',async()=>{
 await start();
 try{
 const home=await fetch(base+'/');assert.equal(home.status,200);assert.match(await home.text(),/Sarthak/i);
 for(const path of ['/projects','/journey','/gallery','/photography','/contact','/admin','/admin.js'])assert.equal((await fetch(base+path)).status,200);
 const cached=await fetch(base+'/api/content',{headers:{'Accept-Encoding':'br'}});assert.equal(cached.headers.get('content-encoding'),'br');const etag=cached.headers.get('etag');assert.equal((await fetch(base+'/api/content',{headers:{'If-None-Match':etag}})).status,304);
 const original=await req('/api/content');assert.equal(original.body.projects.length,7);assert.equal(original.body.photography.length,16);assert.equal(original.body.skills.length,25);assert.equal(original.body.gallery,undefined);assert.equal((await req('/api/health')).body.status,'ok');assert.equal((await req('/api/admin/performance')).status,401);
 assert.equal((await req('/api/admin/content')).status,401);assert.equal((await req('/api/admin/content/projects','POST',{title:'Denied'})).status,401);
 assert.equal((await req('/api/login','POST',{username:'wrong',password:'wrong'})).status,401);
 // Initial credential supplied at test time; bootstrap hash is tested separately in smoke run.
 const pass=process.env.TEST_ADMIN_PASSWORD;if(!pass)throw Error('Set TEST_ADMIN_PASSWORD to the initial admin password.');
 const login=await req('/api/login','POST',{username:'Sarthak8922981928',password:pass});assert.equal(login.status,200);cookie=login.cookie.split(';')[0];assert.match(login.cookie,/HttpOnly/);assert.match(login.cookie,/SameSite=Strict/);
 assert.equal((await req('/api/admin/session','GET',undefined,true)).status,200);const perf=await req('/api/admin/performance','GET',undefined,true);assert.equal(perf.status,200);assert.ok(perf.body.requests>0&&perf.body.sampleSize<=500&&perf.body.heapMB>0);
 const importPath='/api/admin/import';
 const batch={section:'skills',records:[{title:'JSON skill one',category:'Tools'},{title:'JSON skill two',category:'Frontend'}]};
 assert.equal((await req(importPath,'POST',batch)).status,401);
 assert.equal((await req(importPath,'POST',{...batch,dryRun:true},true)).body.count,2);
 assert.equal((await req('/api/content')).body.skills.length,25);
 assert.equal((await req(importPath,'POST',{...batch,records:[batch.records[0],{title:'Invalid',order:'wrong'}]},true)).status,400);
 assert.equal((await req('/api/content')).body.skills.length,25);
 assert.equal((await req(importPath,'POST',batch,true)).body.count,2);
 assert.equal((await req('/api/content')).body.skills.length,27);
 assert.equal((await req(importPath,'POST',{section:'header',records:[{brandNameSize:22}]},true)).status,200);
 const changedHeader=(await req('/api/content')).body.header[0];
 assert.equal(changedHeader.brandNameSize,22);assert.equal(changedHeader.brand,original.body.header[0].brand);
 assert.equal((await req(importPath,'POST',{section:'header',records:[{brandNameSize:500}]},true)).status,400);
 assert.equal((await req(importPath,'POST',{section:'projects',records:[{title:'Unsafe',github:'javascript:alert(1)'}]},true)).status,400);
 assert.equal((await req(importPath,'POST',{section:'sections',records:[{title:'Duplicate',key:original.body.sections[0].key}]},true)).status,400);
 const project=original.body.projects[0];assert.equal((await req('/api/admin/content/projects/'+project.id,'PUT',project,true)).status,200);
 const html=await (await fetch(base+'/')).text();const asset=html.match(/src="(\/assets\/[^"]+)"/)[1];const assetRes=await fetch(base+asset);assert.equal(assetRes.status,200);assert.match(assetRes.headers.get('content-type'),/javascript/);
 const add=await req('/api/admin/content/projects','POST',{title:'Test project',category:'Testing',description:'Test description',order:50},true);assert.equal(add.status,201);const id=add.body.id;
 assert.equal((await req('/api/admin/bulk','POST',{section:'projects',ids:[id],action:'archive'},true)).status,200);assert.ok(!(await req('/api/content')).body.projects.some(x=>x.id===id));assert.equal((await req('/api/admin/bulk','POST',{section:'projects',ids:[id],action:'restore'},true)).status,200);
 assert.equal((await req('/api/admin/content/projects/'+id,'PUT',{title:'Changed',order:50,github:'javascript:alert(1)'},true)).status,400);
 assert.equal((await req('/api/admin/content/projects/'+id,'PUT',{title:'Changed',order:50},true)).status,200);
 assert.ok((await req('/api/content')).body.projects.some(x=>x.title==='Changed'));
 assert.equal((await req('/api/admin/content/projects/'+id,'PATCH',{archived:true},true)).status,200);
 assert.ok(!(await req('/api/content')).body.projects.some(x=>x.id===id));
 assert.equal((await req('/api/admin/content/projects/'+id,'PATCH',{archived:false},true)).status,200);
 const img=await req('/api/admin/media','POST',{name:'test.png',mime:'image/png',base64:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aif8AAAAASUVORK5CYII='},true);assert.equal(img.status,201);assert.equal((await fetch(base+img.body.url)).status,200);
 assert.equal((await req('/api/admin/media','POST',{name:'bad.svg',mime:'image/svg+xml',base64:'PHN2Zz4='},true)).status,400);
 assert.equal((await req('/api/admin/content/projects/'+id,'PUT',{title:'Changed',image:img.body.url},true)).status,200);
 assert.equal((await req('/api/admin/media/'+img.body.id,'DELETE',undefined,true)).status,409);
 assert.equal((await req('/api/contact','POST',{name:'Visitor',email:'visitor@example.com',subject:'Hello',message:'This is an integration test message.'})).status,201);
 const messages=await req('/api/admin/messages','GET',undefined,true);assert.equal(messages.body.length,1);assert.equal((await req('/api/admin/messages/'+messages.body[0].id,'PATCH',{status:'read'},true)).status,200);
 const cross=await fetch(base+'/api/admin/content/projects',{method:'POST',headers:{Cookie:cookie,Origin:'https://evil.example','Content-Type':'application/json'},body:JSON.stringify({title:'Cross site'})});assert.equal(cross.status,403);
 await stop();await start();
 assert.ok((await req('/api/content')).body.projects.some(x=>x.id===id));
 assert.equal((await req('/api/admin/content/projects/'+id,'DELETE',undefined,true)).status,200);
 assert.equal((await req('/api/admin/media/'+img.body.id,'DELETE',undefined,true)).status,200);
 assert.equal((await req('/api/admin/export','GET',undefined,true)).status,200);
 const password=await req('/api/admin/password','POST',{current:pass,next:'New-test-password-123'},true);assert.equal(password.status,200);
 assert.equal((await req('/api/admin/session','GET',undefined,true)).status,401);
 cookie=password.cookie.split(';')[0];assert.equal((await req('/api/admin/logout','POST',{},true)).status,200);
 assert.equal((await req('/api/admin/session','GET',undefined,true)).status,401);
 }finally{await stop();rmSync(folder,{recursive:true,force:true})}
});
