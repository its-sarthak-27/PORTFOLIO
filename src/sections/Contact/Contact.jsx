import {useRef,useState,useEffect} from "react";
import {m as motion,useReducedMotion} from "framer-motion";
import {HiOutlinePaperAirplane,HiOutlineChatBubbleLeftEllipsis,HiOutlineCheckCircle} from "react-icons/hi2";
import {useSettings} from "../../data/liveContent";
import original from "../../data/contact.json";
import "./contact.css";
const empty={name:"",email:"",subject:"",message:"",website:""};
export default function Contact(){
 const config=useSettings("contact",original),reduced=useReducedMotion(),[form,setForm]=useState(empty),[status,setStatus]=useState("idle"),[feedback,setFeedback]=useState(""),pending=useRef(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
 const change=e=>{const {name,value}=e.target;setForm(previous=>({...previous,[name]:value}));if(status!=="sending"){setStatus("idle");setFeedback("")}};
 const submit=async e=>{
  e.preventDefault();if(pending.current)return;
  const controller=new AbortController();pending.current=controller;setStatus("sending");setFeedback("");
  try{const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form),signal:controller.signal});
   const data=await r.json();if(!r.ok)throw Error(data.error||"Unable to send message.");
   setForm(empty);setStatus("success");setFeedback("Message sent successfully. Thank you for reaching out.");
  }catch(error){if(error.name!=="AbortError"){setStatus("error");setFeedback(error.message||"Unable to send message. Try again.");}}finally{pending.current=null}
 };
 const enabled=config.formEnabled!==false;
 return <section id="contact" className="contact-section contact-clean" aria-labelledby="contact-title">
  <div className="contact-clean-inner">
   <motion.div className="contact-clean-intro" initial={reduced?false:{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.5,ease:[.22,1,.36,1]}}>
    <span className="contact-clean-icon"><HiOutlineChatBubbleLeftEllipsis aria-hidden="true"/></span><p className="contact-clean-eyebrow">CONTACT</p>
    <h2 id="contact-title">{config.headingAccent&&config.headingAccent!=="LET'S TALK."?config.headingAccent:"Let's talk."}</h2>
    <p className="contact-clean-description">{config.description||"Have a question or an idea? Send me a message."}</p>
    {config.responseTime_value&&<p className="contact-clean-note"><HiOutlineCheckCircle aria-hidden="true"/>{config.responseTime_value}</p>}
   </motion.div>
   {enabled?<motion.form className="contact-clean-form" onSubmit={submit} initial={reduced?false:{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.5,delay:.08,ease:[.22,1,.36,1]}}>
    <h3>Send a message</h3><div className="contact-clean-row">
    <label>Name<input name="name" autoComplete="name" value={form.name} onChange={change} placeholder="Your name" required maxLength={120}/></label>
    <label>Email<input name="email" type="email" autoComplete="email" value={form.email} onChange={change} placeholder="you@example.com" required maxLength={200}/></label></div>
    <label>Subject<input name="subject" value={form.subject} onChange={change} placeholder="What is it about?" required maxLength={200}/></label>
    <label>Message<textarea name="message" value={form.message} onChange={change} placeholder="Write your message…" rows={4} required minLength={10} maxLength={5000}/></label>
    <div className="contact-trap" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={change}/></label></div>
    <div className="contact-clean-submit"><button type="submit" disabled={status==="sending"}><HiOutlinePaperAirplane aria-hidden="true"/>{status==="sending"?"Sending…":"Send message"}</button><p className={"contact-clean-feedback "+status} role={status==="error"?"alert":"status"}>{feedback}</p></div>
   </motion.form>:<p className="contact-clean-disabled">The contact form is currently unavailable.</p>}
  </div></section>
}
