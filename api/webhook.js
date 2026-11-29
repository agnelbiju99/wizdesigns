// Razorpay webhook (payment.captured). Logs every payment, and is the backup for emailing the files:
// the thank-you page normally emails them straight away (/api/verify-payment); if the buyer closed the page
// before that, this sends them a few seconds later. Each payment is emailed once (noted on the payment).

import crypto from "crypto";
import Razorpay from "razorpay";
import { deliverByEmail } from "./verify-payment.js";

export const config = {
  api: { bodyParser: false },
  maxDuration: 30,
};

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  const rawBody = await readRawBody(req);
  const razorpaySignature = req.headers["x-razorpay-signature"];

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  if (razorpaySignature !== expectedSignature) {
    console.error("Webhook signature mismatch — rejecting request");
    return res.status(400).json({ error: "Invalid signature" });
  }

  const payload = JSON.parse(rawBody);

  if (payload.event === "payment.captured") {
    const payment = payload.payload.payment.entity;
    console.log(
      `Payment captured: ${payment.id}, order ${payment.order_id}, product ${payment.notes?.product}, amount ₹${payment.amount / 100}`
    );
    // give the thank-you page a head start, then email only if it hasn't
    await new Promise((r) => setTimeout(r, 12000));
    try {
      const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
      const r = await deliverByEmail(instance, payment.id);
      console.log(`Email for ${payment.id}: ${r.sent ? "sent" : r.reason}`);
    } catch (e) {
      console.error("Webhook email failed:", e && (e.error || e.message || e));
    }
  }

  return res.status(200).json({ status: "logged" });
}
