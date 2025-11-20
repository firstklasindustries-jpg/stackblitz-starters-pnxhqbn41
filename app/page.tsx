"use client";
import React, { useMemo, useState } from "react";
import { estimatePrice, BASE_TABLE, type Condition } from "../lib/valuation";
export default function Page() {
  const [type, setType] = useState<string>("Hjullastare");
  const [brand, setBrand] = useState(""); const [model, setModel] = useState("");
  const [year, setYear] = useState<number>(2018); const [hours, setHours] = useState<number>(4500);
  const [condition, setCondition] = useState<Condition>("Bra"); const [extras, setExtras] = useState("");
  const [notes, setNotes] = useState(""); const [reg, setReg] = useState("");
  const [leadName, setLeadName] = useState(""); const [leadEmail, setLeadEmail] = useState(""); const [leadPhone, setLeadPhone] = useState("");
  const [photos, setPhotos] = useState<string[]>([]); const [uploading, setUploading] = useState(false);
  const extrasArr = useMemo(() => extras.split(",").map(s=>s.trim()).filter(Boolean), [extras]);
  const price = useMemo(() => estimatePrice({ type, brand, model, year, hours, condition, extras: extrasArr }), [type, brand, model, year, hours, condition, extrasArr]);
  async function handleServerValuation(){ const res=await fetch("/api/valuation",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type,brand,model,year,hours,condition,extras:extrasArr})}); if(!res.ok){const txt=await res.text(); alert(`Valuation fel ${res.status}:\n${txt}`); return;} const data=await res.json(); alert(`Serverns beräkning:\nLåg: ${data.low} kr\nMedian: ${data.mid} kr\nHög: ${data.high} kr`); }
  async function handleSubmitLead(){ const payload={name:leadName,email:leadEmail,phone:leadPhone,machine:{type,brand,model,year,hours,condition,extras:extrasArr,reg,notes,photos},price}; const res=await fetch("/api/leads",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)}); if(!res.ok){const txt=await res.text(); alert("Kunde inte spara lead:\n"+txt); return;} alert("Lead sparat i Supabase. Kolla /admin."); setLeadName(""); setLeadEmail(""); setLeadPhone(""); }
  async function handlePDF(){ const res=await fetch("/api/pdf",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({machine:{type,brand,model,year,hours,condition,extras:extrasArr,reg,notes,photos},price})}); if(!res.ok){const txt=await res.text(); alert(`PDF fel ${res.status}:\n${txt}`); return;} const blob=await res.blob(); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=`vardering-${brand||"maskin"}.pdf`; a.click(); URL.revokeObjectURL(url); }
  async function handleUploadChange(ev: React.ChangeEvent<HTMLInputElement>){ const files=ev.target.files; if(!files) return; setUploading(true); try{ const urls:string[]=[]; for(const file of Array.from(files)){ const form=new FormData(); form.append("file", file); const res=await fetch("/api/upload",{method:"POST",body:form}); const data=await res.json(); if(res.ok&&data.url) urls.push(data.url); else alert("Uppladdning misslyckades: "+(data.error||res.status)); } setPhotos(p=>[...p,...urls]); } finally { setUploading(false); ev.target.value=""; } }
  return (<div className="container">
    <h1>Maskinvärdering – Full (Supabase)</h1><p className="note">Auth-skyddad admin, Supabase DB + Storage, och riktig PDF.</p>
    <div className="grid" style={{gridTemplateColumns:"2fr 1fr"}}>
      <div className="card"><h2>Ange maskindata</h2>
        <div className="grid grid-2" style={{marginTop:12}}>
          <div><label>Maskintyp</label><select value={type} onChange={e=>setType(e.target.value)}>{Object.keys(BASE_TABLE).map(t=><option key={t} value={t}>{t}</option>)}</select></div>
          <div><label>Märke</label><input value={brand} onChange={e=>setBrand(e.target.value)} placeholder="t.ex. Volvo, CAT"/></div>
          <div><label>Modell</label><input value={model} onChange={e=>setModel(e.target.value)} placeholder="t.ex. L90H"/></div>
          <div><label>Årsmodell</label><input type="number" value={year} onChange={e=>setYear(Number(e.target.value))}/></div>
          <div><label>Drifttimmar</label><input type="number" value={hours} onChange={e=>setHours(Number(e.target.value))}/></div>
          <div><label>Skick</label><select value={condition} onChange={e=>setCondition(e.target.value as any)}><option>Dåligt</option><option>OK</option><option>Bra</option><option>Mycket bra</option></select></div>
          <div className="kv" style={{gap:8}}><div><label>Utrustning</label></div><div><input value={extras} onChange={e=>setExtras(e.target.value)} placeholder="Snabbfäste, våg, 3:e funktion"/></div></div>
          <div className="kv" style={{gap:8}}><div><label>Reg/Serienr</label></div><div><input value={reg} onChange={e=>setReg(e.target.value)}/></div></div>
          <div className="kv" style={{gap:8}}><div><label>Kommentar</label></div><div><textarea rows={3} value={notes} onChange={e=>setNotes(e.target.value)} /></div></div>
        </div>
        <div className="card" style={{marginTop:12}}>
          <h3>Foton (valfritt)</h3>
          <input type="file" multiple accept="image/*" onChange={handleUploadChange} disabled={uploading} />
          <p className="note">Lägg till bilder. Laddas upp till Supabase Storage och public URL sparas i leadet.</p>
          <div className="grid" style={{gridTemplateColumns:'repeat(4, 1fr)', gap:8, marginTop:8}}>
            {photos.map((u,i)=>(<div key={i} className="card" style={{padding:6}}><img src={u} alt={`foto-${i}`} style={{width:'100%', height:96, objectFit:'cover', borderRadius:8}}/></div>))}
          </div>
        </div>
        <div className="btnrow" style={{marginTop:12}}>
          <button onClick={()=>setNotes(n=>n)}>Beräkna (klient)</button>
          <button className="ghost" onClick={handleServerValuation}>Beräkna (server)</button>
          <button className="secondary" onClick={handlePDF}>Ladda ner PDF</button>
        </div>
      </div>
      <div className="grid" style={{gap:16}}>
        <div className="card"><h2>Värderingsresultat</h2>
          {price.mid===0 ? <p className="note">Fyll i fälten för att se ett värde.</p> : (<div className="grid grid-3" style={{marginTop:12}}>
            <div className="card" style={{padding:12}}><div className="note">Låg</div><div style={{fontSize:22,fontWeight:700}}>{price.low.toLocaleString('sv-SE')} kr</div></div>
            <div className="card" style={{padding:12}}><div className="note">Median</div><div style={{fontSize:22,fontWeight:700}}>{price.mid.toLocaleString('sv-SE')} kr</div></div>
            <div className="card" style={{padding:12}}><div className="note">Hög</div><div style={{fontSize:22,fontWeight:700}}>{price.high.toLocaleString('sv-SE')} kr</div></div>
          </div>)}
        </div>
        <div className="card"><h3>Få full värdering</h3>
          <div className="grid grid-3">
            <div><label>Namn</label><input value={leadName} onChange={e=>setLeadName(e.target.value)} placeholder="För- och efternamn"/></div>
            <div><label>E-post</label><input value={leadEmail} onChange={e=>setLeadEmail(e.target.value)} placeholder="namn@exempel.se"/></div>
            <div><label>Telefon</label><input value={leadPhone} onChange={e=>setLeadPhone(e.target.value)} placeholder="07x…"/></div>
          </div>
          <div className="btnrow" style={{marginTop:12}}>
            <button onClick={async ()=>{ await handleSubmitLead(); }} disabled={!leadEmail||!leadName}>Skicka förfrågan</button>
            <a className="ghost" href="/admin" style={{padding:"10px 14px", border:"1px solid var(--border)", borderRadius:12}}>Öppna admin</a>
            <a className="ghost" href="/login" style={{padding:"10px 14px", border:"1px solid var(--border)", borderRadius:12}}>Logga in</a>
          </div>
        </div>
      </div>
    </div>
    <p className="note container">© {new Date().getFullYear()} Maskinvärdering AB • Demo</p>
  </div>);
}