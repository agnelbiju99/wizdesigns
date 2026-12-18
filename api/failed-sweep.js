import Razorpay from "razorpay";
import { PRODUCT_NAMES, PRODUCT_FILES, deliverByEmail } from "./verify-payment.js";
import { sendRetryEmail, sendAbandonEmail, validEmail, mailReady, mainResting } from "./_mail.js";
import { pageFor, tip, digits, EXCLUDE_PHONES, EXCLUDE_EMAILS } from "./_failed.js";
import { reviewSweep } from "./_reviewask.js";

// Emails buyers whose payment failed: "it didn't go through, here's the link to try again".
// Also sends one reminder to people who opened checkout but never tried to pay (see "Abandoned checkouts").
// Runs every 30 minutes (GitHub Actions calls this URL; see .github/workflows/failed-sweep.yml).
// Only buyers who typed their email before paying; only 20 minutes to 24 hours after the failure; never if
// they paid afterwards; once per order (noted on the Razorpay order) and once per email per run.
// Safe to call any time: it only does what hasn't been done yet, and Vercel reuses the result for 5 minutes.
const MIN_AGE = 20 * 60, MAX_PER_RUN = 25;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=300");
  if (!mailReady()) return res.status(200).json({ ok: true, sent: 0, note: "Gmail not set up" });
  const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  const now = Math.floor(Date.now() / 1000);
  // normally the last 24 hours; ?hours=48 reaches back up to 48 hours (used once to catch up)
  const MAX_AGE = Math.min(48, Math.max(1, parseInt((req.query && req.query.hours) || "24", 10) || 24)) * 3600;
  const items = [];
  try {
    for (let page = 0; page < 10; page++) {
      const r = await instance.payments.all({ from: now - MAX_AGE - 3600, count: 100, skip: page * 100 });
      const batch = r.items || [];
      items.push(...batch);
      if (batch.length < 100) break;
    }
  } catch (err) {
    console.error("Sweep: could not list payments", err);
    return res.status(500).json({ ok: false });
  }
  const emailOf = (p) => String((p.notes && p.notes.email) || (validEmail(p.email) ? p.email : "")).toLowerCase();
  // who paid, and when (by phone and by email)
  const paidAt = {};
  items.filter((p) => p.status === "captured").forEach((p) => {
    [digits(p.contact).slice(-10), emailOf(p)].filter(Boolean).forEach((k) => { paidAt[k] = Math.max(paidAt[k] || 0, p.created_at); });
  });
  const already = new Set(items.filter((p) => p.notes && p.notes.failed_emailed).map(emailOf));
  const todo = {};
  items.filter((p) => p.status === "failed").forEach((p) => {
    const email = emailOf(p), phone = digits(p.contact).slice(-10), age = now - p.created_at;
    if (!validEmail(email) || EXCLUDE_EMAILS.includes(email) || EXCLUDE_PHONES.includes(phone)) return;
    if (age < MIN_AGE || age > MAX_AGE) return;
    if ((paidAt[email] || 0) >= p.created_at || (phone && (paidAt[phone] || 0) >= p.created_at)) return;
    if (already.has(email) || (p.notes && p.notes.failed_emailed)) return;
    if (!todo[email] || p.created_at > todo[email].created_at) todo[email] = p;   // newest failure per person
  });
  let sent = 0;
  const done = [];
  // While the main Gmail rests (1–2 Dec), skip these so the second account's allowance goes to buyers' files.
  for (const [email, p] of Object.entries(todo).slice(0, mainResting() ? 0 : MAX_PER_RUN)) {
    try {
      const order = await instance.orders.fetch(p.order_id);
      if (order.status === "paid" || (order.notes && order.notes.failed_emailed)) continue;
      const stamp = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
      // note it on the order first, so nobody is ever emailed twice even if sending is retried
      await instance.orders.edit(p.order_id, { notes: { ...(order.notes || {}), failed_emailed: stamp } });
      const product = (p.notes && p.notes.product) || order.notes.product || "";
      await sendRetryEmail({ to: email, productName: PRODUCT_NAMES[product] || "your order", url: pageFor(product), tip: tip(p.error_description || p.error_reason) });
      try { await instance.payments.edit(p.id, { notes: { ...(p.notes || {}), failed_emailed: stamp } }); } catch (e) { /* the order note is enough */ }
      sent++; done.push(p.id);
    } catch (e) {
      console.error("Sweep: could not email", p.id, e && (e.error || e.message || e));
    }
  }
  console.log(`Failed-payment sweep: ${Object.keys(todo).length} to email, ${sent} sent`, done.join(" "));

  // Abandoned checkouts: the order was made (they typed their email and tapped Buy) but no payment was ever
  // tried. One reminder, 1 to 24 hours later, never if they bought anything since or already got a
  // failed-payment email, once per email address (noted on the Razorpay order as abandon_emailed).
  const ABANDON_MIN = 60 * 60, ABANDON_MAX = 24 * 3600, ABANDON_PER_RUN = 20;
  const orders = [];
  try {
    for (let page = 0; page < 10; page++) {
      const r = await instance.orders.all({ from: now - ABANDON_MAX - 3600, count: 100, skip: page * 100 });
      const batch = r.items || [];
      orders.push(...batch);
      if (batch.length < 100) break;
    }
  } catch (err) { console.error("Sweep: could not list orders", err && (err.error || err.message || err)); }
  const oEmail = (o) => String((o.notes && o.notes.email) || "").trim().toLowerCase();
  orders.filter((o) => o.status === "paid").forEach((o) => { const e = oEmail(o); if (e) paidAt[e] = Math.max(paidAt[e] || 0, o.created_at); });
  const reminded = new Set(orders.filter((o) => o.notes && (o.notes.abandon_emailed || o.notes.failed_emailed)).map(oEmail));
  Object.keys(todo).forEach((e) => reminded.add(e));
  const abandon = {};
  orders.filter((o) => o.status === "created" && !o.attempts).forEach((o) => {
    const email = oEmail(o), age = now - o.created_at;
    if (!validEmail(email) || EXCLUDE_EMAILS.includes(email) || reminded.has(email)) return;
    if (age < ABANDON_MIN || age > ABANDON_MAX) return;
    if ((paidAt[email] || 0) >= o.created_at) return;
    if (!abandon[email] || o.created_at > abandon[email].created_at) abandon[email] = o;   // newest checkout per person
  });
  let nudged = 0;
  for (const [email, o] of Object.entries(abandon).slice(0, mainResting() ? 0 : ABANDON_PER_RUN)) {
    try {
      const order = await instance.orders.fetch(o.id);
      if (order.status !== "created" || order.attempts || (order.notes && order.notes.abandon_emailed)) continue;
      const stamp = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
      await instance.orders.edit(o.id, { notes: { ...(order.notes || {}), abandon_emailed: stamp } });
      const product = (order.notes && order.notes.product) || "";
      await sendAbandonEmail({ to: email, productName: PRODUCT_NAMES[product] || "order", url: pageFor(product), price: "₹" + Math.round(order.amount / 100) });
      nudged++;
    } catch (e) {
      console.error("Sweep: could not send reminder", o.id, e && (e.error || e.message || e));
    }
  }
  console.log(`Abandoned checkouts: ${Object.keys(abandon).length} to remind, ${nudged} sent`);

  // Backup for the files email: paid at least 3 minutes ago, has an email, and the thank-you page didn't
  // manage to email them (closed too early, or Gmail was slow). Once per payment (noted on the payment).
  const unsent = items.filter((p) => p.status === "captured" && now - p.created_at >= 180 && now - p.created_at <= 24 * 3600
    && !(p.notes && p.notes.emailed_at) && p.notes && PRODUCT_FILES[p.notes.product] && validEmail(emailOf(p))
    && !EXCLUDE_EMAILS.includes(emailOf(p)) && !EXCLUDE_PHONES.includes(digits(p.contact).slice(-10)));
  let files = 0;
  for (const p of unsent.slice(0, 15)) {
    try { const r = await deliverByEmail(instance, p.id); if (r.sent) files++; }
    catch (e) { console.error("Sweep: files email failed", p.id, e && (e.error || e.message || e)); }
  }
  console.log(`Files backup: ${unsent.length} waiting, ${files} sent`);

  // One-off (1 Dec 2026): the main Gmail passed its daily limit at 4:11 PM IST, so emails it "sent" between
  // about 4:00 PM and 6:15 PM IST were never delivered. Send those again once from the second account,
  // a batch per run so the new account isn't flagged. Each payment is marked resent_at so it's never repeated.
  const WIN_FROM = Date.parse("2026-12-01T10:30:00Z"), WIN_TO = Date.parse("2026-12-01T12:45:00Z");
  const sentAt = (p) => { const v = p.notes && p.notes.emailed_at; return v ? Date.parse(v.replace(" UTC", ":00Z").replace(" ", "T")) : 0; };
  const redo = items.filter((p) => p.status === "captured" && p.notes && !p.notes.resent_at && PRODUCT_FILES[p.notes.product]
    && sentAt(p) >= WIN_FROM && sentAt(p) <= WIN_TO && validEmail(emailOf(p))
    && !EXCLUDE_EMAILS.includes(emailOf(p)) && !EXCLUDE_PHONES.includes(digits(p.contact).slice(-10)));
  let resent = 0;
  if (mainResting()) {
    for (const p of redo.slice(0, 20)) {
      try { const r = await deliverByEmail(instance, p.id, { force: true, mark: { resent_at: new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC" } }); if (r.sent) resent++; }
      catch (e) { console.error("Sweep: re-send failed", p.id, e && (e.error || e.message || e)); }
    }
  }
  console.log(`Re-send: ${redo.length} waiting, ${resent} sent`);

  // Review requests, 3 days after each order (only while REVIEW_EMAILS is "on" in Vercel; see api/_reviewask.js)
  let reviews = { reviewAsked: 0 };
  try { reviews = await reviewSweep(instance, now); }
  catch (e) { console.error("Sweep: review requests failed", e && (e.error || e.message || e)); }
  return res.status(200).json({ ...reviews, ok: true, sent, abandoned: nudged, abandonedWaiting: Math.max(0, Object.keys(abandon).length - nudged), files, filesWaiting: Math.max(0, unsent.length - files), resent, resendWaiting: Math.max(0, redo.length - resent), retryPaused: mainResting() });
}
