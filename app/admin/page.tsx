"use client";
import React, { useEffect, useState } from "react";
type Lead = { id?: string; created_at?: string; name: string; email: string; phone?: string; machine: any; price: { low:number; mid:number; high:number } };
export default function AdminPage() {
  const [rows, setRows] = useState<Lead[]>([]);
  async function refresh(){ const r = await fetch("/api/leads", { cache: "no-store" }); const d = await r.json(); setRows(d); }
  useEffect(()=>{ refresh(); }, []);
  async function clearAll(){ await fetch("/api/leads", { method: "DELETE" }); await refresh(); }
  return (<div className="container">
    <h1>Admin – inkomna leads</h1><p className="note">Leads lagras i Supabase (Postgres) med Auth.</p>
    <div style={{display:"flex", gap:10, margin:"10px 0"}}><button className="ghost" onClick={refresh}>Uppdatera</button><button className="ghost" onClick={clearAll}>Rensa</button><a className="ghost" href="/">Tillbaka</a></div>
    {rows.length===0 ? <p className="note">Inga leads ännu.</p> : (<div style={{overflow:"auto", maxHeight:480, border:"1px solid var(--border)", borderRadius:12}}>
      <table className="table" style={{width:"100%"}}><thead><tr><th>Datum</th><th>Kund</th><th>Kontakt</th><th>Maskin</th><th>Pris (med)</th></tr></thead>
      <tbody>{rows.map((r:any,i:number)=>(<tr key={i}>
        <td>{new Date(r.created_at).toLocaleString('sv-SE')}</td>
        <td>{r.name}</td>
        <td><div>{r.email}</div><div className="note">{r.phone}</div></td>
        <td><div>{r.machine?.type} • {r.machine?.brand} {r.machine?.model}</div><div className="note">{r.machine?.year} • {r.machine?.hours} h • {r.machine?.condition}</div></td>
        <td style={{fontWeight:600}}>{r.price?.mid?.toLocaleString?.('sv-SE')} kr</td>
      </tr>))}</tbody></table></div>)}
  </div>);
}