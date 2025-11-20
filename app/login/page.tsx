"use client";
import React, { useState } from "react";
import { supabaseClient } from "../../lib/supabaseClient";
export default function LoginPage() {
  const [email, setEmail] = useState(""); const [loading, setLoading] = useState(false); const [sent, setSent] = useState(false);
  async function sendLink() {
    setLoading(true);
    const supabase = supabaseClient();
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined } });
    setLoading(false);
    if (error) alert(error.message); else setSent(true);
  }
  return (<div className="container" style={{maxWidth:420}}>
    <h1>Logga in</h1><p className="note">Skriv din e-post så skickar vi en magisk länk.</p>
    {!sent ? (<div className="card"><label>E-post</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="namn@exempel.se" />
    <div className="btnrow" style={{marginTop:12}}><button onClick={sendLink} disabled={loading||!email}>{loading?"Skickar...":"Skicka länk"}</button></div></div>) :
    (<div className="card"><p>Kolla din e-post och klicka på inloggningslänken.</p></div>)}
    <div className="btnrow" style={{marginTop:12}}><a className="ghost" href="/">Tillbaka</a></div>
  </div>);
}