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

export async function sendFilesEmail({ to, productName, files, paymentId, giftTo = null, offer = null }) {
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
${giftTo ? `<tr><td style="font-size:15px;line-height:1.6;color:#7a1626;background:#fdf0f1;border-radius:10px;padding:12px 14px;margin-bottom:10px">🎁 <b>Your gift is on its way.</b> We've emailed it to ${esc(giftTo)} with your message. These links are your copy, in case they need help opening it.</td></tr><tr><td style="height:10px"></td></tr>` : ""}
${buttons}
${offer ? `<tr><td style="padding-top:14px"><div style="font-size:14px;line-height:1.6;color:#5a4410;background:#fbf4e2;border-radius:10px;padding:12px 14px">${esc(offer.text)}: <a href="${esc(abs(offer.url))}" style="color:#8a5a00;font-weight:700">see the offer</a></div></td></tr>` : ""}
<tr><td style="font-size:14px;line-height:1.6;color:#44524b;padding-top:16px"><b>Tip:</b> open the app link in Chrome or Safari, then tap <b>Add to Home screen</b> so it opens like an app.</td></tr>
<tr><td style="font-size:13px;line-height:1.6;color:#7a857f;padding-top:18px;border-top:1px solid #eee;margin-top:18px">Order ID: ${esc(paymentId)}<br/>Need help? <a href="${help}" style="color:#00A88C">Message us on WhatsApp</a> or reply to this email.<br/><a href="${SITE}" style="color:#00A88C">wizdesigns.vercel.app</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `Your ${productName} is ready.${giftTo ? `\n\nYour gift is on its way: we've emailed it to ${giftTo} with your message. These links are your copy.` : ""}\n\nOpen your files:\n${list}${offer ? `\n\n${offer.text}: ${abs(offer.url)}` : ""}\n\nTip: open the app link in Chrome or Safari, then tap Add to Home screen.\n\nOrder ID: ${paymentId}\nNeed help? WhatsApp: ${help}\n${SITE}`;
  await send({
    to,
    subject: `Your ${productName}: download links`,
    text,
    html,
  });
  return { sent: true };
}

// A gift: the recipient gets the app with the buyer's name and message, in a Christmas card.
export async function sendGiftEmail({ to, toName, fromName, message, productName, files, paymentId }) {
  if (!mailReady()) return { sent: false, reason: "not-configured" };
  if (!validEmail(to)) return { sent: false, reason: "bad-email" };
  const from = fromName || "Someone who cares about you";
  const hi = toName ? `Hi ${esc(toName)},` : "Hi,";
  const buttons = files.map((f) =>
    `<tr><td style="padding:6px 0"><a href="${esc(abs(f.url))}" style="display:block;background:#C8102E;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:14px 18px;border-radius:10px;text-align:center">${esc(f.label)}</a></td></tr>`).join("");
  const list = files.map((f) => `${f.label}: ${abs(f.url)}`).join("\n");
  const help = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi! I received " + productName + " as a gift (order " + paymentId + ") and need help opening it.")}`;
  const html = `<!doctype html><html><body style="margin:0;background:#0f2a1d;font-family:Arial,Helvetica,sans-serif;color:#1b2b24">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0f2a1d;padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fffdf7;border-radius:16px;padding:28px 24px;border-top:6px solid #C8102E">
<tr><td style="font-size:30px;text-align:center;padding-bottom:4px">🎄 🎁 ⭐</td></tr>
<tr><td style="font-size:13px;font-weight:700;color:#1f6b45;letter-spacing:1.5px;text-align:center">A CHRISTMAS GIFT FOR YOU</td></tr>
<tr><td style="padding:14px 0 6px;font-size:22px;font-weight:700;text-align:center">${esc(from)} sent you the ${esc(productName)}</td></tr>
<tr><td style="font-size:15px;line-height:1.6;color:#44524b;padding:8px 0 12px">${hi}</td></tr>
${message ? `<tr><td style="font-size:16px;line-height:1.6;color:#3d2a12;background:#fbf3df;border-left:4px solid #E8C46A;border-radius:8px;padding:14px 16px;font-style:italic">“${esc(message)}”<br/><span style="font-style:normal;font-size:13px;color:#7a6a4f">— ${esc(from)}</span></td></tr><tr><td style="height:14px"></td></tr>` : ""}
<tr><td style="font-size:15px;line-height:1.6;color:#44524b;padding-bottom:10px">It's already paid for and it's yours to keep. Tap below to open it:</td></tr>
${buttons}
<tr><td style="font-size:14px;line-height:1.6;color:#44524b;padding-top:16px"><b>Tip:</b> open the app link in Chrome or Safari, then tap <b>Add to Home screen</b> so it opens like an app. Your data stays on your phone.</td></tr>
<tr><td style="font-size:13px;line-height:1.6;color:#7a857f;padding-top:18px">Merry Christmas from Wiz Designs 🎄<br/>Need help? <a href="${help}" style="color:#1f6b45">Message us on WhatsApp</a> or reply to this email.<br/><a href="${SITE}" style="color:#1f6b45">wizdesigns.vercel.app</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `A Christmas gift for you!\n\n${toName ? "Hi " + toName + "," : "Hi,"}\n${from} sent you the ${productName}.${message ? `\n\n"${message}"\n— ${from}` : ""}\n\nIt's already paid for and yours to keep. Open it:\n${list}\n\nTip: open the app link in Chrome or Safari, then tap Add to Home screen.\n\nMerry Christmas from Wiz Designs\nNeed help? WhatsApp: ${help}\n${SITE}`;
  await send({ to, subject: `🎁 ${from} sent you a Christmas gift: ${productName}`, text, html });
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

// One reminder to someone who opened checkout and closed it without paying (sent by /api/failed-sweep).
export async function sendAbandonEmail({ to, productName, url, price }) {
  if (!mailReady()) return { sent: false, reason: "not-configured" };
  if (!validEmail(to)) return { sent: false, reason: "bad-email" };
  const help = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi! I have a question about the " + productName + " before I buy.")}`;
  const priceLine = price ? ` for <b>${esc(price)}</b>` : "";
  const html = `<!doctype html><html><body style="margin:0;background:#f4f2ec;font-family:Arial,Helvetica,sans-serif;color:#1b2b24">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ec;padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;padding:28px 24px">
<tr><td style="font-size:14px;font-weight:700;color:#0B1513;letter-spacing:.5px">WIZ DESIGNS</td></tr>
<tr><td style="padding:14px 0 6px;font-size:21px;font-weight:700">Your ${esc(productName)} is waiting</td></tr>
<tr><td style="font-size:15px;line-height:1.6;color:#44524b;padding-bottom:14px">You opened checkout for the <b>${esc(productName)}</b>${priceLine} but didn't finish, so nothing was charged. Pay once by UPI and it opens on your phone straight away, in English and Malayalam.</td></tr>
<tr><td style="padding:4px 0"><a href="${esc(url)}" style="display:block;background:#00C9A7;color:#04130F;text-decoration:none;font-weight:700;font-size:16px;padding:14px 18px;border-radius:10px;text-align:center">Finish my order</a></td></tr>
<tr><td style="font-size:14px;line-height:1.6;color:#44524b;padding-top:14px">Not sure it's right for you? <a href="${help}" style="color:#00A88C">Ask us on WhatsApp</a> and we'll answer before you pay.</td></tr>
<tr><td style="font-size:13px;line-height:1.6;color:#7a857f;padding-top:18px">This is the only reminder we'll send for this order. Already bought it? Then you can ignore this email.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `Your ${productName} is waiting.\n\nYou opened checkout${price ? " for " + price : ""} but didn't finish, so nothing was charged.\n\nFinish your order: ${url}\n\nQuestions? WhatsApp: ${help}\n\nThis is the only reminder we'll send for this order.`;
  await send({ to, subject: `Your ${productName} is waiting`, text, html });
  return { sent: true };
}

// One review request, 3 days after the order (sent by /api/failed-sweep through api/_reviewask.js).
// English and Malayalam in one email; the button opens /review.html with a signed link for this order.
export async function sendReviewEmail({ to, products, question, link, paymentId, past = false }) {
  if (!mailReady()) return { sent: false, reason: "not-configured" };
  if (!validEmail(to)) return { sent: false, reason: "bad-email" };
  const first = products[0] || "app";
  const all = products.join(" + ");
  const help = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi! I need help with my order " + paymentId)}`;
  const many = products.length > 1;
  const ago = past ? "a few weeks ago" : "a few days ago", agoMl = past ? "കുറച്ച് ആഴ്ചകൾ മുമ്പ്" : "കുറച്ച് ദിവസം മുമ്പ്";
  const html = `<!doctype html><html><body style="margin:0;background:#f4f2ec;font-family:Arial,Helvetica,sans-serif;color:#1b2b24">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ec;padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;padding:28px 24px">
<tr><td style="font-size:14px;font-weight:700;color:#0B1513;letter-spacing:.5px">WIZ DESIGNS</td></tr>
<tr><td style="padding:14px 0 6px;font-size:21px;font-weight:700">How is your ${esc(first)} going?</td></tr>
<tr><td style="font-size:15px;line-height:1.6;color:#44524b;padding-bottom:10px">You got the <b>${esc(all)}</b> ${ago}. ${esc(question[0])} A quick star rating${many ? " for each one" : ""} takes 30 seconds and helps other buyers decide.</td></tr>
<tr><td style="font-size:15px;line-height:1.7;color:#44524b;padding-bottom:14px">${agoMl} <b>${esc(all)}</b> വാങ്ങിയല്ലോ. ${esc(question[1])} 30 സെക്കൻഡിൽ ഒരു റേറ്റിങ് തരാമോ? മറ്റുള്ളവർക്ക് തീരുമാനിക്കാൻ അത് വലിയ സഹായമാണ്.</td></tr>
<tr><td style="padding:4px 0"><a href="${esc(link)}" style="display:block;background:#00C9A7;color:#04130F;text-decoration:none;font-weight:700;font-size:16px;padding:14px 18px;border-radius:10px;text-align:center">★ Rate it · റേറ്റ് ചെയ്യൂ</a></td></tr>
<tr><td style="font-size:14px;line-height:1.6;color:#44524b;padding-top:14px">Something not working? <a href="${help}" style="color:#00A88C">Message us on WhatsApp</a> or reply to this email, and Agnel will sort it out.<br/>എന്തെങ്കിലും പ്രശ്നമുണ്ടെങ്കിൽ WhatsApp ചെയ്യൂ, അല്ലെങ്കിൽ ഈ ഇമെയിലിന് മറുപടി അയക്കൂ.</td></tr>
<tr><td style="font-size:13px;line-height:1.6;color:#7a857f;padding-top:18px">This is the only review email we'll send for this order. Order ID: ${esc(paymentId)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = `How is your ${first} going?\n\nYou got the ${all} ${ago}. ${question[0]} A quick star rating takes 30 seconds and helps other buyers decide.\n\n${question[1]} 30 സെക്കൻഡിൽ ഒരു റേറ്റിങ് തരാമോ?\n\nRate it: ${link}\n\nSomething not working? WhatsApp: ${help} or reply to this email.\n\nThis is the only review email we'll send for this order. Order ID: ${paymentId}`;
  await send({ to, subject: `How is your ${first} going? (30-second rating)`, text, html });
  return { sent: true };
}

// "ab***@gmail.com" for showing on screen
export const maskEmail = (e) => String(e || "").replace(/^(.{2})[^@]*(@.*)$/, (m, a, b) => a + "***" + b);
