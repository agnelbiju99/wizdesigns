import crypto from "crypto";
import { PRODUCT_FILES, PRODUCT_NAMES } from "./verify-payment.js";
import { store, redis } from "./_sync.js";

// Owner-only list of every product's private delivery links, for the Product Links app (wiz-links-*.html).
//   GET  /api/failed-payments?links=1                 header x-links-key  -> { products }
//   POST /api/failed-payments?links=1&setkey=1        header x-admin-key, body { key }  -> { ok }
// Simplest: set PRODUCT_LINKS_KEY in Vercel (Settings → Environment Variables) and redeploy; that key opens it.
// Or the app's own key, chosen inside the app. Only a hash of it is kept (in the same Upstash store
// as Wiz HQ sync). Setting or changing it always needs the ADMIN_KEY, so nobody else can set it.
// Until a links key is set, the ADMIN_KEY opens the list, and the app asks you to choose a key.
// After that, only the links key opens it; the ADMIN_KEY no longer does (it still works for Wiz HQ).
// Links are read straight from the delivery list in verify-payment.js, so a new product shows up by itself.
// Bundles and combos are left out: their links are the same as the single products'.

const SITE = "https://wizdesigns.vercel.app";
const HASH_KEY = "wizlinks:keyhash";
// Public store page for each product: /<key>.html, which is how every listing is named.
// Only the older ones below use a different file name.
const PAGE_ALIAS = { "year-reset": "year-reset-2027", "debt-tracker": "debt-free-tracker", "job-tracker": "job-hunt-tracker", "board-exam": "board-exam-tracker" };
const fails = new Map(); // ip -> { n, until }  (per server instance; slows down guessing)
const sha = (x) => crypto.createHash("sha256").update(String(x)).digest();
const clean = (v) => String(v || "").trim().replace(/^["']|["']$/g, "").trim();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

function blocked(ip) { const f = fails.get(ip); return f && f.until > Date.now(); }
async function wrong(ip, res, msg) {
  const f = fails.get(ip);
  const n = (f && f.until && f.until <= Date.now() ? 0 : f ? f.n : 0) + 1;
  fails.set(ip, { n, until: n >= 5 ? Date.now() + 15 * 60 * 1000 : 0 });
  await new Promise((r) => setTimeout(r, 800));
  return res.status(401).json({ error: msg || "That key isn't right." });
}

async function readHash(db) {
  const [v] = await redis(db, [["GET", HASH_KEY]]);
  if (!v) return null;
  try { return JSON.parse(v); } catch (e) { return null; }
}
function check(given, saved) {
  const h = crypto.scryptSync(given, Buffer.from(saved.salt, "hex"), 32);
  return crypto.timingSafeEqual(h, Buffer.from(saved.hash, "hex"));
}

function list() {
  return Object.keys(PRODUCT_FILES)
    .filter((k) => !k.startsWith("combo") && !String(PRODUCT_NAMES[k] || "").includes("+"))
    .map((k) => ({
      id: k,
      name: PRODUCT_NAMES[k] || k,
      page: SITE + "/" + (PAGE_ALIAS[k] || k) + ".html",
      links: (PRODUCT_FILES[k] || []).map((x) => ({
        label: x.label,
        url: x.url.startsWith("/") ? SITE + x.url : x.url,
        kind: /drive\.google/.test(x.url) ? "Drive" : /\.pdf$/i.test(x.url) ? "PDF" : "App",
      })),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export default async function links(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  const admin = process.env.ADMIN_KEY || process.env.REVIEWS_KEY;
  if (!admin) return res.status(503).json({ error: "Set ADMIN_KEY in Vercel first." });
  const db = store();
  if (!db) return res.status(503).json({ error: "The site's storage isn't connected." });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
  if (blocked(ip)) return res.status(429).json({ error: "Too many wrong tries. Wait 15 minutes." });

  let saved;
  try { saved = await readHash(db); } catch (e) { return res.status(503).json({ error: "Couldn't reach the site's storage. Try again." }); }

  // Choose or change the app's own key: always needs the ADMIN_KEY.
  if (req.method === "POST" && req.query && req.query.setkey) {
    const given = String(req.headers["x-admin-key"] || "");
    if (!given || !same(given, admin)) return wrong(ip, res, "That admin key isn't right.");
    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    const key = String((body && body.key) || "");
    if (key.length < 8) return res.status(400).json({ error: "Use at least 8 characters." });
    if (same(key, admin)) return res.status(400).json({ error: "Pick a key that's different from your admin key." });
    const salt = crypto.randomBytes(16);
    const hash = crypto.scryptSync(key, salt, 32);
    try { await redis(db, [["SET", HASH_KEY, JSON.stringify({ salt: salt.toString("hex"), hash: hash.toString("hex"), at: Date.now() })]]); }
    catch (e) { return res.status(503).json({ error: "Couldn't save the key. Try again." }); }
    fails.delete(ip);
    return res.status(200).json({ ok: true });
  }

  const given = clean(req.headers["x-links-key"]);
  if (!given) return wrong(ip, res);
  const envKey = clean(process.env.PRODUCT_LINKS_KEY);
  if (envKey && same(given, envKey)) { fails.delete(ip); return res.status(200).json({ products: list(), keySet: true }); }
  if (envKey && !saved) return wrong(ip, res);
  if (saved) {
    if (!check(given, saved)) return wrong(ip, res);
    fails.delete(ip);
    return res.status(200).json({ products: list(), keySet: true });
  }
  // No app key yet: the ADMIN_KEY opens it once, so the app can ask you to choose one.
  if (!same(given, admin)) return wrong(ip, res, "That key isn't right. Also, the live site doesn't have PRODUCT_LINKS_KEY yet: add it in Vercel (Production) and redeploy the latest main deployment.");
  fails.delete(ip);
  return res.status(200).json({ products: list(), keySet: false });
}
