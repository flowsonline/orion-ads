export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { prompt } = req.body || {};
  if (!prompt) return res.status(400).json({ error: "Missing prompt" });

  const token = process.env.REPLICATE_API_TOKEN;
  const version = process.env.REP_MODEL_VERSION;
  const owner = process.env.REP_MODEL_OWNER || "black-forest-labs";
  const name  = process.env.REP_MODEL_NAME  || "flux-1.1-pro";
  if (!token) return res.status(500).json({ error: "Missing REPLICATE_API_TOKEN" });

  try {
    let url = "https://api.replicate.com/v1/predictions";
    let body = {};
    if (version) {
      body = { version, input: { prompt } };
    } else {
      url = `https://api.replicate.com/v1/models/${owner}/${name}/predictions`;
      body = { input: { prompt } };
    }
    const r = await fetch(url, {
      method: "POST",
      headers: { "Authorization": \`Bearer \${token}\`, "Content-Type": "application/json", "Prefer": "wait" },
      body: JSON.stringify(body)
    });
    if (!r.ok) return res.status(502).json({ error: "Replicate error", details: await r.text() });
    const data = await r.json();
    const out = Array.isArray(data.output) ? data.output[0] : data.output;
    res.status(200).json({ url: out });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
