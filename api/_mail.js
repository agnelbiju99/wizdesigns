// Emails a buyer their download links from your Gmail (not a route: the file name starts with "_").
// Needs two Vercel environment variables:
//   GMAIL_USER          your Gmail address, e.g. wizdesigns@gmail.com
//   GMAIL_APP_PASSWORD  a Gmail "app password" (16 letters), from myaccount.google.com/apppasswords
// While they're missing, nothing is sent and the site works as before.
import nodemailer from "nodemailer";

const SITE = "https://wizdesigns.vercel.app";
const WHATSAPP = "918301070364";

// Optional second Gmail (GMAIL_USER_2 / GMAIL_APP_PASSWORD_2): emails are split between the two accounts so
// neither passes Gmail's ~500 a day limit. Replies always go to the main address (GMAIL_USER).
// The main account hit its daily limit at 4:11 PM IST on 1 Dec 2026, so it rests until 4:30 PM IST on 2 Dec.
const MAIN_REST_UNTIL = Date.parse("2026-12-02T11:00:00Z");
function accounts() {
  const list = [];
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) list.push({ user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD, main: true });
  if (process.env.GMAIL_USER_2 && process.env.GMAIL_APP_PASSWORD_2) list.push({ user: process.env.GMAIL_USER_2, pass: process.env.GMAIL_APP_PASSWORD_2 });
  return list;
}
export const mailReady = () => accounts().length > 0;
// true while the main Gmail rests and a second one carries all the email
export const mainResting = () => accounts().length > 1 && Date.now() < MAIN_REST_UNTIL;

export function validEmail(e) {
  return typeof e === "string" && e.length <= 120 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i.test(e) && !/@razorpay\.com$/i.test(e);
}

const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const abs = (u) => (u.startsWith("/") ? SITE + u : u);

const transports = {};
// Picks an account for each email: half and half when there are two (only the second while the main one rests).
function pickAccount() {
  let list = accounts();
  if (list.length > 1 && Date.now() < MAIN_REST_UNTIL) list = list.filter((a) => !a.main);
  return list[Math.floor(Math.random() * list.length)];
}
function mailer(acc) {
  if (!transports[acc.user]) {
    transports[acc.user] = nodemailer.createTransport({ service: "gmail", auth: { user: acc.user, pass: String(acc.pass).replace(/\s+/g, "") } });
  }
  return transports[acc.user];
}
// For /api/mail-status: which accounts are set up and whether each can log in to Gmail (sends nothing).
export async function checkAccounts() {
  const out = [];
  for (const acc of accounts()) {
    let login = "ok";
    try { await mailer(acc).verify(); } catch (e) { login = String((e && (e.response || e.message)) || e).slice(0, 160); }
    out.push({ account: acc.main ? "main" : "second", address: maskEmail(acc.user), login, resting: !!acc.main && accounts().length > 1 && Date.now() < MAIN_REST_UNTIL });
  }
  return out;
}

const replyAddr = () => process.env.GMAIL_USER || process.env.GMAIL_USER_2;
async function send(msg) {
  const acc = pickAccount();
  await mailer(acc).sendMail({ ...msg, from: `"Wiz Designs" <${acc.user}>`, replyTo: replyAddr() });
}

export async function sendFilesEmail({ to, productName, files, paymentId }) {
  if (!mailReady()) return { sent: false, reason: "not-configured" };
  if (!validEmail(to)) return { sent: false, reason: "bad-email" };
  const buttons = files.map((f) =>
    `<tr><td style="padding:6px 0"><a href="${esc(abs(f.url))}" style="display:block;background:#00C9A7;color:#04130F;text-decoration:none;font-weight:700;font-size:16px;padding:14px 18px;border-radius:10px;text-align:center">${esc(f.label)}</a></td></tr>`).join("");
  const list = files.map((f) => `${f.label}: ${abs(f.url)}`).join("\n");
  const help = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi! I need help with my order " + paymentId)}`;
  const html = `<!doctype html><html><body style="margin:0;background:#f4f2ec;font-family:Arial,Helvetica,sans-serif;color:#1b2b24">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ec;padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;padding:28px 24px">
<tr><td style="font-size:14px;font-weight:700;color:#0B1513;letter-spacing:.5px">WIZ DESIGNS</td></tr>
<tr><td style="padding:14px 0 6px;font-size:22px;font-weight:700">Your ${esc(productName)} is ready</td></tr>
<tr><td style="font-size:15px;line-height:1.6;color:#44524b;padding-bottom:12px">Thank you for your order. Tap a button below to open your files. Keep this email: the links work any time, on any phone.</td></tr>
${buttons}
<tr><td style="font-size:14px;line-height:1.6;color:#44524b;padding-top:16px"><b>Tip:</b> open the app link in Chrome or Safari, then tap <b>Add to Home screen</b> so it opens like an app.</td></tr>
<tr><td style="font-size:13px;line-height:1.6;color:#7a857f;padding-top:18px;border-top:1px solid #eee;margin-top:18px">Order ID: ${esc(paymentId)}<br/>Need help? <a href="${help}" style="color:#00A88C">Message us on WhatsApp</a> or reply to this email.<br/><a href="${SITE}" style="color:#00A88C">wizdesigns.vercel.app</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `Your ${productName} is ready.\n\nOpen your files:\n${list}\n\nTip: open the app link in Chrome or Safari, then tap Add to Home screen.\n\nOrder ID: ${paymentId}\nNeed help? WhatsApp: ${help}\n${SITE}`;
  await send({
    to,
    subject: `Your ${productName}: download links`,
    text,
    html,
  });
  return { sent: true };
}

// Payment didn't go through: a short, friendly email with the link to try again.
export async function sendRetryEmail({ to, productName, url, tip }) {
  if (!mailReady()) return { sent: false, reason: "not-configured" };
  if (!validEmail(to)) return { sent: false, reason: "bad-email" };
  const help = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi! My payment for " + productName + " didn't go through. Can you help?")}`;
  const html = `<!doctype html><html><body style="margin:0;background:#f4f2ec;font-family:Arial,Helvetica,sans-serif;color:#1b2b24">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ec;padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;padding:28px 24px">
<tr><td style="font-size:14px;font-weight:700;color:#0B1513;letter-spacing:.5px">WIZ DESIGNS</td></tr>
<tr><td style="padding:14px 0 6px;font-size:21px;font-weight:700">Your payment didn't go through</td></tr>
<tr><td style="font-size:15px;line-height:1.6;color:#44524b;padding-bottom:14px">You tried to buy the <b>${esc(productName)}</b>, but the payment wasn't completed, so no money was taken. It only takes a minute to try again.</td></tr>
<tr><td style="padding:4px 0"><a href="${esc(url)}" style="display:block;background:#00C9A7;color:#04130F;text-decoration:none;font-weight:700;font-size:16px;padding:14px 18px;border-radius:10px;text-align:center">Try again</a></td></tr>
<tr><td style="font-size:14px;line-height:1.6;color:#44524b;padding-top:14px"><b>Tip:</b> ${esc(tip)}</td></tr>
<tr><td style="font-size:13px;line-height:1.6;color:#7a857f;padding-top:18px">Already bought it? Then you can ignore this email.<br/>Need help? <a href="${help}" style="color:#00A88C">Message us on WhatsApp</a> or reply to this email.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `Your payment for ${productName} didn't go through, so no money was taken.\n\nTry again: ${url}\n\nTip: ${tip}\n\nAlready bought it? Ignore this email.\nNeed help? WhatsApp: ${help}`;
  await send({ to, subject: `Your ${productName} payment didn't go through`, text, html });
  return { sent: true };
}

// "ab***@gmail.com" for showing on screen
export const maskEmail = (e) => String(e || "").replace(/^(.{2})[^@]*(@.*)$/, (m, a, b) => a + "***" + b);
