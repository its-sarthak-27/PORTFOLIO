import {readdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {brotliCompress,gzip,constants} from 'node:zlib';
import {promisify} from 'node:util';
const directory=resolve('dist/assets'),br=promisify(brotliCompress),gz=promisify(gzip);
let total=0;
for(const file of await readdir(directory)){
 if(!['.js','.css','.svg'].includes(extname(file)))continue;
 const path=resolve(directory,file),bytes=await readFile(path);if(bytes.length<512)continue;
 const [b,g]=await Promise.all([br(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:7}}),gz(bytes,{level:9})]);
 await Promise.all([writeFile(path+'.br',b),writeFile(path+'.gz',g)]);total++;
}
console.log('Precompressed '+total+' static assets (Brotli + Gzip).');
