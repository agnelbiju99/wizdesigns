import crypto from "crypto";
import Razorpay from "razorpay";
import { productsOf, reviewable, reviewLink, waMessage, ASK_AFTER } from "./_reviewask.js";
import { digits } from "./_failed.js";

// Your private list of buyer reviews (saved by /api/review onto each payment's notes).
// Open: https://wizdesigns.vercel.app/api/reviews?key=YOUR_REVIEWS_KEY
//       https://wizdesigns.vercel.app/api/reviews?key=YOUR_REVIEWS_KEY&ask=1   → WhatsApp list: buyers from the last
//       3–14 days who haven't reviewed yet, with a one-tap message (Malayalam or English) and their review link.
// REVIEWS_KEY is an environment variable you set in Vercel (Settings → Environment Variables).
// Shows the last 90 days, newest first. Nothing here is public: without the key it shows nothing.

const MAX_PAGES = 30; // up to 3,000 payments
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const starsOf = (n) => { const s = Math.max(0, Math.min(5, +n || 0)); return "★".repeat(s) + "☆".repeat(5 - s); };
const STYLE = `body{font-family:system-ui,sans-serif;background:#0b0f14;color:#e8edf2;margin:0;padding:16px;max-width:720px;margin:auto}h1{font-size:20px}
.r{background:#151b23;border:1px solid #253041;border-radius:12px;padding:14px;margin:12px 0}.s{color:#f5c451;font-size:18px}.t{font-size:16px;margin:8px 0;line-height:1.45}
.m{color:#8a97a8;font-size:13px}.ok{color:#3ddc97}.no{color:#ff7a7a}.pl{font-size:14px;margin:2px 0}.pl .s{font-size:15px}
.top{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.top a{color:#e8edf2;border:1px solid #3a4656;border-radius:999px;padding:6px 12px;text-decoration:none;font-size:13px}
.row{display:flex;gap:10px;align-items:center}.row.done{opacity:.45}.i{flex:1;min-width:0}.b{display:flex;flex-direction:column;gap:6px}
.wa{background:#25D366;color:#04130F;text-decoration:none;font-weight:800;padding:9px 12px;border-radius:10px;text-align:center;font-size:14px}
.dn{background:none;border:1px solid #3a4656;color:#e8edf2;border-radius:10px;padding:7px;font:inherit;font-size:13px}`;

export default async function handler(req, res) {
  const key = process.env.REVIEWS_KEY || process.env.ADMIN_KEY;
  if (!key) return res.status(503).send("Set REVIEWS_KEY in Vercel to use this page.");
  const given = String((req.query && req.query.key) || "");
  const a = Buffer.from(crypto.createHash("sha256").update(given).digest("hex"));
  const b = Buffer.from(crypto.createHash("sha256").update(key).digest("hex"));
  if (!crypto.timingSafeEqual(a, b)) return res.status(404).send("Not found");
  const ask = !!(req.query && req.query.ask);

  const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  const now = Math.floor(Date.now() / 1000);
  const since = now - (ask ? 14 : 90) * 24 * 60 * 60;
  const all = [];
  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const r = await instance.payments.all({ from: since, count: 100, skip: page * 100 });
      const batch = r.items || [];
      all.push(...batch);
      if (batch.length < 100) break;
    }
  } catch (err) {
    console.error("Reviews list failed:", err);
    return res.status(500).send("Could not load reviews");
  }

  const ist = (t) => new Date((t + 5.5 * 3600) * 1000).toISOString().slice(0, 16).replace("T", " ");
  const k = encodeURIComponent(given);
  const tabs = `<div class="top"><a href="?key=${k}">Reviews</a><a href="?key=${k}&ask=1">WhatsApp reminders</a></div>`;
  let html;
  if (!ask) {
    const rows = all.filter((p) => p.notes && p.notes.review_rating);
    const n = rows.reduce((t, p) => t + String(p.notes.review_rating).split(",").length, 0);
    const sum = rows.reduce((t, p) => t + String(p.notes.review_rating).split(",").reduce((x, y) => x + (+y || 0), 0), 0);
    html = `<h1>Buyer reviews · ${rows.length}${n ? ` · average ${(sum / n).toFixed(1)} ★` : ""}</h1>${tabs}<p class="m">Verified purchases only, from the thank-you screen or the 3-day review email. "Can show" = the buyer allowed it on the website.</p>
${rows.map((p) => { const nt = p.notes; const rs = String(nt.review_rating).split(","); const names = productsOf(p);
      const per = rs.length > 1 ? rs.map((r, i) => `<div class="pl"><span class="s">${starsOf(r)}</span> ${esc(names[i] || "")}</div>`).join("") : `<div class="s">${starsOf(rs[0])}</div>`;
      return `<div class="r">${per}
<div class="t">${esc(nt.review_text) || "<i>(no text)</i>"}</div>
<div class="m">${esc(nt.review_name) || "No name"} · ${esc(names.join(" + ") || nt.product || "")} · ₹${p.amount / 100} · paid ${ist(p.created_at)} IST · ${nt.review_ok === "yes" ? '<span class="ok">Can show</span>' : '<span class="no">Private</span>'}</div></div>`; }).join("")}`;
  } else {
    // one row per phone: their newest paid order from 3–14 days ago that has no review yet
    const reviewedPhones = new Set(all.filter((p) => p.notes && p.notes.review_rating).map((p) => digits(p.contact).slice(-10)));
    const rows = {};
    all.filter((p) => reviewable(p) && now - p.created_at >= ASK_AFTER).forEach((p) => {
      const ph = digits(p.contact);
      if (ph.length < 10 || reviewedPhones.has(ph.slice(-10))) return;
      if (!rows[ph] || p.created_at > rows[ph].created_at) rows[ph] = p;
    });
    const list = Object.values(rows).sort((x, y) => y.created_at - x.created_at);
    html = `<h1>Review reminders · ${list.length} ${list.length === 1 ? "buyer" : "buyers"}</h1>${tabs}<p class="m">Paid 3 to 14 days ago, no review yet. Tap a button to open WhatsApp with the message ready, check it, then send. Start with buyers whose email bounced. Ticks are kept on this phone.</p>
${list.map((p) => { const ph = digits(p.contact); const names = productsOf(p); const link = reviewLink(p.id);
      const ml = encodeURIComponent(waMessage(names, link, "ml")), en = encodeURIComponent(waMessage(names, link, "en"));
      return `<div class="r row" data-id="${esc(p.id)}"><div class="i"><div><b>+${esc(ph)}</b></div><div class="m">${esc(names.join(" + "))} · paid ${ist(p.created_at)} IST</div>
<div class="m">${p.notes.review_asked ? "✉ Review email sent " + esc(p.notes.review_asked) : "✉ No review email yet"}</div></div>
<div class="b"><a class="wa" href="https://wa.me/${esc(ph)}?text=${ml}" target="_blank" rel="noopener">മലയാളം</a><a class="wa" href="https://wa.me/${esc(ph)}?text=${en}" target="_blank" rel="noopener">English</a><button type="button" class="dn">✓ Done</button></div></div>`; }).join("") || '<p class="m">Nobody to remind right now.</p>'}
<script>(function(){var K="wizReviewDone",d={};try{d=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
function paint(){document.querySelectorAll(".row").forEach(function(r){var x=!!d[r.dataset.id];r.classList.toggle("done",x);r.querySelector(".dn").textContent=x?"Undo":"✓ Done"})}
function mark(r,v){if(v)d[r.dataset.id]=Date.now();else delete d[r.dataset.id];try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}paint()}
document.querySelectorAll(".row").forEach(function(r){r.querySelector(".dn").onclick=function(){mark(r,!d[r.dataset.id])};r.querySelectorAll(".wa").forEach(function(a){a.addEventListener("click",function(){setTimeout(function(){mark(r,true)},500)})})});paint()})();</script>`;
  }
  const page = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Buyer reviews</title><style>${STYLE}</style></head><body>${html}</body></html>`;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).send(page);
}
