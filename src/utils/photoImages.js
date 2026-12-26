import {mediaUrl} from "../data/liveContent";
const images=import.meta.glob("../assets/images/photography/*.webp",{eager:true,import:"default"});
const map=Object.fromEntries(Object.entries(images).map(([p,url])=>[p.split("/").pop(),url]));
export function photoImage(name,size="full"){
 if(!name)return null;
 if(mediaUrl(name))return name.startsWith("/media/")&&size!=="full"?name+"?size="+size:name;
 const base=name.split(/[\\/]/).pop().replace(/\.[^.]+$/,"");
 return map[base+(size==="full"?"":"-"+size)+".webp"]||map[name]||null;
}
export function photoSet(name){if(!name||mediaUrl(name))return undefined;const base=name.split(/[\\/]/).pop().replace(/\.[^.]+$/,"");const sizes=dimensions[base];return sizes?[photoImage(name,"small")+" "+sizes[0]+"w",photoImage(name,"thumb")+" "+sizes[1]+"w"].join(", "):undefined}

const dimensions={"art13": [270, 507], "art1": [270, 506], "art10": [350, 657], "art16": [373, 695], "art12": [270, 506], "art6": [353, 662], "art3": [268, 502], "art15": [360, 675], "art8": [385, 722], "art4": [332, 622], "art14": [274, 514], "art11": [350, 657], "art2": [350, 657], "art5": [337, 632], "art9": [270, 506], "art7": [362, 678]};

// Real intrinsic ratios reserve image space before lazy loading and keep masonry stable.
const thumbnailHeights={art16:894};
export function photoDimensions(name){
 if(!name||mediaUrl(name))return undefined;
 const base=name.split(/[\\/]/).pop().replace(/\.[^.]+$/,"");
 const size=dimensions[base];
 return size?{width:size[1],height:thumbnailHeights[base]||900}:undefined;
}
