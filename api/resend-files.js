import crypto from "crypto";
import Razorpay from "razorpay";
import { deliverByEmail } from "./verify-payment.js";
import { validEmail, maskEmail, mailReady } from "./_mail.js";

// "Email me again" on the thank-you screen: sends the files again (optionally to a different address).
// Only the buyer can call it: it needs the payment signature Razorpay gives the checkout.
// At most once a minute per payment.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!mailReady()) return res.status(503).json({ error: "Email isn't set up yet." });
  const { razorpay_payment_id: pid, razorpay_order_id: oid, razorpay_signature: sig, email } = req.body || {};
  if (!/^pay_[A-Za-z0-9]{6,30}$/.test(String(pid)) || !oid || !sig) return res.status(400).json({ error: "Missing payment details" });
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${oid}|${pid}`).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(String(sig));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ error: "Payment verification failed" });
  const to = email ? String(email).trim().toLowerCase() : null;
  if (to && !validEmail(to)) return res.status(400).json({ error: "That email doesn't look right." });

  const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  try {
    const p = await instance.payments.fetch(pid);
    if (p.order_id !== oid) return res.status(400).json({ error: "Payment verification failed" });
    const last = p.notes && p.notes.emailed_at ? Date.parse(p.notes.emailed_at.replace(" UTC", "Z").replace(" ", "T")) : 0;
    if (last && Date.now() - last < 60 * 1000) return res.status(429).json({ error: "Just sent. Please check your inbox and spam folder, or try again in a minute." });
    const r = await deliverByEmail(instance, pid, { force: true, to });
    if (!r.sent) return res.status(400).json({ error: r.reason === "no-email" ? "Add your email address." : "Couldn't send it. Please try again." });
    return res.status(200).json({ ok: true, to: maskEmail(r.to) });
  } catch (err) {
    console.error("Resend failed:", err && (err.error || err.message || err));
    return res.status(500).json({ error: "Couldn't send it. Please try again in a minute." });
  }
}
