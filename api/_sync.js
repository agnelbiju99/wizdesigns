import crypto from "crypto";

// Sync for your private planner (/my-planner-app-*.html), so the same data shows on every phone and laptop.
// Needs ADMIN_KEY in Vercel, sent in the "x-admin-key" header, and a free Upstash Redis store connected
// to the project in Vercel (Storage). Vercel then sets KV_REST_API_URL / KV_REST_API_TOKEN
// (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN) by itself.
// The planner encrypts its data on the device with your key before sending it, so the store only holds
// scrambled text.
//   GET  /api/failed-payments?sync=1             -> { rev, blob } (rev "" and blob null when nothing is saved yet)
//   POST /api/failed-payments?sync=1  { base, blob } -> { rev }  saves only if base is still the latest rev,
//        otherwise 409 { rev, blob } with the newer copy, so the planner can merge and try again.
// Served through failed-payments.js: the free Vercel plan allows 12 functions.

const REV = "myplanner:rev", DATA = "myplanner:data";
const MAX = 3 * 1024 * 1024; // encrypted, compressed text

function store() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

async function redis(db, commands) {
  const r = await fetch(db.url + "/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + db.token, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!r.ok) throw new Error("Store replied " + r.status);
  const out = await r.json();
  return out.map((x) => { if (x.error) throw new Error(x.error); return x.result; });
}

export default async function sync(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const key = process.env.ADMIN_KEY || process.env.REVIEWS_KEY;
  if (!key) return res.status(503).json({ error: "Set ADMIN_KEY in Vercel first.", code: "nokey" });
  const h = (s) => crypto.createHash("sha256").update(String(s)).digest();
  if (!crypto.timingSafeEqual(h(req.headers["x-admin-key"] || ""), h(key))) return res.status(401).json({ error: "Wrong key" });

  const db = store();
  if (!db) return res.status(503).json({ error: "Sync storage isn't connected yet.", code: "nostore" });

  try {
    if (req.method === "GET") {
      const [rev, blob] = await redis(db, [["GET", REV], ["GET", DATA]]);
      return res.status(200).json({ rev: rev || "", blob: blob || null });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = null; } }
    const base = String((body && body.base) || "");
    const blob = body && body.blob;
    if (typeof blob !== "string" || !blob || blob.length > MAX) return res.status(400).json({ error: "Nothing to save, or too big" });
    // Two quick steps rather than a transaction: one person's devices, a clash inside the same
    // split second is not worth the extra moving parts.
    const [rev, cur] = await redis(db, [["GET", REV], ["GET", DATA]]);
    if ((rev || "") !== base) return res.status(409).json({ rev: rev || "", blob: cur || null });
    const next = Date.now().toString(36) + "-" + crypto.randomBytes(4).toString("hex");
    await redis(db, [["SET", DATA, blob], ["SET", REV, next]]);
    return res.status(200).json({ rev: next });
  } catch (err) {
    console.error("Planner sync failed:", err);
    return res.status(502).json({ error: "Could not reach the sync storage" });
  }
}
