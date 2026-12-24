import crypto from "crypto";
import { PRODUCT_FILES, PRODUCT_NAMES } from "./verify-payment.js";

// Owner-only list of every product's private delivery links, for the Product Links app (wiz-links-*.html).
// Called as /api/failed-payments?links=1 with the ADMIN_KEY in the "x-admin-key" header.
// Read straight from the delivery list in verify-payment.js, so a newly listed product shows up by itself.
// Bundles and combos are left out: their links are the same as the single products'.

const SITE = "https://wizdesigns.vercel.app";
const fails = new Map(); // ip -> { n, until }  (per server instance; slows down guessing)

export default async function links(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  const key = process.env.ADMIN_KEY || process.env.REVIEWS_KEY;
  if (!key) return res.status(503).json({ error: "Set ADMIN_KEY in Vercel first." });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
  const f = fails.get(ip);
  if (f && f.until > Date.now()) return res.status(429).json({ error: "Too many wrong tries. Wait 15 minutes." });
  const given = String(req.headers["x-admin-key"] || "");
  const h = (x) => crypto.createHash("sha256").update(x).digest();
  if (!given || !crypto.timingSafeEqual(h(given), h(key))) {
    const n = (f && f.until <= Date.now() && f.n >= 5 ? 0 : (f ? f.n : 0)) + 1;
    fails.set(ip, { n, until: n >= 5 ? Date.now() + 15 * 60 * 1000 : 0 });
    await new Promise((r) => setTimeout(r, 800));
    return res.status(401).json({ error: "That key isn't right." });
  }
  fails.delete(ip);
  const order = Object.keys(PRODUCT_FILES);
  const products = order
    .filter((k) => !k.startsWith("combo") && !String(PRODUCT_NAMES[k] || "").includes("+"))
    .map((k) => ({
      id: k,
      name: PRODUCT_NAMES[k] || k,
      links: (PRODUCT_FILES[k] || []).map((x) => ({
        label: x.label,
        url: x.url.startsWith("/") ? SITE + x.url : x.url,
        kind: /drive\.google/.test(x.url) ? "Drive" : /\.pdf$/i.test(x.url) ? "PDF" : "App",
      })),
    }));
  products.sort((a, b) => a.name.localeCompare(b.name));
  return res.status(200).json({ products });
}
