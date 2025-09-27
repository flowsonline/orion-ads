export const config = { api: { bodyParser: { sizeLimit: "5mb" } } };
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { text, voice = "alloy" } = req.body || {};
  if (!text || !String(text).trim()) return res.status(400).json({ error: "Missing text" });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(500).json({ error: "Missing OPENAI_API_KEY" });
  try {
    const r = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: { "Authorization": \`Bearer \${key}\`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-4o-mini-tts", voice, input: text, format: "mp3" })
    });
    if (!r.ok) return res.status(502).json({ error: "OpenAI TTS error", details: await r.text() });
    const buf = await r.arrayBuffer();
    const base64 = Buffer.from(buf).toString("base64");
    res.status(200).json({ audioDataUrl: "data:audio/mpeg;base64," + base64 });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
