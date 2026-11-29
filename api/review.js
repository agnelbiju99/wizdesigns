import crypto from "crypto";
import Razorpay from "razorpay";

// Saves a buyer's review from the thank-you screen onto their own Razorpay payment (as payment notes),
// so every review comes from a verified purchase. Read them with /api/reviews?key=REVIEWS_KEY
// or in the Razorpay dashboard (Payments → the payment → Notes).
// Razorpay notes: at most 15 keys, 256 characters per value.

const clean = (s, max) => String(s || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { razorpay_payment_id: pid, razorpay_order_id: oid, razorpay_signature: sig, rating, text, name, ok } = req.body || {};
  if (!/^pay_[A-Za-z0-9]{6,30}$/.test(String(pid)) || !oid || !sig) return res.status(400).json({ error: "Missing payment details" });

  // Only the buyer has this signature (it comes back from Razorpay's checkout).
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${oid}|${pid}`).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(String(sig));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ error: "Payment verification failed" });

  const stars = parseInt(rating, 10);
  if (!(stars >= 1 && stars <= 5)) return res.status(400).json({ error: "Pick 1 to 5 stars" });
  const review = clean(text, 250);
  const who = clean(name, 60);

  const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  try {
    const p = await instance.payments.fetch(pid);
    if (p.order_id !== oid || !["captured", "authorized"].includes(p.status)) return res.status(400).json({ error: "Payment not found" });
    const notes = { ...(p.notes || {}) };
    notes.review_rating = String(stars);
    notes.review_text = review;
    notes.review_name = who;
    notes.review_ok = ok ? "yes" : "no";            // the buyer's permission to show it on the website
    notes.review_at = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
    await instance.payments.edit(pid, { notes });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Review save failed:", err && (err.error || err.message || err));
    return res.status(500).json({ error: "Could not save the review" });
  }
}
