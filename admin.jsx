import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Download, LockKeyhole, Search, RefreshCw } from "lucide-react";

export default function Admin() {
  const [password,setPassword]=useState("");
  const [auth,setAuth]=useState(false);
  const [rows,setRows]=useState([]);
  const [counts,setCounts]=useState([]);
  const [category,setCategory]=useState("");
  const [query,setQuery]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);

  async function load(pass=password, cat=category, q=query) {
    setLoading(true); setError("");
    try {
      const params=new URLSearchParams();
      if(cat) params.set("category",cat);
      if(q) params.set("q",q);
      const r=await fetch(`/api/admin?${params}`,{headers:{Authorization:`Bearer ${pass}`}});
      if(!r.ok) throw new Error(r.status===401?"Incorrect admin password.":"Could not load registrations.");
      const data=await r.json();
      setRows(data.registrations||[]); setCounts(data.counts||[]); setAuth(true);
    } catch(e){setError(e.message);setAuth(false);}
    finally{setLoading(false);}
  }
  function exportCsv(){
    const cols=["participant_name","college_name","roll_number","category","created_at"];
    const quote=v=>`"${String(v??"").replaceAll('"','""')}"`;
    const csv=[cols.join(","),...rows.map(r=>cols.map(c=>quote(r[c])).join(","))].join("\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="celestial-dream-registrations.csv";a.click();URL.revokeObjectURL(url);
  }
  return <main className="admin-page">
    <div className="admin-stars">✦　✧　·　✧　✦</div>
    <div className="admin-shell">
      <div className="section-kicker">✧ CELESTIAL DREAM · ORGANISERS ✧</div>
      <h1>Registration <em>observatory</em></h1>
      {!auth ? <form className="admin-login" onSubmit={e=>{e.preventDefault();load();}}>
        <LockKeyhole size={26}/><p>Enter the organiser password to view registrations.</p>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Admin password" required/>
        <button className="gold-button" disabled={loading}>{loading?"CHECKING…":"UNLOCK DASHBOARD"}</button>
      </form> : <>
        <div className="admin-stats">{["Painting","Crafts","Digital Art"].map(c=><div key={c}><span>{c}</span><strong>{counts.find(x=>x.category===c)?.total||0}</strong></div>)}<div><span>Total entries</span><strong>{counts.reduce((s,x)=>s+x.total,0)}</strong></div></div>
        <div className="admin-tools">
          <div className="admin-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);load(password,category,e.target.value)}} placeholder="Search name, college or roll no."/></div>
          <select value={category} onChange={e=>{setCategory(e.target.value);load(password,e.target.value,query)}}><option value="">All categories</option><option>Painting</option><option>Crafts</option><option>Digital Art</option></select>
          <button onClick={()=>load()} title="Refresh"><RefreshCw size={16}/></button>
          <button onClick={exportCsv} className="export-btn"><Download size={15}/> EXPORT CSV</button>
        </div>
        <div className="admin-table-wrap"><table><thead><tr><th>Name</th><th>College</th><th>Roll no.</th><th>Category</th><th>Registered</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.participant_name}</td><td>{r.college_name}</td><td>{r.roll_number}</td><td>{r.category}</td><td>{r.created_at}</td></tr>)}</tbody></table>{!rows.length&&<p className="empty">No registrations found.</p>}</div>
        <button className="logout" onClick={()=>{setAuth(false);setPassword("");}}>LOCK DASHBOARD</button>
      </>}
      {error&&<p className="admin-error">{error}</p>}
      <a className="admin-back" href="/">← Back to event website</a>
    </div>
  </main>;
}
