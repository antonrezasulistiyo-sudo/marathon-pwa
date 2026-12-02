// Meneruskan event workout ke Intervals.icu. API key tidak disimpan di server dan tidak dicatat.
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Gunakan POST" });
  const b = req.body || {};
  const id = String(b.id || "").trim();
  const key = String(b.key || "").trim();
  const ev = b.events;
  if (!/^[A-Za-z0-9]{1,20}$/.test(id) || !key || !Array.isArray(ev) || !ev.length || ev.length > 400)
    return res.status(400).json({ ok: false, error: "Data tidak valid" });
  const allow = ["category", "start_date_local", "type", "name", "description", "moving_time", "external_id"];
  const clean = ev.map((e) => {
    const o = {};
    allow.forEach((k) => { if (e && e[k] !== undefined) o[k] = e[k]; });
    return o;
  });
  try {
    const r = await fetch(`https://intervals.icu/api/v1/athlete/${id}/events/bulk?upsert=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from("API_KEY:" + key).toString("base64") },
      body: JSON.stringify(clean),
    });
    const t = await r.text();
    res.status(r.ok ? 200 : r.status).json({ ok: r.ok, status: r.status, count: r.ok ? clean.length : 0, detail: r.ok ? undefined : t.slice(0, 200) });
  } catch (e) {
    res.status(502).json({ ok: false, error: "Tidak bisa menghubungi Intervals.icu" });
  }
};
