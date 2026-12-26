import {readdirSync,writeFileSync,rmSync} from 'node:fs';
const names=readdirSync(new URL('../dist/assets/',import.meta.url));
const aliases={};
for(const filename of names){
 const match=filename.match(/^(.+)-([\w-]{8})\.(webp|png|jpg|jpeg)$/);
 if(match&&!/-(small|thumb)$/.test(match[1]))for(const ext of ['webp','jpg','jpeg','png'])aliases[match[1]+'.'+ext]='assets/'+filename;
}
writeFileSync(new URL('./asset-aliases.mjs',import.meta.url),'export default '+JSON.stringify(aliases)+';\n');
// Cloudflare handles compression. Do not upload Node server sidecars.
for(const name of names)if(/\.(br|gz)$/.test(name))rmSync(new URL('../dist/assets/'+name,import.meta.url));
