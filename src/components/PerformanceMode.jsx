import {useEffect} from "react";
import {useSettings} from "../data/liveContent";
export default function PerformanceMode(){
 const settings=useSettings("settings",null),choice=settings?.performanceMode||"auto";
 useEffect(()=>{
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const auto=()=>reduced.matches||navigator.connection?.saveData||(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)?"lite":navigator.deviceMemory>=8&&navigator.hardwareConcurrency>=8?"full":"balanced";
  let frame=0,started=false;
  const apply=()=>document.documentElement.dataset.performance=choice==="auto"?auto():choice;
  apply();reduced.addEventListener("change",apply);
  // At most one short frame sample on first real scroll; no recurring background profiler.
  const measure=()=>{if(started||choice!=="auto"||document.hidden)return;started=true;let start=0,last=0,slow=0,frames=0;const tick=t=>{if(document.hidden)return;if(!start)start=t;else{frames++;if(t-last>40)slow++}last=t;if(t-start<1000)frame=requestAnimationFrame(tick);else if(frames>5&&slow/frames>.25)document.documentElement.dataset.performance="lite"};frame=requestAnimationFrame(tick)};
  window.addEventListener("wheel",measure,{passive:true,once:true});window.addEventListener("touchmove",measure,{passive:true,once:true});
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("wheel",measure);window.removeEventListener("touchmove",measure);reduced.removeEventListener("change",apply)};
 },[choice]);return null;
}
