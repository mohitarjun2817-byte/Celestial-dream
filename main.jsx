import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown, ArrowUpRight, Check, ChevronDown, Moon, Sparkles, Sun, Stars, X } from "lucide-react";
import "./style.css";
import Admin from "./admin.jsx";

const realms = [
  { id:"Painting", roman:"I", title:"THE SUN", subtitle:"THE CANVAS", icon:"☼", desc:"Let your imagination find its form through colours, strokes and artistic expression.", entries:["Body Painting","Freestyle Painting"], symbol:"sun" },
  { id:"Crafts", roman:"II", title:"THE STARS", subtitle:"THE CREATION", icon:"✧", desc:"Transform little details into extraordinary creations. Every piece tells a story.", entries:["Paper Quilling","Pipe Cleaner Art","Mosaic Art"], symbol:"stars" },
  { id:"Digital Art", roman:"III", title:"THE MOON", subtitle:"THE IMAGINATION", icon:"☾", desc:"Where technology meets imagination, create worlds that exist beyond reality.", entries:["Video Animation","Comic Strip"], symbol:"moon" }
];

function Constellations() {
  const patterns = [
    [[8,18],[15,11],[23,17],[28,9],[35,15]],
    [[65,12],[72,20],[80,13],[87,23],[94,17]],
    [[12,70],[19,63],[26,72],[32,65],[39,74]],
    [[68,72],[75,64],[83,70],[90,61],[96,70]],
    [[43,36],[48,29],[53,38],[58,31],[63,40]]
  ];
  return <svg className="constellations" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    {patterns.map((p,i)=><g key={i} className="constellation-line">
      {p.slice(1).map((pt,j)=><line key={j} x1={p[j][0]} y1={p[j][1]} x2={pt[0]} y2={pt[1]}/>)}
      {p.map((pt,j)=><circle key={j} cx={pt[0]} cy={pt[1]} r={j===2?".42":".28"}/>)}
    </g>)}
  </svg>;
}
function StarField() {
  const stars = useMemo(()=>Array.from({length:90},(_,i)=>({left:`${(i*37.71)%100}%`,top:`${(i*61.17)%100}%`,delay:`${(i%9)*.4}s`,size:i%7===0?3:1.5})),[]);
  return <div className="starfield" aria-hidden="true">{stars.map((s,i)=><i key={i} style={{left:s.left,top:s.top,animationDelay:s.delay,width:s.size,height:s.size}} />)}</div>;
}
function CardArt({symbol}) {
  return <div className={`card-art ${symbol}`}>
    <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
    {symbol==="sun" ? <><div className="sun-rays"/><Sun size={88} strokeWidth={.8}/><span className="tiny-star s1">✦</span><span className="tiny-star s2">✧</span></> :
     symbol==="moon" ? <><Moon size={112} strokeWidth={.75}/><span className="tiny-star s1">✦</span><span className="tiny-star s2">✧</span><span className="tiny-star s3">✧</span></> :
     <><Stars size={100} strokeWidth={.8}/><span className="tiny-star s1">✦</span><span className="tiny-star s2">✧</span><span className="tiny-star s3">✦</span></>}
  </div>;
}
function TarotCard({realm,index,onChoose}) {
  const [flipped,setFlipped]=useState(false);
  return <motion.div className="tarot-wrap" initial={{opacity:0,y:35}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:index*.13,duration:.7}}>
    <button className={`tarot ${flipped?"is-flipped":""}`} onClick={()=>setFlipped(!flipped)} aria-label={`${flipped?"Show front of":"Reveal"} ${realm.title} card`}>
      <div className="tarot-inner">
        <div className="tarot-face tarot-front">
          <div className="card-border"><div className="card-roman">{realm.roman}</div><CardArt symbol={realm.symbol}/><div className="card-front-title">{realm.title}</div><div className="card-front-sub">{realm.subtitle}</div><div className="card-hint">TO REVEAL · CLICK TO TURN</div></div>
        </div>
        <div className="tarot-face tarot-back">
          <div className="card-border back-border"><div className="back-symbol">{realm.icon}</div><div className="back-title">{realm.title}</div><div className="back-sub">{realm.subtitle}</div><div className="back-rule"/><p>{realm.desc}</p><ul>{realm.entries.map(e=><li key={e}>{e}</li>)}</ul><span className="back-hint">CLICK TO RETURN</span></div>
        </div>
      </div>
    </button>
    <button className="choose-link" onClick={()=>onChoose(realm.id)}>EXPLORE & REGISTER <ArrowUpRight size={14}/></button>
  </motion.div>;
}
function App() {
  const [selected,setSelected]=useState("");
  const [form,setForm]=useState({college:"",roll:"",name:"",category:""});
  const [status,setStatus]=useState({kind:"",message:""});
  const [busy,setBusy]=useState(false);
  const [now,setNow]=useState(new Date());
  useEffect(()=>{const t=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(t)},[]);
  const target=new Date("2026-12-09T00:00:00+05:30");
  const diff=Math.max(0,target-now);
  const days=Math.floor(diff/86400000), hours=Math.floor(diff%86400000/3600000), mins=Math.floor(diff%3600000/60000), secs=Math.floor(diff%60000/1000);
  const goRegister=(category="")=>{setSelected(category);setForm(f=>({...f,category}));document.getElementById("register")?.scrollIntoView({behavior:"smooth"});};
  const update=(e)=>setForm(f=>({...f,[e.target.name]:e.target.value}));
  async function submit(e){
    e.preventDefault();setStatus({kind:"",message:""});setBusy(true);
    try{
      const res=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({college:form.college,roll:form.roll,name:form.name,category:form.category})});
      const data=await res.json();
      if(!res.ok) throw new Error(data.error||"Registration failed.");
      setStatus({kind:"success",message:"The stars have received your entry. Your creative journey has officially begun."});
      setForm({college:"",roll:"",name:"",category:""});
    }catch(err){setStatus({kind:"error",message:err.message||"Unable to register. Please try again."});}
    finally{setBusy(false);}
  }
  return <main>
    <div className="cosmos"><StarField/><Constellations/><div className="nebula nebula-a"/><div className="nebula nebula-b"/></div>
    <nav className="nav"><a href="#home" className="brand"><span>✧</span> CELESTIAL DREAM</a><div><a href="#realms">THE REALMS</a><a href="#register">REGISTER</a></div></nav>
    <section className="hero" id="home">
      <motion.div className="hero-orbit" animate={{rotate:360}} transition={{duration:95,repeat:Infinity,ease:"linear"}}><span>✦</span><span>☾</span><span>✧</span><span>☼</span></motion.div>
      <motion.div className="hero-content" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:1}}>
        <div className="eyebrow"><span/> AN INVITATION TO CREATE <span/></div>
        <h1>Celestial<br/><em>Dream</em></h1>
        <p className="hero-line">Somewhere between the stars and imagination,<br/>a masterpiece awaits.</p>
        <div className="event-date">09 <i>✦</i> DECEMBER <i>✦</i> 2026</div>
        <a className="gold-button" href="#realms">ENTER THE REALM <ArrowDown size={15}/></a>
      </motion.div>
      <div className="scroll-note">SCROLL TO DISCOVER</div>
      <div className="hero-corner">A CELEBRATION OF ART & IMAGINATION</div>
    </section>
    <section className="intro section-shell">
      <div className="section-kicker">✧ THE COSMOS AWAITS ✧</div>
      <h2>Three realms.<br/><em>Infinite possibilities.</em></h2>
      <p className="intro-copy">Every star has a story. Every creation begins with a spark. Choose the realm that calls to you and let the universe become your canvas.</p>
      <div className="countdown"><div className="count-label">THE COUNTDOWN TO CREATION</div><div className="count-grid">{[[days,"DAYS"],[hours,"HOURS"],[mins,"MINUTES"],[secs,"SECONDS"]].map(([v,l])=><div key={l}><strong>{String(v).padStart(2,"0")}</strong><span>{l}</span></div>)}</div></div>
    </section>
    <section className="realms section-shell" id="realms">
      <div className="section-kicker">✧ THE CELESTIAL DECK ✧</div>
      <h2>Choose your <em>destiny</em></h2>
      <p className="section-sub">Turn a card to uncover the creative realm within.</p>
      <div className="tarot-grid">{realms.map((r,i)=><TarotCard key={r.id} realm={r} index={i} onChoose={goRegister}/>)}</div>
    </section>
    <section className="register-section section-shell" id="register">
      <div className="register-ornament">✧</div>
      <div className="section-kicker">✧ YOUR STORY BEGINS HERE ✧</div>
      <h2>Seal your <em>destiny</em></h2>
      <p className="section-sub">Choose your celestial realm and let your creativity take flight.</p>
      <div className="form-frame">
        <form onSubmit={submit}>
          <label>PARTICIPANT NAME<input name="name" value={form.name} onChange={update} placeholder="Your full name" minLength="2" maxLength="120" required/></label>
          <label>COLLEGE NAME<input name="college" value={form.college} onChange={update} placeholder="Your college / institution" minLength="2" maxLength="120" required/></label>
          <label>ROLL NUMBER<input name="roll" value={form.roll} onChange={update} placeholder="Your college roll number" minLength="2" maxLength="120" required/></label>
          <label>CHOOSE YOUR REALM<select name="category" value={form.category} onChange={update} required><option value="" disabled>Select a category</option>{realms.map(r=><option key={r.id} value={r.id}>{r.id}</option>)}</select></label>
          <button className="gold-button submit-button" disabled={busy}>{busy?"SENDING YOUR ENTRY…":"SEAL YOUR DESTINY ✦"}</button>
          <p className="privacy-note">Your details will be used by the event organisers for registration purposes.</p>
        </form>
        <AnimatePresence>{status.message&&<motion.div className={`notice ${status.kind}`} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}}><span>{status.kind==="success"?"✦":"!"}</span>{status.message}{status.kind==="success"&&<button onClick={()=>setStatus({kind:"",message:""})} aria-label="Close"><X size={16}/></button>}</motion.div>}</AnimatePresence>
      </div>
    </section>
    <footer><div className="footer-star">✧</div><h2>THE UNIVERSE IS<br/><em>YOUR CANVAS.</em></h2><p>CELESTIAL DREAM <span>✦</span> 09 DECEMBER 2026</p><small>MADE OF STARDUST & IMAGINATION</small></footer>
  </main>;
}

createRoot(document.getElementById("root")).render(location.pathname === "/admin" ? <Admin/> : <App/>);