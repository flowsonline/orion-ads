import { useEffect, useState } from "react";
const UI={bg:"#0B0F1A",panel:"#0F1629",text:"#E8EEFF",muted:"#9BB0D3",grad:"linear-gradient(135deg,#8B5CF6 0%, #22D3EE 100%)"};
function Card({title,children,subtitle}){return(<section style={{background:UI.panel,borderRadius:16,padding:16,border:"1px solid rgba(255,255,255,0.06)"}}><div style={{display:"flex",alignItems:"baseline",gap:8,marginBottom:8}}><h3 style={{margin:0,fontSize:18,color:UI.text}}>{title}</h3>{subtitle&&<small style={{color:UI.muted}}>{subtitle}</small>}</div>{children}</section>)}
function Btn({on,children,disabled}){return(<button onClick={on} disabled={disabled} style={{padding:"10px 14px",border:"none",borderRadius:12,color:"#08131D",backgroundImage:UI.grad,opacity:disabled?0.6:1,cursor:disabled?'not-allowed':'pointer',fontWeight:700}}>{children}</button>)}
export default function Studio(){
  const [prompt,setPrompt]=useState("Ad-ready hero photo of {BRAND NAME} product using palette {#hex or words}, clean composition, room for headline.");
  const [imageUrl,setImageUrl]=useState("");
  const [script,setScript]=useState("Meet the new Velvet Glow Serum. Brighter skin in 7 days. Shop now at flows.example.");
  const [voice,setVoice]=useState("alloy");
  const [audioUrl,setAudioUrl]=useState("");
  const [title,setTitle]=useState("Velvet Glow Serum");
  const [format,setFormat]=useState("square_video");
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState(null); const [job,setJob]=useState(null);
  async function call(p,b,m='POST'){const r=await fetch(p,{method:m,headers:{'Content-Type':'application/json'},body:m==='POST'?JSON.stringify(b||{}):undefined});if(!r.ok)throw new Error(await r.text());return r.json();}
  const genImage=async()=>{setBusy(true);try{const r=await call('/api/render',{prompt});setImageUrl(r.url);}finally{setBusy(false)}}
  const genTTS=async()=>{setBusy(true);try{const r=await call('/api/tts',{text:script,voice});setAudioUrl(r.audioDataUrl);}finally{setBusy(false)}}
  const renderVideo=async()=>{setBusy(true);try{const payload={title,imageUrl,format}; if(audioUrl.startsWith('https://')) payload.audioUrl=audioUrl; const r=await call('/api/renderVideo',payload); setJob(r);}finally{setBusy(false)}}
  useEffect(()=>{if(!job?.id)return; const t=setInterval(async()=>{try{const s=await call(`/api/status?id=${encodeURIComponent(job.id)}`,null,'GET'); setStatus(s);}catch{}},4000); return()=>clearInterval(t);},[job?.id]);
  return(<main style={{minHeight:"100vh",background:UI.bg,color:UI.text,padding:24,fontFamily:"Inter,system-ui"}}>
    <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
      <h1 style={{margin:0}}>FLOWS Media Studio</h1>
      <a href="/orion" style={{color:UI.muted}}>Try Orion Agent ↗</a>
    </header>
    <div style={{display:'grid',gridTemplateColumns:"1fr 1fr",gap:24}}>
      <Card title="1) Generate Image" subtitle="Replicate (FLUX 1.1 pro)">
        <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={5} style={{width:'100%',background:'#0C1426',color:UI.text,borderRadius:12,border:'1px solid rgba(255,255,255,0.08)',padding:10}}/>
        <div style={{marginTop:8}}><Btn disabled={busy} on={genImage}>Generate Image</Btn></div>
        {imageUrl && <div style={{marginTop:12,borderRadius:12,overflow:'hidden',border:'1px solid rgba(255,255,255,0.08)'}}><img src={imageUrl} style={{display:'block',width:'100%'}}/></div>}
      </Card>
      <Card title="2) Voiceover" subtitle="OpenAI TTS">
        <textarea value={script} onChange={e=>setScript(e.target.value)} rows={5} style={{width:'100%',background:'#0C1426',color:UI.text,borderRadius:12,border:'1px solid rgba(255,255,255,0.08)',padding:10}}/>
        <div style={{display:'flex',gap:8,marginTop:8,alignItems:'center'}}><label style={{color:UI.muted}}>Voice</label>
          <select value={voice} onChange={e=>setVoice(e.target.value)} style={{background:'#0C1426',color:UI.text,borderRadius:10,border:'1px solid rgba(255,255,255,0.08)',padding:'6px 8px'}}>
            <option value="alloy">alloy</option><option value="verse">verse</option><option value="aria">aria</option>
          </select>
        </div>
        <div style={{marginTop:8}}><Btn disabled={busy} on={genTTS}>Generate Voice</Btn></div>
        {audioUrl && <div style={{marginTop:12}}><audio controls src={audioUrl}/></div>}
      </Card>
    </div>
    <div style={{marginTop:20}}>
      <Card title="3) Assemble Video" subtitle="Shotstack (webhook + polling)">
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12}}>
          <div><label style={{color:UI.muted}}>Title</label><input value={title} onChange={e=>setTitle(e.target.value)} style={{width:'100%',background:'#0C1426',color:'#E8EEFF',borderRadius:10,border:'1px solid rgba(255,255,255,0.08)',padding:'8px'}}/></div>
          <div><label style={{color:UI.muted}}>Format</label><select value={format} onChange={e=>setFormat(e.target.value)} style={{width:'100%',background:'#0C1426',color:'#E8EEFF',borderRadius:10,border:'1px solid rgba(255,255,255,0.08)',padding:'8px'}}>
            <option value="square_video">Instagram Feed (1:1)</option><option value="reel_video">Reel / Story (9:16)</option><option value="wide_video">YouTube / Wide (16:9)</option></select></div>
          <div><label style={{color:UI.muted}}>Image URL</label><input value={imageUrl} onChange={e=>setImageUrl(e.target.value)} style={{width:'100%',background:'#0C1426',color:'#E8EEFF',borderRadius:10,border:'1px solid rgba(255,255,255,0.08)',padding:'8px'}}/></div>
          <div style={{gridColumn:'span 3'}}><label style={{color:UI.muted}}>Audio URL (https only for final render)</label><input value={audioUrl} onChange={e=>setAudioUrl(e.target.value)} style={{width:'100%',background:'#0C1426',color:'#E8EEFF',borderRadius:10,border:'1px solid rgba(255,255,255,0.08)',padding:'8px'}}/></div>
        </div>
        <div style={{marginTop:8}}><Btn disabled={busy} on={renderVideo}>Render Video</Btn></div>
        {status && (<div style={{marginTop:12,background:'#0C1426',borderRadius:12,padding:12,border:'1px solid rgba(255,255,255,0.08)'}}><strong>Status:</strong> {status.status}{status.hostedUrl && <div style={{marginTop:10}}><video controls src={status.hostedUrl} style={{maxWidth:'100%'}}/></div>}</div>)}
      </Card>
    </div>
  </main>)
}
