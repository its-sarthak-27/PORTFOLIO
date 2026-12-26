import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const cfg=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
if(cfg.d1_databases[0].database_id==='00000000-0000-0000-0000-000000000000'){console.error('Run npm run cf:setup first to create and bind your D1 database.');process.exit(1)}
for(const args of [['node_modules/vite/bin/vite.js','build'],['cloudflare/build-assets.mjs'],['node_modules/wrangler/bin/wrangler.js','deploy']]){
 const p=spawnSync(process.execPath,args,{stdio:'inherit'});if(p.status!==0)process.exit(p.status||1);
}
