import {lazy,Suspense,useEffect,useRef,useState,memo,useLayoutEffect} from "react";
import {useLocation} from "react-router-dom";
import {useContent} from "../data/liveContent";
import {homeSectionId} from "../components/ScrollToTop";
import Hero from "../sections/Hero/Hero";
const imports={about:()=>import("../sections/About/About"),skills:()=>import("../sections/Skills/skills"),projects:()=>import("../sections/Projects/Projects"),journey:()=>import("../sections/Journey/Journey"),activity:()=>import("../sections/CodingActivity/CodingActivity"),photography:()=>import("../sections/Photography/Photography"),contact:()=>import("../sections/Contact/Contact")};
const importCache=new Map();
const loadOnce=key=>{if(!importCache.has(key))importCache.set(key,imports[key]().catch(error=>{importCache.delete(key);throw error}));return importCache.get(key)};
const components=Object.fromEntries(Object.keys(imports).map(k=>[k,lazy(()=>loadOnce(k))]));
const heights={about:768,skills:768,projects:1200,journey:1200,activity:1350,photography:1050,contact:768};
const original=Object.keys(imports).map(key=>({key,id:key}));
const visited=new Set();
const idOf=k=>k==="activity"?"coding":k;
function Ready({children}){useLayoutEffect(()=>{window.dispatchEvent(new Event("portfolio:section-ready"));},[]);return children}
const Deferred=memo(function Deferred({name,force}){
 const ref=useRef(null);const [loaded,setLoaded]=useState(()=>visited.has(name)||force);
 useEffect(()=>{if(force){visited.add(name);setLoaded(true)}},[name,force]);
 useEffect(()=>{if(loaded)return;const io=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){visited.add(name);setLoaded(true);io.disconnect()}},{rootMargin:"1000px 0px"});if(ref.current)io.observe(ref.current);return ()=>io.disconnect()},[loaded,name]);
 const Component=components[name],placeholder=<div data-section-pending id={idOf(name)} style={{minHeight:["about","skills","contact"].includes(name)?"100svh":heights[name]}} aria-hidden="true"/>;
 return <div ref={ref} data-home-section={idOf(name)}>{loaded||force?<Suspense fallback={placeholder}><Ready><Component/></Ready></Suspense>:placeholder}</div>
});
export default function Home(){
 const rows=useContent("sections",original),location=useLocation(),target=homeSectionId(location.hash),index=rows.findIndex(row=>idOf(row.key)===target);
 useEffect(()=>{loadOnce("about").catch(()=>{})},[]);
 useLayoutEffect(()=>{
  window.dispatchEvent(new Event("portfolio:sections-changed"));
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)entry.target.dataset.nearViewport=entry.isIntersecting?"true":"false"},{rootMargin:"350px 0px"});
  document.querySelectorAll("[data-home-section]").forEach(el=>observer.observe(el));
  return ()=>observer.disconnect();
 },[rows]);
 return <><div data-home-section="home"><Hero/></div>{rows.map((row,i)=>components[row.key]?<Deferred key={row.id} name={row.key} force={index>=i}/>:null)}</>
}
