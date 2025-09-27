import { useEffect, useRef, useState } from "react";

const UI = {
  bg: "#0b0f14",
  panel: "#0b1017",
  green: "#4df2a1",
  cyan: "#64d7ff",
  text: "#e3f1ff",
  dim: "#9fb6cc",
  accent: "#8b5cf6"
};

// simple typewriter component
function Type({ text, speed=14 }) {
  const [out, setOut] = useState("");
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      i++;
      setOut(text.slice(0, i));
      if (i >= text.length) clearInterval(t);
    }, speed);
    return () => clearInterval(t);
  }, [text, speed]);
  return <span>{out}<span className="caret">▋</span><style jsx>{`
    .caret { color:${UI.cyan}; animation: blink 1s step-end infinite; }
    @keyframes blink { 50% { opacity: 0; } }
  `}</style></span>;
}

export default function Orion() {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  // inputs
  const [brand, setBrand] = useState("");
  const [industry, setIndustry] = useState("Beauty");
  const [goal, setGoal] = useState("Awareness");
  const [tone, setTone] = useState("Elegant");
  const [platform, setPlatform] = useState("Instagram Reel 9:16");
  const [colors, setColors] = useState("brand colors (hex or words)");
  const [audience, setAudience] = useState("women 20-35");
  const [needVoice, setNeedVoice] = useState(true);
  const [notes, setNotes] = useState("");

  // outputs
  const [copy, setCopy] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [status, setStatus] = useState(null);
  const [job, setJob] = useState(null);

  const formatMap = { "Instagram Reel 9:16":"reel_video", "Instagram Feed 1:1":"square_video", "YouTube 16:9":"wide_video" };

  async function call(path, body, method="POST") {
    const r = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: method === "POST" ? JSON.stringify(body || {}) : undefined
    });
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  }

  async function next() {
    setErr("");
    try {
      if (step === 0) {
        if (!brand.trim()) return setErr("Type your product or brand first.");
        setStep(1);
      } else if (step === 1) {
        setBusy(true);
        const payload = { product: brand, industry, goal, tone, platform, needVoice, notes: `${notes} | target audience: ${audience} | palette: ${colors}` };
        const out = await call("/api/compose", payload);
        setCopy(out);
        setBusy(false);
        setStep(2);
      } else if (step === 2) {
        setBusy(true);
        // brand-aware prompt: lock brand name, palette, industry and tone
        const prompt = [
          `${brand} hero product shot for ${industry.toLowerCase()} brand`,
          `tone: ${tone.toLowerCase()}, platform: ${platform}`,
          `target audience: ${audience}`,
          `use palette: ${colors}; keep colors consistent with brand`,
          `clean composition, ad-ready, room for headline`,
          (copy?.headline ? `headline overlay: "${copy.headline}"` : ""),
        ].filter(Boolean).join(", ");
        const img = await call("/api/render", { prompt });
        setImageUrl(img.url);
        setBusy(false);
        setStep(3);
      } else if (step === 3) {
        if (needVoice && copy?.script) {
          setBusy(true);
          const tts = await call("/api/tts", { text: copy.script, voice: "alloy" });
          setAudioUrl(tts.audioDataUrl);
          setBusy(false);
        }
        setStep(4);
      } else if (step === 4) {
        setBusy(true);
        const fmt = formatMap[platform] || "square_video";
        const payload = { title: copy?.headline || brand, imageUrl, format: fmt };
        if (audioUrl.startsWith("https://")) payload.audioUrl = audioUrl;
        const job = await call("/api/renderVideo", payload);
        setJob(job);
        setBusy(false);
        setStep(5);
        const t = setInterval(async () => {
          try {
            const s = await call(`/api/status?id=${encodeURIComponent(job.id)}`, null, "GET");
            setStatus(s);
            if (s.status === "done") clearInterval(t);
          } catch {}
        }, 4000);
      }
    } catch (e) {
      setBusy(false);
      setErr(e.message);
    }
  }

  return (
    <main style={{ minHeight:"100vh", background:UI.bg, color:UI.text, fontFamily:"ui-monospace, SFMono-Regular, Menlo, monospace", padding:"24px" }}>
      <div style={{ maxWidth:980, margin:"0 auto", background:UI.panel, borderRadius:14, border:"1px solid rgba(100,215,255,.12)", boxShadow:"0 10px 30px rgba(0,0,0,.25)" }}>
        <header style={{ padding:"16px 18px", borderBottom:"1px solid rgba(100,215,255,.12)" }}>
          <div style={{ color:UI.cyan, fontWeight:700 }}><Type text="Orion v5 — Social Media Agent" /></div>
          <div style={{ marginTop:6, color:UI.dim }}>terminal: type your answers — Orion will compose, image, voice (optional), and assemble video.</div>
        </header>

        <section style={{ padding:"18px" }}>
          {step===0 && (
            <div>
              <div><Type text="> What product or brand are we promoting?" /></div>
              <input value={brand} onChange={e=>setBrand(e.target.value)} placeholder="e.g., Velvet Glow Serum by FLOWS" style={{ width:"100%", marginTop:10, background:"#0c1420", color:UI.text, border:"1px solid rgba(100,215,255,.16)", borderRadius:10, padding:"10px" }}/>
              <div style={{ marginTop:10 }}><button onClick={next} disabled={busy} className="btn">Continue</button></div>
            </div>
          )}

          {step===1 && (
            <div>
              <div style={{ marginBottom:6 }}><Type text="> Set context (industry, goal, tone, platform, audience, palette). Orion will draft headline, caption, hashtags & script." /></div>
              <div className="grid">
                <label>Industry<select value={industry} onChange={e=>setIndustry(e.target.value)}><option>Beauty</option><option>Tech</option><option>Fitness</option><option>Food</option><option>Fashion</option><option>Real Estate</option><option>Education</option></select></label>
                <label>Goal<select value={goal} onChange={e=>setGoal(e.target.value)}><option>Awareness</option><option>Conversion</option><option>Engagement</option><option>Tutorial</option></select></label>
                <label>Tone<select value={tone} onChange={e=>setTone(e.target.value)}><option>Elegant</option><option>Bold</option><option>Friendly</option><option>Minimal</option><option>Energetic</option></select></label>
                <label>Platform<select value={platform} onChange={e=>setPlatform(e.target.value)}><option>Instagram Reel 9:16</option><option>Instagram Feed 1:1</option><option>YouTube 16:9</option></select></label>
                <label>Audience<input value={audience} onChange={e=>setAudience(e.target.value)} placeholder="e.g., women 20-35"/></label>
                <label>Brand colors<input value={colors} onChange={e=>setColors(e.target.value)} placeholder="e.g., #0C9, #112233"/></label>
              </div>
              <label className="row"><input type="checkbox" checked={needVoice} onChange={e=>setNeedVoice(e.target.checked)} /> include voiceover</label>
              <textarea rows={3} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="any offers, CTA, constraints..." />
              <div style={{ marginTop:10 }}><button onClick={next} disabled={busy} className="btn">{busy?"Thinking…":"Create copy"}</button></div>

              {copy && (
                <div className="panel">
                  <div><b>Headline:</b> {copy.headline}</div>
                  <div style={{ marginTop:6 }}><b>Caption:</b> {copy.caption}</div>
                  <div style={{ marginTop:6 }}><b>Hashtags:</b> {(copy.hashtags||[]).join(" ")}</div>
                  {copy.script && <div style={{ marginTop:6 }}><b>Script:</b> {copy.script}</div>}
                </div>
              )}
            </div>
          )}

          {step===2 && (
            <div>
              <div><Type text="> Generating a brand-aware image…" /></div>
              <button onClick={next} disabled={busy} className="btn" style={{ marginTop:10 }}>{busy?"Rendering…":"Render image"}</button>
              {imageUrl && <div className="imgwrap"><img src={imageUrl} /></div>}
            </div>
          )}

          {step===3 && (
            <div>
              <div><Type text={needVoice?"> Generating voiceover preview…":"> Skipping voiceover."} /></div>
              <button onClick={next} className="btn" style={{ marginTop:10 }}>{needVoice?"Generate voiceover":"Assemble video"}</button>
              {audioUrl && <div style={{ marginTop:12 }}><audio controls src={audioUrl}/></div>}
            </div>
          )}

          {step===4 && (
            <div>
              <div><Type text="> Assembling video via Shotstack…" /></div>
              <button onClick={next} className="btn" style={{ marginTop:10 }}>Assemble</button>
            </div>
          )}

          {step===5 && (
            <div>
              <div><Type text="> Rendering… polling status every 4s." /></div>
              {status && (
                <div className="panel">
                  <div><b>Status:</b> {status.status}</div>
                  {status.hostedUrl && <div className="video"><video controls src={status.hostedUrl}/></div>}
                </div>
              )}
            </div>
          )}

          {err && <div style={{ color:"#ff6b6b", marginTop:10 }}>Error: {err}</div>}
        </section>
      </div>

      <style jsx>{`
        .btn{background:${UI.accent}; color:#08131D; font-weight:700; padding:10px 14px; border:none; border-radius:10px; cursor:pointer}
        select,input,textarea{width:100%; background:#0c1420; color:${UI.text}; border:1px solid rgba(100,215,255,.16); border-radius:10px; padding:8px}
        .grid{display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:10px}
        .row{display:flex; align-items:center; gap:8px; color:${UI.dim}; margin-top:8px}
        .panel{margin-top:10px; background:#0c1420; border:1px solid rgba(100,215,255,.16); border-radius:10px; padding:10px}
        .imgwrap{margin-top:12px; border:1px solid rgba(100,215,255,.16); border-radius:10px; overflow:hidden}
        .imgwrap img{display:block; width:100%}
        .video video{max-width:100%}
      `}</style>
    </main>
  );
}
