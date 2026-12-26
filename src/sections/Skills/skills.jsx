import {memo,useMemo} from "react";
import {m as motion,useReducedMotion} from "framer-motion";
import {HiOutlineCodeBracket,HiOutlineCpuChip,HiOutlineServerStack} from "react-icons/hi2";
import {FaJava,FaCss3Alt} from "react-icons/fa";
import {VscVscode} from "react-icons/vsc";
import {SiReact,SiNextdotjs,SiTailwindcss,SiJavascript,SiTypescript,SiHtml5,SiCplusplus,SiPython,SiNodedotjs,SiExpress,SiMongodb,SiMysql,SiFirebase,SiSqlite,SiGit,SiGithub,SiPostman,SiDocker,SiFigma,SiVercel,SiNetlify} from "react-icons/si";
import {useContent} from "../../data/liveContent";
import originalSkills from "../../data/skills.json";
import "./skills.css";
const icons={react:SiReact,nextjs:SiNextdotjs,tailwindcss:SiTailwindcss,javascript:SiJavascript,typescript:SiTypescript,html5:SiHtml5,css3:FaCss3Alt,"c++":SiCplusplus,python:SiPython,java:FaJava,nodejs:SiNodedotjs,expressjs:SiExpress,restapi:HiOutlineServerStack,mongodb:SiMongodb,mysql:SiMysql,firebase:SiFirebase,sqlite:SiSqlite,git:SiGit,github:SiGithub,vscode:VscVscode,postman:SiPostman,docker:SiDocker,figma:SiFigma,vercel:SiVercel,netlify:SiNetlify};
const categories=["Frontend","Languages","Backend","Databases","Tools"];
const groupSkills=rows=>{const groups=new Map();for(const row of rows){const label=String(row.category||"Other").trim()||"Other",name=categories.find(x=>x.toLowerCase()===label.toLowerCase())||label;if(!groups.has(name))groups.set(name,[]);groups.get(name).push(row)}return [...groups].sort(([a],[b])=>(categories.indexOf(a)<0?99:categories.indexOf(a))-(categories.indexOf(b)<0?99:categories.indexOf(b)))};
const SkillGroup=memo(function SkillGroup({name,rows,index,reduced}){
 return <motion.article className={"universe-constellation universe-"+(categories.includes(name)?name.toLowerCase():"other")} initial={reduced?false:{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.4,delay:Math.min(index*.035,.14)}}>
 <h3>{name}</h3><ul>{rows.map(row=>{const Icon=icons[String(row.title||"").toLowerCase().replace(/[^a-z0-9+]/g,"")]||HiOutlineCodeBracket;return <li key={row.id} title={row.type||row.description||undefined}><span className="universe-node"><Icon aria-hidden="true"/></span><span>{row.title}</span></li>})}</ul></motion.article>
});
export default function Skills(){
 const rows=useContent("skills",originalSkills),groups=useMemo(()=>groupSkills(rows),[rows]),reduced=useReducedMotion();
 return <section id="skills" className="skills skill-stack" aria-labelledby="skills-title"><div className="skill-stack-inner">
 <motion.header className="skill-stack-header" initial={reduced?false:{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.4}}><h2 id="skills-title">My <span>Tech Universe.</span></h2></motion.header>
 <div className="universe-map">
 <div className="universe-orbits" aria-hidden="true"><i/><i/><i/></div>
 <div className="universe-core" aria-hidden="true"><div><HiOutlineCpuChip/><strong>TECH</strong><span>UNIVERSE</span></div></div>
 {groups.map(([name,items],index)=><SkillGroup key={name} name={name} rows={items} index={index} reduced={reduced}/>)}
 </div>{!rows.length&&<p>No skills published yet.</p>}</div></section>
}
