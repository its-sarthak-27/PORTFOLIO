import {useEffect,useMemo,useRef,useState} from "react";
import {useNavigate} from "react-router-dom";
import {m as motion,useReducedMotion} from "framer-motion";
import {HiArrowLeft,HiChevronLeft,HiChevronRight,HiMagnifyingGlass,HiXMark} from "react-icons/hi2";
import {useContent} from "../../data/liveContent";
import originalPhotos from "../../data/photography.json";
import {photoImage,photoSet,photoDimensions} from "../../utils/photoImages";
import "./photographyPage.css";
function masonryColumns(photos,count){
 const columns=Array.from({length:count},()=>[]),heights=Array(count).fill(0);
 photos.forEach((photo,i)=>{
  const dimensions=photoDimensions(photo.image);
  const column=heights.indexOf(Math.min(...heights));
  columns[column].push({photo,i,dimensions});
  heights[column]+=(dimensions?dimensions.height/dimensions.width:1.33)+.26;
 });
 return columns;
}
function getColumnCount(){return window.innerWidth<=700?2:window.innerWidth<=1000?3:4}
function PhotoViewer({photos,index,open,onClose,onIndex}){
 const dialog=useRef(null),previousPhoto=useRef(null),reduced=useReducedMotion();
 if(photos[index])previousPhoto.current=photos[index];const photo=photos[index]||previousPhoto.current;
 const go=delta=>onIndex((index+delta+photos.length)%photos.length);
 useEffect(()=>{const el=dialog.current;if(!el||!open)return;el.showModal();const previous=document.body.style.overflow;document.body.style.overflow="hidden";return ()=>{if(el.open)el.close();document.body.style.overflow=previous}},[open]);
 return <dialog ref={dialog} className="photo-viewer" aria-label={photo?.title||"Photograph"} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}} onKeyDown={e=>{if(e.key==="ArrowRight"){e.preventDefault();go(1)}else if(e.key==="ArrowLeft"){e.preventDefault();go(-1)}}}>
 <motion.div className="photo-viewer-content" initial={false} animate={open||reduced?{opacity:1,scale:1}:{opacity:0,scale:.97}} transition={{duration:.2}}>
 <button className="photo-viewer-close" type="button" onClick={onClose} aria-label="Close photograph" autoFocus><HiXMark/></button>
 {photo&&<img src={photoImage(photo.image)} alt={photo.alt||photo.title} decoding="async"/>}
 <div className="photo-viewer-footer"><button type="button" onClick={()=>go(-1)} disabled={photos.length<2} aria-label="Previous photograph"><HiChevronLeft/></button><div><strong>{photo?.title}</strong><span>{Math.max(index+1,1)} / {photos.length}{photo?.year?" · "+photo.year:""}</span>{photo?.description&&<p>{photo.description}</p>}</div><button type="button" onClick={()=>go(1)} disabled={photos.length<2} aria-label="Next photograph"><HiChevronRight/></button></div>
 </motion.div></dialog>
}
export default function PhotographyPage({active=true}){
 const rows=useContent("photography",originalPhotos),reduced=useReducedMotion(),navigate=useNavigate(),[query,setQuery]=useState(""),[selected,setSelected]=useState(null);
 const photos=useMemo(()=>rows.filter(row=>photoImage(row.image)),[rows]);
 const filtered=useMemo(()=>photos.filter(p=>[p.title,p.category,p.year,p.description,p.alt].some(x=>String(x||"").toLowerCase().includes(query.trim().toLowerCase()))),[photos,query]);
 const [columnCount,setColumnCount]=useState(getColumnCount);
 useEffect(()=>{
  const queries=[window.matchMedia("(max-width:700px)"),window.matchMedia("(max-width:1000px)")];
  const update=()=>setColumnCount(getColumnCount());
  queries.forEach(q=>q.addEventListener("change",update));return ()=>queries.forEach(q=>q.removeEventListener("change",update));
 },[]);
 const columns=useMemo(()=>masonryColumns(filtered,columnCount),[filtered,columnCount]);
 const selectedIndex=filtered.findIndex(p=>p.id===selected);
 useEffect(()=>{if(!active)setSelected(null)},[active]);
 const back=()=>window.history.state?.idx>0?navigate(-1):navigate("/#photography");
 return <section className="photo-archive" aria-labelledby="photo-title">
 <motion.header className="photo-archive-heading" initial={reduced?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.45,ease:[.22,1,.36,1]}}>
 <button type="button" className="photo-archive-back" onClick={back}><HiArrowLeft/> Portfolio</button>
 <div><h1 id="photo-title">Photography <span>archive.</span></h1><p>Captured moments, places and perspectives.</p></div>
 <span className="photo-archive-count">{query.trim()?filtered.length+" of ": ""}{photos.length} photographs</span></motion.header>
 <div className="photo-archive-toolbar"><label className="photo-search"><HiMagnifyingGlass aria-hidden="true"/><input type="search" aria-label="Search photographs" placeholder="Search photographs…" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}}/></label></div>
 <div className="photo-grid" aria-label="Photography gallery" style={{"--photo-columns":columnCount}}>{columns.map((column,c)=><div key={c} className="photo-column">{column.map(({photo,i,dimensions})=>{
  const category=photo.category&&photo.category.toLowerCase()!=="photography"?photo.category:null;
  const metadata=[category,photo.year].filter(Boolean).join(" · ");
  return <motion.button type="button" key={photo.id} className="photo-card" initial={reduced?false:{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.08}} transition={{duration:.3,delay:Math.min(i%4*.025,.08)}} onClick={()=>setSelected(photo.id)} aria-label={"View "+(photo.title||"photograph")}>
  <div className="photo-card-image"><img src={photoImage(photo.image,"thumb")} srcSet={photoSet(photo.image)} sizes="(max-width:700px) calc((100vw - 44px) / 2), (max-width:1000px) calc((100vw - 80px) / 3), (max-width:1300px) 24vw, 300px" width={dimensions?.width} height={dimensions?.height} alt={photo.alt||photo.title||"Photograph"} loading={i<4?"eager":"lazy"} decoding={i<4?"sync":"async"}/></div>
  {(photo.title||metadata)&&<div className="photo-card-info">{photo.title&&<strong>{photo.title}</strong>}{metadata&&<span>{metadata}</span>}</div>}</motion.button>
 })}</div>)}</div>
 {!filtered.length&&<p className="photo-empty">No photographs found.</p>}
 <PhotoViewer photos={filtered} index={selectedIndex} open={active&&selectedIndex>=0} onIndex={i=>setSelected(filtered[i].id)} onClose={()=>setSelected(null)}/>
 </section>
}
