import {randomBytes,createHash} from 'node:crypto';
import {createInterface} from 'node:readline/promises';
import {config,query,cli} from './cli.mjs';
const username=config.vars.ADMIN_USERNAME;
if(!/^[\w.-]{1,80}$/.test(username))throw Error('Set a valid ADMIN_USERNAME in wrangler.jsonc first.');
const admin=query('SELECT username FROM admin WHERE id=1')[0];
const rl=createInterface({input:process.stdin,output:process.stdout});
try{
 if(admin){
  if(!process.argv.includes('--rotate'))throw Error('Admin already exists. No changes made. Use --rotate only if you intend to replace the existing password.');
  if(await rl.question('This replaces the current admin password and signs out existing sessions. Type ROTATE: ')!=='ROTATE')throw Error('Cancelled.');
 }
 // Random 256-bit secret, not a human-selected password. Store only a salted digest.
 const secret=randomBytes(32).toString('base64url'),salt='key-v1:'+randomBytes(16).toString('hex');
 const digest=createHash('sha256').update(salt+'\0'+secret).digest('hex');
 cli(['d1','execute','DB','--remote','--command',admin?
  "UPDATE admin SET username='"+username+"',salt='"+salt+"',hash='"+digest+"' WHERE id=1; DELETE FROM sessions;":
  "INSERT INTO admin(id,username,salt,hash) VALUES(1,'"+username+"','"+salt+"','"+digest+"');"]);
 console.log('\nAdmin user ID: '+username+'\nGenerated admin password: '+secret+'\nSave this privately in your password manager. Do not share it. It will not be displayed again.');
}catch(e){console.error(e.message);process.exitCode=1;}finally{rl.close()}
