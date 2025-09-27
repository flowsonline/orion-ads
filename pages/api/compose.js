export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(500).json({ error: "Missing OPENAI_API_KEY" });

  const { product, industry, goal, tone, platform, needVoice, notes } = req.body || {};
  if (!product || !industry || !goal || !tone || !platform) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const prompt = `You are Orion, a social strategist. Return ONLY JSON with keys: headline, caption (2-3 sentences + CTA), hashtags (array), script (6-12s if needVoice=true). Inputs: product=${product}, industry=${industry}, goal=${goal}, tone=${tone}, platform=${platform}, needVoice=${needVoice}, notes=${notes||"none"}`;

  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": \`Bearer \${key}\`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "user", content: prompt }], temperature: 0.7 })
    });
    if (!r.ok) return res.status(502).json({ error: "OpenAI compose error", details: await r.text() });
    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content || "{}";
    const match = text.match(/\{[\s\S]*\}/);
    const out = match ? JSON.parse(match[0]) : {};
    return res.status(200).json(out);
  } catch (e) { return res.status(500).json({ error: e.message }); }
}
