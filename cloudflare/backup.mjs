// Run while admin edits/uploads are paused. D1 and R2 backups are not a cross-service snapshot.
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {cli,query,bucket} from './cli.mjs';
const dir=join('cf-backup-private',new Date().toISOString().replaceAll(':','-'));mkdirSync(dir,{recursive:true,mode:0o700});
cli(['d1','export','DB','--remote','--output',join(dir,'database.sql')]);
const all=query("SELECT id,'full' AS size FROM media UNION ALL SELECT id,size FROM media_variants");
for(const {id,size} of all){if(!/^[\w-]+$/.test(id)||!['full','small','thumb'].includes(size))throw Error('Unsafe backup object key');const folder=join(dir,'media',id);mkdirSync(folder,{recursive:true,mode:0o700});cli(['r2','object','get',bucket+'/'+id+'/'+size,'--remote','--file',join(folder,size)]);}
writeFileSync(join(dir,'manifest.json'),JSON.stringify({bucket,objects:all},null,2),{mode:0o600});
console.log('Private backup:',dir,'Store securely — it contains private account and contact data.');
