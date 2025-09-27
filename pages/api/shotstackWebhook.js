export const config = { api: { bodyParser: { sizeLimit: "2mb" } } };
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try { console.log("Shotstack webhook received:", JSON.stringify(req.body || {})); res.status(200).json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
}
