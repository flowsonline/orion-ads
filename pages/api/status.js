export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const id = req.query?.id;
  if (!id) return res.status(400).json({ error: "Missing id" });

  const key = process.env.SHOTSTACK_API_KEY;
  const host = process.env.SHOTSTACK_HOST || "v1";
  if (!key) return res.status(500).json({ error: "Missing SHOTSTACK_API_KEY" });

  const base = host === "stage" ? "https://api.shotstack.io/edit/stage" : "https://api.shotstack.io/edit/v1";
  const endpoint = `${base}/render/${id}`;

  try {
    const r = await fetch(endpoint, { headers: { "x-api-key": key } });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: "Shotstack status error", details: data });
    const resp = data?.response || {};
    res.status(200).json({ id, status: resp.status, hostedUrl: resp?.output?.url });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
