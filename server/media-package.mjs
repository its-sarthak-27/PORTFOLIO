// Bounded ZIP reader/writer. Archives are never extracted to disk.
import {crc32,inflateRawSync} from 'node:zlib';
export const MAX_ZIP=25*1024*1024, MAX_EXPANDED=40*1024*1024, MAX_FILE=5*1024*1024;
const bad=message=>Object.assign(new Error(message),{code:400});
export function safePath(name){
 if(typeof name!=='string'||!name||name.length>240||name.startsWith('/')||name.includes('\\')||/[\x00-\x1f:]/.test(name)||name.split('/').some(p=>!p||p==='.'||p==='..'))throw bad('Unsafe package path.');
 return name;
}
export function readZip(bytes){
 if(!Buffer.isBuffer(bytes)||bytes.length<22||bytes.length>MAX_ZIP)throw bad('Invalid ZIP or package exceeds 25 MB.');
 let end=-1;
 for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--)if(bytes.readUInt32LE(p)===0x06054b50&&p+22+bytes.readUInt16LE(p+20)===bytes.length){end=p;break}
 if(end<0)throw bad('Invalid ZIP directory.');
 const count=bytes.readUInt16LE(end+10),start=bytes.readUInt32LE(end+16),size=bytes.readUInt32LE(end+12);
 if(bytes.readUInt16LE(end+4)||bytes.readUInt16LE(end+6)||bytes.readUInt16LE(end+8)!==count||count>501||start+size!==end)throw bad('Unsupported ZIP directory.');
 const files=new Map(),seen=new Set();let p=start,total=0;
 for(let i=0;i<count;i++){
  if(p+46>end||bytes.readUInt32LE(p)!==0x02014b50)throw bad('Invalid ZIP entry.');
  const flags=bytes.readUInt16LE(p+8),method=bytes.readUInt16LE(p+10),checksum=bytes.readUInt32LE(p+16),compressed=bytes.readUInt32LE(p+20),length=bytes.readUInt32LE(p+24),n=bytes.readUInt16LE(p+28),extra=bytes.readUInt16LE(p+30),comment=bytes.readUInt16LE(p+32),offset=bytes.readUInt32LE(p+42);
  if(p+46+n+extra+comment>end||flags&1||![0,8].includes(method)||length>MAX_FILE||total+length>MAX_EXPANDED||bytes.readUInt16LE(p+34)!==0)throw bad('Unsupported, encrypted or oversized ZIP entry.');
  const name=bytes.toString('utf8',p+46,p+46+n);p+=46+n+extra+comment;
  const directory=name.endsWith('/');safePath(directory?name.slice(0,-1):name);
  if(seen.has(name))throw bad('Duplicate ZIP path.');seen.add(name);
  if(offset+30>start||bytes.readUInt32LE(offset)!==0x04034b50||bytes.readUInt16LE(offset+8)!==method||bytes.readUInt16LE(offset+6)!==flags)throw bad('Invalid ZIP local header.');
  const ln=bytes.readUInt16LE(offset+26),le=bytes.readUInt16LE(offset+28),data=offset+30+ln+le;
  if(data+compressed>start||bytes.toString('utf8',offset+30,offset+30+ln)!==name)throw bad('Invalid ZIP local path.');
  let unpacked;try{const raw=bytes.subarray(data,data+compressed);unpacked=method===0?raw:inflateRawSync(raw,{maxOutputLength:Math.max(1,length)})}catch{throw bad('ZIP decompression failed.')}
  if(unpacked.length!==length||crc32(unpacked)!==checksum)throw bad('Corrupt ZIP entry.');
  if(directory){if(length)throw bad('Invalid directory entry.');continue}
  total+=length;files.set(name,unpacked);
 }
 if(p!==end)throw bad('Invalid ZIP directory size.');
 return files;
}
export function writeZip(files){
 const locals=[],central=[];let offset=0,total=0;
 if(files.size>501)throw bad('Too many package files.');
 for(const [path,raw] of files){
  const name=Buffer.from(safePath(path)),bytes=Buffer.from(raw),checksum=crc32(bytes);
  total+=bytes.length;if(bytes.length>MAX_FILE||total>MAX_EXPANDED)throw bad('Package size limit exceeded.');
  const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);h.writeUInt32LE(checksum,14);h.writeUInt32LE(bytes.length,18);h.writeUInt32LE(bytes.length,22);h.writeUInt16LE(name.length,26);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt32LE(checksum,16);c.writeUInt32LE(bytes.length,20);c.writeUInt32LE(bytes.length,24);c.writeUInt16LE(name.length,28);c.writeUInt32LE(offset,42);
  locals.push(h,name,bytes);central.push(c,name);offset+=h.length+name.length+bytes.length;
 }
 const cd=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(files.size,8);end.writeUInt16LE(files.size,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(offset,16);
 if(offset+cd.length+22>MAX_ZIP)throw bad('Export exceeds 25 MB. Use the full JSON backup instead.');
 return Buffer.concat([...locals,cd,end]);
}
export function mediaMime(path,bytes){
 const ext=path.split('.').pop().toLowerCase();
 if(ext==='pdf'&&bytes.toString('ascii',0,5)==='%PDF-')return 'application/pdf';
 if(['jpg','jpeg'].includes(ext)&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';
 if(ext==='png'&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'image/png';
 if(ext==='webp'&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')return 'image/webp';
 throw bad('Unsupported or invalid media file: '+path);
}
export function mediaFields(def){return def.fields.filter(f=>['image','file'].includes(f.type)||f.key==='gallery')}
