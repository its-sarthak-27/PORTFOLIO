import {spawn} from 'node:child_process';
const backend=spawn(process.execPath,['server/index.mjs'],{stdio:'inherit',env:{...process.env,PORT:'3000',HOST:'127.0.0.1'}});
const frontend=spawn(process.execPath,['node_modules/vite/bin/vite.js'],{stdio:'inherit'});
for(const p of [backend,frontend])p.on('exit',()=>{backend.kill();frontend.kill();process.exit()});
process.on('SIGINT',()=>{backend.kill();frontend.kill()});
