import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
export const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
export const bucket=config.r2_buckets[0].bucket_name;
export function cli(args,capture=false){
 const result=spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js',...args],{encoding:'utf8',stdio:capture?['ignore','pipe','pipe']:'inherit',env:{...process.env,WRANGLER_SEND_METRICS:'false',WRANGLER_HIDE_BANNER:'true'}});
 if(result.status!==0){if(capture)console.error(result.stderr||result.stdout);throw Error('Wrangler failed: '+args.join(' '))}return result.stdout||'';
}
export function query(sql){return JSON.parse(cli(['d1','execute','DB','--remote','--command',sql,'--json'],true))[0].results}
