import crypto from "crypto";
import Razorpay from "razorpay";
import { tokenOk, productsOf } from "./_reviewask.js";

// Saves a buyer's review onto their own Razorpay payment (as payment notes), so every review comes from a
// verified purchase. Two ways in:
//   - the thank-you screen, right after paying (checked with Razorpay's payment signature), one rating
//   - the review link in the 3-day review email or WhatsApp message (/review.html?p=pay_…&t=…, checked with
//     a token only this site can make), one rating per product in the order
// GET /api/review?p=pay_…&t=…  → { products: ["A", "B"], rated: true|false } for the review page.
// Read them with /api/reviews?key=REVIEWS_KEY or in the Razorpay dashboard (Payments → the payment → Notes).
// Razorpay notes: at most 15 keys, 256 characters per value. review_rating is "5" or, per product, "5,4,5".

const clean = (s, max) => String(s || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const rz = () => new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") {
    const pid = String((req.query && req.query.p) || ""), t = String((req.query && req.query.t) || "");
    if (!tokenOk(pid, t)) return res.status(404).json({ error: "This review link isn't valid." });
    try {
      const p = await rz().payments.fetch(pid);
      if (p.status !== "captured") return res.status(404).json({ error: "Order not found" });
      return res.status(200).json({ products: productsOf(p), rated: !!(p.notes && p.notes.review_rating) });
    } catch (err) {
      return res.status(500).json({ error: "Could not load the order" });
    }
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body || {};
  const { razorpay_payment_id, razorpay_order_id: oid, razorpay_signature: sig, rating, ratings, text, name, ok } = body;
  const pid = String(razorpay_payment_id || body.p || "");
  let byLink = false;
  if (body.t) {
    if (!tokenOk(pid, body.t)) return res.status(400).json({ error: "This review link isn't valid." });
    byLink = true;
  } else {
    if (!/^pay_[A-Za-z0-9]{6,30}$/.test(pid) || !oid || !sig) return res.status(400).json({ error: "Missing payment details" });
    // Only the buyer has this signature (it comes back from Razorpay's checkout).
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${oid}|${pid}`).digest("hex");
    const a = Buffer.from(expected), b = Buffer.from(String(sig));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ error: "Payment verification failed" });
  }

  const list = (Array.isArray(ratings) ? ratings : [rating]).slice(0, 6).map((x) => parseInt(x, 10));
  if (!list.length || list.some((s) => !(s >= 1 && s <= 5))) return res.status(400).json({ error: "Pick 1 to 5 stars" });
  const review = clean(text, 250);
  const who = clean(name, 60);

  const instance = rz();
  try {
    const p = await instance.payments.fetch(pid);
    if ((!byLink && p.order_id !== oid) || !["captured", "authorized"].includes(p.status)) return res.status(400).json({ error: "Payment not found" });
    if (byLink && list.length !== productsOf(p).length) return res.status(400).json({ error: "Rate each product" });
    const notes = { ...(p.notes || {}) };
    notes.review_rating = list.join(",");
    notes.review_text = review;
    notes.review_name = who;
    notes.review_ok = ok ? "yes" : "no";            // the buyer's permission to show it on the website
    notes.review_at = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
    if (Object.keys(notes).length > 15) delete notes.review_asked;   // Razorpay's limit; the order keeps that note
    if (Object.keys(notes).length > 15) delete notes.source;         // same: the order keeps it
    await instance.payments.edit(pid, { notes });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Review save failed:", err && (err.error || err.message || err));
    return res.status(500).json({ error: "Could not save the review" });
  }
}
