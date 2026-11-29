import crypto from "crypto";
import Razorpay from "razorpay";

// Your private list of buyer reviews (saved by /api/review onto each payment's notes).
// Open: https://wizdesigns.vercel.app/api/reviews?key=YOUR_REVIEWS_KEY
// REVIEWS_KEY is an environment variable you set in Vercel (Settings → Environment Variables).
// Shows the last 90 days, newest first. Nothing here is public: without the key it shows nothing.

const MAX_PAGES = 30; // up to 3,000 payments
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export default async function handler(req, res) {
  const key = process.env.REVIEWS_KEY;
  if (!key) return res.status(503).send("Set REVIEWS_KEY in Vercel to use this page.");
  const given = String((req.query && req.query.key) || "");
  const a = Buffer.from(crypto.createHash("sha256").update(given).digest("hex"));
  const b = Buffer.from(crypto.createHash("sha256").update(key).digest("hex"));
  if (!crypto.timingSafeEqual(a, b)) return res.status(404).send("Not found");

  const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  const since = Math.floor(Date.now() / 1000) - 90 * 24 * 60 * 60;
  const rows = [];
  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const r = await instance.payments.all({ from: since, count: 100, skip: page * 100 });
      const batch = r.items || [];
      batch.forEach((p) => { if (p.notes && p.notes.review_rating) rows.push(p); });
      if (batch.length < 100) break;
    }
  } catch (err) {
    console.error("Reviews list failed:", err);
    return res.status(500).send("Could not load reviews");
  }

  const ist = (t) => new Date((t + 5.5 * 3600) * 1000).toISOString().slice(0, 16).replace("T", " ");
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Buyer reviews</title>
<style>body{font-family:system-ui,sans-serif;background:#0b0f14;color:#e8edf2;margin:0;padding:16px;max-width:720px;margin:auto}h1{font-size:20px}
.r{background:#151b23;border:1px solid #253041;border-radius:12px;padding:14px;margin:12px 0}.s{color:#f5c451;font-size:18px}.t{font-size:16px;margin:8px 0;line-height:1.45}
.m{color:#8a97a8;font-size:13px}.ok{color:#3ddc97}.no{color:#ff7a7a}</style></head><body>
<h1>Buyer reviews · ${rows.length}</h1><p class="m">From the thank-you screen, verified purchases only. "Can show" = the buyer allowed it on the website.</p>
${rows.map((p) => { const n = p.notes; const s = Math.max(0, Math.min(5, +n.review_rating || 0)); return `<div class="r"><div class="s">${"★".repeat(s)}${"☆".repeat(5 - s)}</div>
<div class="t">${esc(n.review_text) || "<i>(no text)</i>"}</div>
<div class="m">${esc(n.review_name) || "No name"} · ${esc(n.product || "")} · ₹${p.amount / 100} · paid ${ist(p.created_at)} IST · ${n.review_ok === "yes" ? '<span class="ok">Can show</span>' : '<span class="no">Private</span>'}</div></div>`; }).join("")}
</body></html>`;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).send(html);
}
