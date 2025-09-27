const MAP = {
  square_video: { aspectRatio: "1:1", length: 6, resolution: "hd" },
  reel_video:   { aspectRatio: "9:16", length: 8, resolution: "1080" },
  wide_video:   { aspectRatio: "16:9", length: 6, resolution: "hd" }
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { title = "My Ad", imageUrl, audioUrl, format = "square_video" } = req.body || {};
  if (!imageUrl) return res.status(400).json({ error: "Missing imageUrl" });

  const key = process.env.SHOTSTACK_API_KEY;
  const host = process.env.SHOTSTACK_HOST || "v1";
  const baseUrl = process.env.BASE_URL;
  if (!key) return res.status(500).json({ error: "Missing SHOTSTACK_API_KEY" });
  if (!baseUrl) return res.status(500).json({ error: "Missing BASE_URL (e.g., https://your-app.vercel.app)" });

  const base = host === "stage" ? "https://api.shotstack.io/edit/stage" : "https://api.shotstack.io/edit/v1";
  const endpoint = `${base}/render`;

  const cfg = MAP[format] || MAP.square_video;

  const clips = [
    { asset: { type: "image", src: imageUrl, fit: "cover" }, start: 0, length: cfg.length },
    { asset: { type: "title", text: title, style: "minimal", size: "small" }, start: 0.5, length: Math.max(cfg.length - 1, 1) }
  ];

  const timeline = {
    soundtrack: audioUrl ? { src: audioUrl, effect: "fadeInFadeOut", volume: 1 } : null,
    background: "#000000",
    tracks: [{ clips }]
  };

  const payload = {
    timeline,
    output: { format: "mp4", resolution: cfg.resolution, aspectRatio: cfg.aspectRatio },
    callback: `${baseUrl}/api/shotstackWebhook`
  };

  try {
    const r = await fetch(endpoint, {
      method: "POST",
      headers: { "x-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: "Shotstack error", details: data });
    res.status(200).json({ id: data.response?.id, status: data.response?.status || "queued" });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
