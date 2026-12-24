import crypto from "crypto";

// Sync for your private planner (/my-planner-app-*.html) and Wiz HQ's expenses & pipeline (/wiz-hq-*.html),
// so the same data shows on every phone and laptop. ?sync=1 is the planner, ?sync=hq is Wiz HQ.
// Needs ADMIN_KEY in Vercel, sent in the "x-admin-key" header, and a free Upstash Redis store connected
// to the project in Vercel (Storage). Vercel then sets KV_REST_API_URL / KV_REST_API_TOKEN
// (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN) by itself.
// The planner encrypts its data on the device with your key before sending it, so the store only holds
// scrambled text.
//   GET  /api/failed-payments?sync=1             -> { rev, blob } (rev "" and blob null when nothing is saved yet)
//   POST /api/failed-payments?sync=1  { base, blob } -> { rev }  saves only if base is still the latest rev,
//        otherwise 409 { rev, blob } with the newer copy, so the planner can merge and try again.
// Served through failed-payments.js: the free Vercel plan allows 12 functions.

const SPACES = { "1": "myplanner", hq: "wizhq" };
const MAX = 3 * 1024 * 1024; // encrypted, compressed text

const clean = (v) => String(v || "").trim().replace(/^["']|["']$/g, "").trim();
export function store() {
  // Use whichever pair is complete: the Vercel Upstash integration's KV_* names, or Upstash's own names.
  for (const [u, t] of [["KV_REST_API_URL", "KV_REST_API_TOKEN"], ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]]) {
    let url = clean(process.env[u]), token = clean(process.env[t]);
    if (!url || !token) continue;
    if (!/^[a-z]+:\/\//i.test(url)) url = "https://" + url;
    return { url: url.replace(/\/+$/, ""), token, names: u + " / " + t };
  }
  return null;
}

// Why the store can't be reached, in words that never include the URL's secret parts or the token.
function reason(err, db) {
  const m = String((err && err.message) || err);
  if (/^rediss?:/i.test(db.url)) return db.names + ": the URL is the redis:// one; use the REST URL (starts with https://)";
  if (/Store replied (401|403)/.test(m)) return db.names + ": the token was not accepted; copy the REST token (not the read-only one)";
  if (/Store replied 404/.test(m)) return db.names + ": the URL is not the REST URL (https://…upstash.io)";
  if (/Store replied/.test(m)) return m;
  if (/Invalid URL|ENOTFOUND|EAI_AGAIN|getaddrinfo|fetch failed/i.test(m + " " + ((err && err.cause && err.cause.code) || ""))) return db.names + ": the URL can't be reached; check it's the REST URL (https://…upstash.io)";
  return m.slice(0, 120);
}

export async function redis(db, commands) {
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

  const ns = SPACES[String((req.query && req.query.sync) || "")];
  if (!ns) return res.status(400).json({ error: "Unknown sync space" });
  const REV = ns + ":rev", DATA = ns + ":data";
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
    return res.status(502).json({ error: "Could not reach the sync storage (" + reason(err, db) + ")" });
  }
}
