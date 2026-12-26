import {useLayoutEffect} from "react";
import {useLocation,useNavigationType} from "react-router-dom";
const positions=new Map();
export const homeIds=["home","about","skills","projects","journey","coding","photography","contact"];
export function homeSectionId(value){
 let id=String(value||"home").trim().toLowerCase().replace(/^\/?#?\/?/,"").replace(/\/+$/,"");
 if(["gallery","art-gallery","artgallery","photos","photo","photography-archive","photography-section"].includes(id))id="photography";
 if(["activity","coding-activity"].includes(id))id="coding";
 return id||"home";
}
export function homeAnchor(id){return document.querySelector('[data-home-root]:not([hidden]) [data-home-section="'+CSS.escape(id)+'"]')||document.querySelector('[data-home-root]:not([hidden]) #'+CSS.escape(id))}
function offset(id){return ["home","about","skills","contact"].includes(id)?0:Math.ceil(document.querySelector(".navbar-wrapper")?.getBoundingClientRect().bottom||78)+8}
function snapshot(){let section=null;for(const el of document.querySelectorAll("[data-home-root]:not([hidden]) > #home, [data-home-root]:not([hidden]) > [data-home-section]")){const top=el.getBoundingClientRect().top;if(top<=120)section={id:el.dataset.homeSection||el.id,offset:-top};else break}return {y:window.scrollY,...section}}
const placeAt=top=>window.scrollTo({top:Math.max(0,top),left:0,behavior:"instant"});
export default function ScrollToTop(){
 const location=useLocation(),navigationType=useNavigationType();
 useLayoutEffect(()=>{const prev=history.scrollRestoration;history.scrollRestoration="manual";return ()=>{history.scrollRestoration=prev}},[]);
 useLayoutEffect(()=>{
  const key=location.key,saved=navigationType==="POP"?positions.get(key):null;
  const id=saved?.id||(location.pathname==="/"&&location.hash?homeSectionId(location.hash):null);
  let active=true,frame=0,timer=0,deadline=0,observer;const retryTimers=[];
  const remember=()=>{clearTimeout(timer);positions.set(key,snapshot());if(positions.size>80)positions.delete(positions.keys().next().value)};
  const onScroll=()=>{clearTimeout(timer);timer=setTimeout(remember,140)};
  const stop=()=>{active=false;cancelAnimationFrame(frame);observer?.disconnect();clearTimeout(deadline);retryTimers.forEach(clearTimeout)};
  const onKey=e=>{if(["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," "].includes(e.key)&&!e.target.closest?.("input,textarea,select,button"))stop()};
  const align=()=>{frame=0;if(!active)return;const target=id&&homeAnchor(id);if(target){const y=scrollY+target.getBoundingClientRect().top+(saved?.id?saved.offset:-offset(id));if(Math.abs(y-scrollY)>1)placeAt(y)}else if(saved&&!id)placeAt(saved.y);else if(!id)placeAt(0)};
  const schedule=()=>{if(active&&!frame)frame=requestAnimationFrame(align)};
  window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("wheel",stop,{passive:true});window.addEventListener("touchmove",stop,{passive:true});window.addEventListener("keydown",onKey);window.addEventListener("click",remember,true);window.addEventListener("portfolio:section-ready",schedule);window.addEventListener("portfolio:sections-changed",schedule);if(id||saved){window.addEventListener("load",schedule);window.addEventListener("pageshow",schedule);}
  if(id||saved){observer=new ResizeObserver(schedule);const main=document.querySelector("main");if(main)observer.observe(main);for(const delay of [80,300,900,1800,3500,6500])retryTimers.push(setTimeout(schedule,delay));deadline=setTimeout(stop,9000)}
  align();schedule();
  return ()=>{stop();clearTimeout(timer);window.removeEventListener("scroll",onScroll);window.removeEventListener("wheel",stop);window.removeEventListener("touchmove",stop);window.removeEventListener("keydown",onKey);window.removeEventListener("click",remember,true);window.removeEventListener("portfolio:section-ready",schedule);window.removeEventListener("portfolio:sections-changed",schedule);window.removeEventListener("load",schedule);window.removeEventListener("pageshow",schedule)};
 },[location.key,location.pathname,location.hash,navigationType]);return null;
}
