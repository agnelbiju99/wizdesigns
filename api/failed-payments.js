import crypto from "crypto";
import Razorpay from "razorpay";
import { PRODUCT_NAMES } from "./verify-payment.js";
import { pageFor, tip, digits, EXCLUDE_PHONES } from "./_failed.js";
import biz from "./_biz.js";
import sync from "./_sync.js";
import productLinks from "./_links.js";

// Your private follow-up list of failed payments, with one-tap WhatsApp messages.
// Open: https://wizdesigns.vercel.app/api/failed-payments?key=YOUR_KEY            (last 48 hours)
//       https://wizdesigns.vercel.app/api/failed-payments?key=YOUR_KEY&hours=24   (any 1–168 hours)
// YOUR_KEY is the ADMIN_KEY environment variable in Vercel (or REVIEWS_KEY if that's the one you set).
// One row per phone number; anyone who paid successfully after failing is left out.
// "Done" ticks are kept on the phone/laptop you tick them on.

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const Tip = (r) => "Tip: " + tip(r).charAt(0).toUpperCase() + tip(r).slice(1);

// Three wordings, picked per person, so WhatsApp doesn't see the same text going to many new chats.
function message(name, amount, reason, url, phone) {
  const v = [
    `Hi 👋 Agnel from Wiz Designs.\n\nYour ${name} payment didn't go through. No worries 🙂 It's still just ₹${amount}.\n\n${Tip(reason)}\n\n👉 ${url}\n\nReply here if you need help 🙏`,
    `Hello! This is Agnel from Wiz Designs 🙂\n\nI noticed your payment for the ${name} (₹${amount}) wasn't completed. No money was taken.\n\n${Tip(reason)}\n\nHere's the link again: ${url}\n\nAny trouble, just reply to this message.`,
    `Hi, Agnel here (Wiz Designs) 👋\n\nLooks like the ₹${amount} payment for ${name} got stuck. Happens sometimes with UPI!\n\n${Tip(reason)}\n\nTry again here 👉 ${url}\n\nHappy to help if you reply here 🙏`,
  ];
  return v[Number(String(phone).slice(-2)) % v.length];
}

export default async function handler(req, res) {
  // Wiz HQ dashboard data (sent with the x-admin-key header): /api/failed-payments?biz=1&days=30
  if (req.query && req.query.biz) return biz(req, res);
  // Private planner sync (x-admin-key header): /api/failed-payments?sync=1
  if (req.query && req.query.sync) return sync(req, res);
  // Product Links app (x-admin-key header): /api/failed-payments?links=1
  if (req.query && req.query.links) return productLinks(req, res);
  const key = process.env.ADMIN_KEY || process.env.REVIEWS_KEY;
  if (!key) return res.status(503).send("Set ADMIN_KEY in Vercel to use this page.");
  const given = String((req.query && req.query.key) || "");
  const h = (x) => crypto.createHash("sha256").update(x).digest();
  if (!crypto.timingSafeEqual(h(given), h(key))) return res.status(404).send("Not found");
  const hours = Math.min(168, Math.max(1, parseInt((req.query && req.query.hours) || "48", 10) || 48));

  const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  const since = Math.floor(Date.now() / 1000) - hours * 3600;
  const items = [];
  try {
    for (let page = 0; page < 20; page++) {
      const r = await instance.payments.all({ from: since, count: 100, skip: page * 100 });
      const batch = r.items || [];
      items.push(...batch);
      if (batch.length < 100) break;
    }
  } catch (err) {
    console.error("Failed-payments list failed:", err);
    return res.status(500).send("Could not load payments from Razorpay. Try again in a minute.");
  }

  // latest successful payment time per phone
  const paid = {};
  items.filter((p) => p.status === "captured").forEach((p) => { const d = digits(p.contact).slice(-10); if (d) paid[d] = Math.max(paid[d] || 0, p.created_at); });
  // failed payments, one row per phone (newest attempt), skipping anyone who paid afterwards
  const rows = {};
  items.filter((p) => p.status === "failed").forEach((p) => {
    const d = digits(p.contact).slice(-10);
    if (!d || EXCLUDE_PHONES.includes(d)) return;
    if (paid[d] && paid[d] >= p.created_at) return;
    const r = rows[d] || (rows[d] = { phone: d, tries: 0, at: 0 });
    r.tries += 1;
    if (p.created_at > r.at) Object.assign(r, { at: p.created_at, amount: p.amount / 100, product: (p.notes && p.notes.product) || "", reason: p.error_description || p.error_reason || "", emailed: !!(p.notes && p.notes.failed_emailed), email: p.email && !/razorpay\.com$/.test(p.email) ? p.email : (p.notes && p.notes.email) || "" });
  });
  const list = Object.values(rows).sort((a, b) => b.at - a.at);

  const ist = (t) => new Date((t + 5.5 * 3600) * 1000).toISOString().slice(5, 16).replace("T", " ");
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Failed payments</title>
<style>body{font-family:system-ui,sans-serif;background:#0b0f14;color:#e8edf2;margin:0 auto;padding:16px;max-width:720px}h1{font-size:20px;margin:0 0 4px}.m{color:#8a97a8;font-size:13px}
.r{background:#151b23;border:1px solid #253041;border-radius:12px;padding:12px;margin:10px 0;display:flex;gap:10px;align-items:center}.r.done{opacity:.45}
.i{flex:1;min-width:0}.p{font-weight:700;font-size:16px}.d{font-size:13px;color:#b9c2cd;margin-top:2px}.e{color:#ff9a7a;font-size:12.5px;margin-top:2px}
.b{display:flex;flex-direction:column;gap:6px}.wa{background:#25D366;color:#04130F;text-decoration:none;font-weight:800;padding:10px 14px;border-radius:10px;text-align:center}
.dn{background:none;border:1px solid #3a4656;color:#e8edf2;border-radius:10px;padding:8px;font:inherit;font-size:13px}
.ok{color:#3ddc97;font-size:12.5px;margin-top:3px}.m2{color:#8a97a8;font-size:12.5px;margin-top:3px}#rate{border-radius:10px;padding:10px 12px;margin:10px 0;font-size:14px;background:#151b23;border:1px solid #253041}#rate.warn{background:#3a1f12;border-color:#ff8a5c;color:#ffd2bf}
.top{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.top a,.top button{color:#e8edf2;border:1px solid #3a4656;border-radius:999px;padding:6px 12px;text-decoration:none;font-size:13px;background:none;font:inherit}</style></head><body>
<h1>Failed payments · ${list.length} people</h1>
<p class="m">Last ${hours} hours, newest first. Anyone who paid successfully afterwards is left out. Your own test number is hidden.</p>
<div id="rate"></div>
<p class="m" id="upd">Updated ${new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(11, 16)} IST · refreshes by itself every 2 minutes</p>
<div class="top"><a href="?key=${encodeURIComponent(given)}&hours=24">24 h</a><a href="?key=${encodeURIComponent(given)}&hours=48">48 h</a><a href="?key=${encodeURIComponent(given)}&hours=168">7 days</a><button type="button" id="showdone">Hide done</button><button type="button" id="appmode">Opens: WhatsApp Business</button></div>
${list.map((r) => {
    const name = PRODUCT_NAMES[r.product] || "your order";
    const msg = message(name, r.amount, r.reason, pageFor(r.product), r.phone);
    const wa = `https://wa.me/91${r.phone}?text=${encodeURIComponent(msg)}`;
    return `<div class="r" data-phone="${r.phone}"><div class="i"><div class="p">+91 ${r.phone.slice(0, 5)} ${r.phone.slice(5)}</div>
<div class="d">${esc(name)} · ₹${r.amount} · ${ist(r.at)} IST${r.tries > 1 ? ` · ${r.tries} tries` : ""}</div>
<div class="e">${esc(r.reason || "Failed")}${r.email ? ` · ${esc(r.email)}` : ""}</div>${r.emailed ? '<div class="ok">✉ Already emailed automatically</div>' : r.email && Date.now() / 1000 - r.at < 24 * 3600 ? '<div class="m2">✉ Will be emailed automatically</div>' : ""}</div>
<div class="b"><a class="wa" href="${wa}" data-phone="91${r.phone}" data-text="${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="dn">✓ Done</button></div></div>`;
  }).join("") || '<p class="m">Nobody to follow up right now.</p>'}
<script>
(function(){var K="wizFailedDone",done={};try{done=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
var hide=false;function paint(){document.querySelectorAll(".r").forEach(function(r){var d=!!done[r.dataset.phone];r.classList.toggle("done",d);r.style.display=hide&&d?"none":"";r.querySelector(".dn").textContent=d?"Undo":"✓ Done"})}
document.querySelectorAll(".r").forEach(function(r){r.querySelector(".dn").onclick=function(){var p=r.dataset.phone;if(done[p])delete done[p];else done[p]=Date.now();try{localStorage.setItem(K,JSON.stringify(done))}catch(e){}paint()};
r.querySelector(".wa").addEventListener("click",function(e){var n=sentLastHour();if(n>=8&&!confirm("You've started "+n+" new WhatsApp chats in the last hour. WhatsApp may restrict your account if you send more now. Send anyway?")){e.preventDefault();return}
var t=[];try{t=JSON.parse(localStorage.getItem("wizWaSent")||"[]")}catch(x){}t.push(Date.now());try{localStorage.setItem("wizWaSent",JSON.stringify(t.slice(-50)))}catch(x){}
done[r.dataset.phone]=Date.now();try{localStorage.setItem(K,JSON.stringify(done))}catch(x){}setTimeout(function(){paint();rate()},500)})});
function sentLastHour(){var t=[];try{t=JSON.parse(localStorage.getItem("wizWaSent")||"[]")}catch(x){}return t.filter(function(x){return Date.now()-x<3600000}).length}
function rate(){var n=sentLastHour(),el=document.getElementById("rate");el.className=n>=8?"warn":"";el.textContent=n>=8?"⚠ "+n+" new chats in the last hour. Take a break: WhatsApp restricts accounts that start many chats quickly. Try again in an hour.":"New chats in the last hour: "+n+" of about 8 safe. Spread the rest across the day."}rate();
try{hide=localStorage.getItem("wizFailedHide")==="1"}catch(e){}
// which app the WhatsApp buttons open: WhatsApp Business (default) or normal WhatsApp
var mode="biz";try{mode=localStorage.getItem("wizWaApp")||"biz"}catch(e){}
var ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua),android=/Android/.test(ua);
function links(){document.querySelectorAll("a.wa").forEach(function(a){var ph=a.dataset.phone,tx=a.dataset.text,web="https://wa.me/"+ph+"?text="+tx;
 if(mode==="biz"&&ios){a.href="whatsapp-business://send?phone="+ph+"&text="+tx;a.removeAttribute("target")}
 else if(mode==="biz"&&android){a.href="intent://send/?phone="+ph+"&text="+tx+"#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url="+encodeURIComponent(web)+";end";a.removeAttribute("target")}
 else{a.href=web;a.target="_blank"}});
 document.getElementById("appmode").textContent="Opens: "+(mode==="biz"?"WhatsApp Business":"normal WhatsApp")+" (tap to switch)"}
document.getElementById("appmode").onclick=function(){mode=mode==="biz"?"normal":"biz";try{localStorage.setItem("wizWaApp",mode)}catch(e){}links()};links();
var sd=document.getElementById("showdone");sd.textContent=hide?"Show done":"Hide done";
sd.onclick=function(){hide=!hide;try{localStorage.setItem("wizFailedHide",hide?"1":"0")}catch(e){}this.textContent=hide?"Show done":"Hide done";paint()};paint();
// self-refresh: every 2 minutes, but never while you're in the middle of something (waits for 45 s without a tap or scroll)
var loaded=Date.now(),touched=0;["touchstart","scroll","click","keydown"].forEach(function(ev){window.addEventListener(ev,function(){touched=Date.now()},{passive:true})});
setInterval(function(){if(document.hidden)return;if(Date.now()-loaded<120000||Date.now()-touched<45000)return;sessionStorage.setItem("wizFailedY",String(scrollY));location.reload()},15000);
document.addEventListener("visibilitychange",function(){if(!document.hidden&&Date.now()-loaded>120000){sessionStorage.setItem("wizFailedY",String(scrollY));location.reload()}});
var y=+sessionStorage.getItem("wizFailedY")||0;if(y)window.scrollTo(0,y);sessionStorage.removeItem("wizFailedY")})();
</script></body></html>`;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).send(html);
}
