import {DatabaseSync,backup} from 'node:sqlite';
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
const source=resolve(process.env.DATA_DIR||'data','portfolio.sqlite');
const target=resolve(process.argv[2]||'portfolio-backup-'+new Date().toISOString().replace(/[:.]/g,'-')+'.sqlite');
if(!existsSync(source))throw Error('No portfolio database found. Start the server first.');
if(existsSync(target))throw Error('Backup target already exists. Choose a different file.');
const db=new DatabaseSync(source,{readOnly:true});
try{await backup(db,target);console.log('Database backup written:',target)}finally{db.close()}
