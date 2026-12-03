import crypto from "crypto";
import Razorpay from "razorpay";
import { PRODUCT_NAMES } from "./verify-payment.js";

// Data for your private business dashboard (/wiz-hq-*.html). Needs the ADMIN_KEY set in Vercel,
// sent in the "x-admin-key" header. Returns one compact row per payment, with no names, phone numbers,
// emails or payment IDs:
//   [paid at (unix seconds), product id, amount ₹, Razorpay fee ₹ (incl. GST), GST on the fee ₹, refunded ₹, status]
//   status: "c" paid, "f" failed
// plus the product names for every product id in the rows (an order's name lists its add-ons: "A + B + C").
//   GET /api/failed-payments?biz=1&days=30   (1–120 days). Served through failed-payments.js: the free
//   Vercel plan allows 12 functions, and files starting with "_" are not functions of their own.

const EXCLUDE_PHONES = ["8301070364"];
const EXCLUDE_EMAILS = ["agnelbiju99@gmail.com"];
const own = (p) => EXCLUDE_PHONES.some((n) => String(p.contact || "").replace(/\D/g, "").endsWith(n)) ||
  EXCLUDE_EMAILS.includes(String(p.email || "").toLowerCase());

const CACHE_MS = 5 * 60 * 1000;
const cache = {}; // days -> { at, body }

async function fetchPayments(instance, since, maxPages) {
  const items = [];
  for (let start = 0; start < maxPages; start += 8) {
    const pages = [];
    for (let page = start; page < Math.min(start + 8, maxPages); page++) pages.push(page);
    const batches = await Promise.all(pages.map((page) =>
      instance.payments.all({ from: since, count: 100, skip: page * 100 }).then((r) => r.items || [])));
    let done = false;
    for (const b of batches) { items.push(...b); if (b.length < 100) { done = true; break; } }
    if (done) break;
  }
  return items;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const key = process.env.ADMIN_KEY || process.env.REVIEWS_KEY;
  if (!key) return res.status(503).json({ error: "Set ADMIN_KEY in Vercel to use the dashboard." });
  const given = String(req.headers["x-admin-key"] || "");
  const h = (x) => crypto.createHash("sha256").update(x).digest();
  if (!crypto.timingSafeEqual(h(given), h(key))) return res.status(401).json({ error: "Wrong key" });

  const days = Math.min(120, Math.max(1, parseInt((req.query && req.query.days) || "30", 10) || 30));
  const hit = cache[days];
  if (hit && Date.now() - hit.at < CACHE_MS) return res.status(200).json(hit.body);

  const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  const since = Math.floor(Date.now() / 1000) - days * 86400;
  let items;
  try {
    items = await fetchPayments(instance, since, 100);
  } catch (err) {
    console.error("Dashboard payments failed:", err);
    return res.status(500).json({ error: "Could not load payments from Razorpay. Try again in a minute." });
  }

  const rupees = (paise) => Math.round(Number(paise || 0)) / 100;
  const rows = [];
  const names = {};
  for (const p of items) {
    if (p.created_at < since || own(p)) continue;
    const paid = p.status === "captured" || p.status === "refunded";
    if (!paid && p.status !== "failed") continue;
    const product = String((p.notes && p.notes.product) || "unknown");
    if (!names[product]) names[product] = PRODUCT_NAMES[product] || product;
    rows.push([p.created_at, product, rupees(p.amount), paid ? rupees(p.fee) : 0, paid ? rupees(p.tax) : 0,
      rupees(p.amount_refunded), paid ? "c" : "f"]);
  }
  rows.sort((a, b) => a[0] - b[0]);
  const body = { days, generated: Math.floor(Date.now() / 1000), rows, names };
  cache[days] = { at: Date.now(), body };
  return res.status(200).json(body);
}
