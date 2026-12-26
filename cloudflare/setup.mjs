import {readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createInterface} from 'node:readline/promises';
const cli='node_modules/wrangler/bin/wrangler.js',configPath='wrangler.jsonc';
const cfg=JSON.parse(readFileSync(configPath,'utf8'));
const placeholder='00000000-0000-0000-0000-000000000000';
const rl=createInterface({input:process.stdin,output:process.stdout});
function run(args,capture=false){
 const p=spawnSync(process.execPath,[cli,...args],{encoding:'utf8',stdio:capture?['ignore','pipe','pipe']:'inherit',env:{...process.env,WRANGLER_SEND_METRICS:'false',WRANGLER_HIDE_BANNER:'true'}});
 if(p.status!==0){if(capture)console.error(p.stderr||p.stdout);throw new Error('Wrangler failed: '+args.join(' '))}
 return p.stdout||'';
}
try{
 run(['whoami']);
 console.log('Worker:',cfg.name,'| D1:',cfg.d1_databases[0].database_name,'| R2:',cfg.r2_buckets[0].bucket_name);
 console.log('R2 may require billing activation; usage above its free allowance is billed. Check plan before proceeding.');
 if(await rl.question('Confirm this is your intended Cloudflare account and NEW portfolio resources. Type CREATE: ')!=='CREATE')throw Error('Cancelled.');
 if(cfg.d1_databases[0].database_id===placeholder){
  const name=cfg.d1_databases[0].database_name;
  const existing=JSON.parse(run(['d1','list','--json'],true));
  if(existing.some(x=>x.name===name))throw Error('A D1 database with that name exists. Confirm ownership and fill database_id in wrangler.jsonc, or choose a new name. No existing database was changed.');
  const output=run(['d1','create',name,'--location','apac','--update-config=false'],true);
  const id=output.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0];
  if(!id)throw Error('Database created but its ID was not parsed. Run wrangler d1 list and fill database_id.');
  cfg.d1_databases[0].database_id=id;writeFileSync(configPath,JSON.stringify(cfg,null,2)+'\n');
  console.log('D1 database ID saved.');
 }
 const bucket=cfg.r2_buckets[0].bucket_name;
 const buckets=run(['r2','bucket','list'],true);
 if(!buckets.split(/\s+/).includes(bucket)){
  run(['r2','bucket','create',bucket,'--location','apac','--update-config=false']);
 }else if(await rl.question('R2 bucket already exists. Reuse ONLY if it belongs to this portfolio. Type REUSE: ')!=='REUSE')throw Error('Cancelled.');
 run(['d1','migrations','apply','DB','--remote']);
 if(process.argv.includes('--prepare-only')){console.log('Resources prepared. If migrating old SQLite, run the migration guide before deploying.');}
 else{
  const p=spawnSync(process.execPath,['cloudflare/build-and-deploy.mjs'],{stdio:'inherit'});if(p.status!==0)throw Error('Build/deploy failed.');
  console.log('Site published. Admin remains locked until the initial password secret is set (unless an admin was migrated).');
  if(await rl.question('For a brand-new database, generate a strong random admin password now (recommended for free CPU limit)? Type YES: ')==='YES'){
   rl.close();const key=spawnSync(process.execPath,['cloudflare/admin-key.mjs'],{stdio:'inherit'});if(key.status!==0)throw Error('Admin initialization failed; site is deployed, run npm run cf:admin-key after checking the cause.');
  }
 }
}catch(e){console.error(e.message);process.exitCode=1;}finally{rl.close()}
