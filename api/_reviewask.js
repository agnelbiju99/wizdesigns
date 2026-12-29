// Review requests (not a route: the file name starts with "_").
// 3 days after a paid order, the buyer gets one email asking them to rate each product in the order.
// The email links to /review.html with a signed link, so only that buyer can review that order, and every
// review is a verified purchase. Reviews are saved on the Razorpay payment's notes (see api/review.js) and
// listed at /api/reviews?key=YOUR_KEY. The same page has a WhatsApp list (&ask=1) for one-tap reminders.
//
// Switch: nothing is emailed until REVIEW_EMAILS is set to "on" in Vercel (Settings → Environment Variables).
// Runs inside /api/failed-sweep (every 30 minutes from GitHub Actions). Once per order: noted on the Razorpay
// order as review_asked, so nobody is ever asked twice, even if a run is repeated.
import crypto from "crypto";
import { PRODUCT_NAMES } from "./verify-payment.js";
import { SITE, EXCLUDE_PHONES, EXCLUDE_EMAILS, digits } from "./_failed.js";
import { sendReviewEmail, validEmail, mainResting } from "./_mail.js";

export const ASK_AFTER = 3 * 86400;   // email 3 days after payment, once they've had time to use it
const ASK_UNTIL = 7 * 86400;          // ...but not for orders older than 7 days (so turning it on doesn't email old buyers in bulk)
const PER_RUN = 15;

const secret = () => process.env.RAZORPAY_KEY_SECRET || "";
export const reviewToken = (pid) => crypto.createHmac("sha256", secret()).update("review|" + pid).digest("hex").slice(0, 24);
export const reviewLink = (pid) => `${SITE}/review.html?p=${encodeURIComponent(pid)}&t=${reviewToken(pid)}`;
export function tokenOk(pid, t) {
  if (!/^pay_[A-Za-z0-9]{6,30}$/.test(String(pid)) || !secret()) return false;
  const a = Buffer.from(reviewToken(pid)), b = Buffer.from(String(t || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// The products in an order, one per item: "A + B + C" → ["A", "B", "C"]
export const productsOf = (p) => String(PRODUCT_NAMES[(p.notes && p.notes.product) || ""] || p.description || "")
  .split(" + ").map((s) => s.trim()).filter(Boolean).slice(0, 6);

// One question per product, in English and Malayalam, used in the email and the WhatsApp message.
const TRADING = ["Did the guide make trading clearer for you?", "ട്രേഡിങ് കൂടുതൽ വ്യക്തമായി മനസ്സിലാക്കാൻ ഗൈഡ് സഹായിച്ചോ?"];
export const QUESTIONS = {
  "AI Money Coach Planner": ["Is it helping you see where your money goes each month?", "ഓരോ മാസവും പൈസ എവിടെ പോകുന്നു എന്ന് കാണാൻ ഇത് സഹായിക്കുന്നുണ്ടോ?"],
  "Debt-Free Tracker": ["Is it easier to keep track of your loans and EMIs now?", "ലോണുകളും EMI-കളും ട്രാക്ക് ചെയ്യാൻ ഇപ്പോൾ എളുപ്പമായോ?"],
  "2027 Year Reset": ["Have you set your goals for 2027 with it yet?", "2027-ലെ ലക്ഷ്യങ്ങൾ ഇതിൽ സെറ്റ് ചെയ്തു തുടങ്ങിയോ?"],
  "Wedding Planning Dashboard": ["Is it helping you keep the budget, guests and vendors in one place?", "കല്യാണത്തിന്റെ ബജറ്റും അതിഥികളും വെണ്ടർമാരും ഒരിടത്ത് നോക്കാൻ ഇത് സഹായിക്കുന്നുണ്ടോ?"],
  "House Construction Tracker": ["Is it easier to see what the house is costing so far?", "വീട് പണിക്ക് ഇതുവരെ എത്ര ചെലവായി എന്ന് കാണാൻ എളുപ്പമായോ?"],
  "Attendance & CGPA Tracker": ["Can you see your attendance and CGPA at a glance now?", "അറ്റൻഡൻസും CGPA-യും ഒറ്റനോട്ടത്തിൽ കാണാൻ പറ്റുന്നുണ്ടോ?"],
  "Student Budget Planner": ["Is your money lasting till the end of the month?", "കയ്യിലുള്ള പൈസ മാസാവസാനം വരെ തികയുന്നുണ്ടോ?"],
  "Board Exam Tracker 2027": ["Is it helping you plan your study for the board exams?", "ബോർഡ് പരീക്ഷയ്ക്കുള്ള പഠനം പ്ലാൻ ചെയ്യാൻ ഇത് സഹായിക്കുന്നുണ്ടോ?"],
  "Gulf Family Money": ["Is it easier to see where the money sent home goes?", "നാട്ടിലേക്ക് അയയ്ക്കുന്ന പണം എവിടെ പോകുന്നു എന്ന് കാണാൻ എളുപ്പമായോ?"],
  "75-Day Challenge Tracker": ["Is it easier to keep your daily habits going?", "ദിവസേനയുള്ള ശീലങ്ങൾ മുടങ്ങാതെ കൊണ്ടുപോകാൻ എളുപ്പമായോ?"],
  "Period Diary": ["Is it easier to know when your next period may come?", "അടുത്ത പീരിയഡ് എപ്പോൾ വരുമെന്ന് അറിയാൻ ഇപ്പോൾ എളുപ്പമാണോ?"],
  "Abroad File": ["Is it easier to keep track of your applications and documents now?", "അപേക്ഷകളും രേഖകളും ഓർത്തുവെക്കാൻ ഇപ്പോൾ എളുപ്പമുണ്ടോ?"],
  "Bridal Date Book": ["Is it easier to keep track of your dates, timings and advances now?", "ഡേറ്റുകളും സമയവും അഡ്വാൻസും ഓർത്തുവെക്കാൻ ഇപ്പോൾ എളുപ്പമുണ്ടോ?"],
  "Current Bill Kaaval": ["Is it easier to know your current bill before it comes now?", "കറന്റ് ബിൽ വരുന്നതിന് മുമ്പേ എത്രയാകുമെന്ന് അറിയാൻ ഇപ്പോൾ എളുപ്പമുണ്ടോ?"],
  "Vehicle Book": ["Do you know what your vehicle really costs each month now?", "വണ്ടിക്ക് മാസം ശരിക്കും എത്ര ചെലവാകുന്നുണ്ടെന്ന് ഇപ്പോൾ അറിയാമോ?"],
  "2027 Savings Challenge": ["Is it easier to keep saving every week now?", "എല്ലാ ആഴ്ചയും സേവ് ചെയ്യാൻ ഇപ്പോൾ എളുപ്പമുണ്ടോ?"],
  "Cab Driver Earnings Book": ["Do you know what you really take home after each shift now?", "ഓരോ ഷിഫ്റ്റിനു ശേഷവും ശരിക്കും എത്ര കൈയിൽ കിട്ടുന്നുണ്ടെന്ന് ഇപ്പോൾ അറിയാമോ?"],
  "Free Days": ["Is it easier to keep count of your free days and the money you've kept now?", "ഫ്രീ ദിവസങ്ങളും ലാഭിച്ച പണവും എണ്ണി സൂക്ഷിക്കാൻ ഇപ്പോൾ എളുപ്പമാണോ?"],
  "Office Claim Book": ["Is it easier to keep track of your office claims now?", "ഓഫീസ് ക്ലെയിമുകളുടെ കണക്ക് സൂക്ഷിക്കാൻ ഇപ്പോൾ എളുപ്പമുണ്ടോ?"],
  "Small Stay Book": ["Is it easier to keep track of bookings and avoid double bookings now?", "ബുക്കിംഗുകൾ ശ്രദ്ധിക്കാനും ഡബിൾ ബുക്കിംഗ് ഒഴിവാക്കാനും ഇപ്പോൾ എളുപ്പമുണ്ടോ?"],
  "Subscription Check": ["Is it easier to see what your subscriptions cost now?", "സബ്സ്ക്രിപ്ഷനുകൾക്ക് എത്ര ചെലവാകുന്നു എന്ന് ഇപ്പോൾ കാണാൻ എളുപ്പമുണ്ടോ?"],
  "Trade Diary": ["Is it easier to stick to your daily limit now?", "ദിവസത്തെ ലിമിറ്റ് പാലിക്കാൻ ഇപ്പോൾ എളുപ്പമുണ്ടോ?"],
  "Debt-Free Kit 2027": ["Is it easier to keep track of your loans and gold loans now?", "ലോണുകളും സ്വർണപ്പണയങ്ങളും ട്രാക്ക് ചെയ്യാൻ ഇപ്പോൾ എളുപ്പമായോ?"],
  "Panayam Book": ["Is it easier to keep track of your gold loans now?", "സ്വർണപ്പണയങ്ങൾ ഓർത്തുവെക്കാൻ ഇപ്പോൾ എളുപ്പമാണോ?"],
  "Baby Day Log": ["Is it easier to keep track of feeds, sleep and nappies?", "കുഞ്ഞിന്റെ ഫീഡും ഉറക്കവും നാപ്പിയും ട്രാക്ക് ചെയ്യാൻ എളുപ്പമായോ?"],
  "My Day Planner": ["Is it easier to plan your day now?", "ദിവസം പ്ലാൻ ചെയ്യാൻ ഇപ്പോൾ എളുപ്പമായോ?"],
  "Solo Travel Planner": ["Did it make planning your trip easier?", "യാത്ര പ്ലാൻ ചെയ്യാൻ ഇത് എളുപ്പമാക്കിയോ?"],
  "Job Hunt Tracker": ["Is it easier to keep track of your job applications?", "ജോലി അപേക്ഷകൾ ട്രാക്ക് ചെയ്യാൻ എളുപ്പമായോ?"],
  "Offer Check": ["Did it help you compare your job offer?", "ജോബ് ഓഫർ താരതമ്യം ചെയ്യാൻ ഇത് സഹായിച്ചോ?"],
  "Budget Meal Planner": ["Is it helping you plan meals and spend less on groceries?", "ഭക്ഷണം പ്ലാൻ ചെയ്യാനും പലചരക്കിന് കുറച്ച് ചെലവാക്കാനും ഇത് സഹായിക്കുന്നുണ്ടോ?"],
  "Digital Detox 30-Day Challenge": ["How are the 30 days going so far?", "30 ദിവസത്തെ ചലഞ്ച് ഇതുവരെ എങ്ങനെ പോകുന്നു?"],
  "NEET Study Tracker": ["Is it helping you keep up with your NEET study plan?", "NEET പഠന പ്ലാൻ പിന്തുടരാൻ ഇത് സഹായിക്കുന്നുണ്ടോ?"],
  "PSC Exam Prep Tracker": ["Is it helping you plan your PSC study?", "PSC പഠനം പ്ലാൻ ചെയ്യാൻ ഇത് സഹായിക്കുന്നുണ്ടോ?"],
  "ATS Resume Kit": ["Did it help you get your resume ready?", "റെസ്യൂമെ തയ്യാറാക്കാൻ ഇത് സഹായിച്ചോ?"],
  "Interview Guide": ["Did it help you prepare for your interview?", "ഇന്റർവ്യൂവിന് തയ്യാറെടുക്കാൻ ഇത് സഹായിച്ചോ?"],
  "Medicine & Health Tracker": ["Is it easier to keep track of medicines now?", "മരുന്നുകൾ ട്രാക്ക് ചെയ്യാൻ ഇപ്പോൾ എളുപ്പമായോ?"],
  "Business Order Book": ["Is it easier to keep your orders and payments in order?", "ഓർഡറുകളും പേയ്മെന്റുകളും കൃത്യമായി സൂക്ഷിക്കാൻ എളുപ്പമായോ?"],
  "Family Docs Tracker": ["Can you find your family's documents and renewal dates quickly now?", "കുടുംബത്തിന്റെ രേഖകളും പുതുക്കേണ്ട തീയതികളും പെട്ടെന്ന് കണ്ടെത്താൻ പറ്റുന്നുണ്ടോ?"],
  "AI Study Prompts": ["Are the prompts helping you study?", "പഠിക്കാൻ പ്രോംപ്റ്റുകൾ സഹായിക്കുന്നുണ്ടോ?"],
  "Gym Progress Tracker": ["Can you see your gym progress clearly now?", "ജിമ്മിലെ പുരോഗതി വ്യക്തമായി കാണാൻ പറ്റുന്നുണ്ടോ?"],
  "Financial Affirmation Cards": ["Are you using the cards every day?", "കാർഡുകൾ ദിവസവും ഉപയോഗിക്കുന്നുണ്ടോ?"],
  "What Is A Digital Product?": ["Did it help you plan your first digital product?", "ആദ്യത്തെ ഡിജിറ്റൽ പ്രോഡക്റ്റ് പ്ലാൻ ചെയ്യാൻ ഇത് സഹായിച്ചോ?"],
  "From Zero to Trader": TRADING, "NSE Stock Screener Guide": TRADING, "Chart Setups Bible": TRADING,
  "Price Action Strategies": TRADING, "Complete Bundle (All 4 Products)": TRADING,
};
const DEFAULT_Q = ["How are you finding it so far?", "ഉപയോഗിച്ചിട്ട് എങ്ങനെയുണ്ട്?"];
export const questionFor = (name) => QUESTIONS[name] || DEFAULT_Q;

// WhatsApp wording (for the one-tap list in /api/reviews?ask=1), Malayalam or English.
export function waMessage(products, link, lang) {
  const name = products.length > 1 ? products.slice(0, -1).join(", ") + (lang === "ml" ? " & " : " and ") + products[products.length - 1] : products[0] || "Wiz Designs app";
  const q = questionFor(products[0]);
  if (lang === "ml") {
    return `നമസ്കാരം 👋 Wiz Designs-ൽ നിന്ന് Agnel ആണ്.\n\n${name} ഉപയോഗിച്ചു തുടങ്ങിയോ? ${q[1]}\n\n30 സെക്കൻഡിൽ ഒരു റേറ്റിങ് തരാമോ? മറ്റുള്ളവർക്ക് വാങ്ങണോ എന്ന് തീരുമാനിക്കാൻ അത് വലിയ സഹായമാണ് 🙏\n👉 ${link}\n\nഎന്തെങ്കിലും പ്രശ്നമുണ്ടെങ്കിൽ ഇവിടെ മറുപടി അയച്ചാൽ മതി, ഞാൻ ശരിയാക്കിത്തരാം.`;
  }
  return `Hi 👋 Agnel from Wiz Designs here.\n\nHave you started using the ${name}? ${q[0]}\n\nCould you leave a quick rating? It takes 30 seconds and really helps other buyers 🙏\n👉 ${link}\n\nIf anything isn't working, just reply here and I'll fix it.`;
}

const emailOf = (p) => String((p.notes && (p.notes.emailed_to || p.notes.email)) || (validEmail(p.email) ? p.email : "")).toLowerCase();
const stamp = () => new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
export const ownPayment = (p) => EXCLUDE_EMAILS.includes(emailOf(p)) || EXCLUDE_PHONES.includes(digits(p.contact).slice(-10));
// Paid, not refunded, files delivered, not yet reviewed
export const reviewable = (p) => p.status === "captured" && !Number(p.amount_refunded) && p.notes && p.notes.emailed_at
  && !p.notes.review_rating && productsOf(p).length > 0 && !ownPayment(p);

export async function reviewSweep(instance, now) {
  if (String(process.env.REVIEW_EMAILS || "").toLowerCase() !== "on") return { reviewAsked: 0, reviewOff: true };
  if (mainResting()) return { reviewAsked: 0, reviewPaused: true };
  const items = [];
  for (let page = 0; page < 10; page++) {
    const r = await instance.payments.all({ from: now - ASK_UNTIL, to: now - ASK_AFTER, count: 100, skip: page * 100 });
    const batch = r.items || [];
    items.push(...batch);
    if (batch.length < 100) break;
  }
  const asked = new Set(items.filter((p) => p.notes && p.notes.review_asked).map(emailOf));
  const todo = {};
  items.filter((p) => reviewable(p) && !p.notes.review_asked && validEmail(emailOf(p))).forEach((p) => {
    const e = emailOf(p);
    if (asked.has(e)) return;                                    // one review email per person per week
    if (!todo[e] || p.created_at > todo[e].created_at) todo[e] = p;
  });
  let sent = 0;
  for (const p of Object.values(todo).slice(0, PER_RUN)) {
    try {
      const order = await instance.orders.fetch(p.order_id);
      if (order.notes && order.notes.review_asked) continue;
      const when = stamp();
      // note it on the order first, so nobody is ever asked twice even if sending is retried
      await instance.orders.edit(p.order_id, { notes: { ...(order.notes || {}), review_asked: when } });
      const products = productsOf(p);
      await sendReviewEmail({ to: emailOf(p), products, question: questionFor(products[0]), link: reviewLink(p.id), paymentId: p.id });
      // and on the payment, for the reviews page (Razorpay allows 15 note keys; the order note is enough)
      if (Object.keys(p.notes).length < 15) { try { await instance.payments.edit(p.id, { notes: { ...p.notes, review_asked: when } }); } catch (e) { /* fine */ } }
      sent++;
    } catch (e) {
      console.error("Review ask failed", p.id, e && (e.error || e.message || e));
    }
  }
  console.log(`Review requests: ${Object.keys(todo).length} due, ${sent} sent`);
  let past = {};
  try { past = await pastSweep(instance, asked); } catch (e) { console.error("Past review asks failed", e && (e.error || e.message || e)); }
  return { reviewAsked: sent, reviewWaiting: Math.max(0, Object.keys(todo).length - sent), ...past };
}

// Past buyers: set REVIEW_PAST in Vercel to a date range in India time, e.g. "2026-11-01..2026-12-10", and
// buyers from those days get the same review email, a few per run (about 140 a day), so the Gmail limit is
// never reached and file emails keep going out. Newest orders go first. Each person is asked once, and
// anyone already asked, or who already reviewed, is skipped. Remove REVIEW_PAST once the sweep's reply
// (in the GitHub Actions log) shows "pastLeft":0.
const PAST_PER_RUN = 3;
// Addresses that bounced before (stored as a short hash, so no email address is in the code).
const BOUNCED = new Set(["8f681212752cb3db","b49a40df512ff0db","d0176c67a106ff9c","6e1f04c19f8bd489","c2883ac25335c1a2","ba79494dbe11efb3","6f21a6ef6785fb69","4c137184480e59a8","a039cad9c3a0a3c3","03e91fb6647a21db","481091d728c375dd","61769ce160d88252","fa5273e620f3e5eb","014bb45842485674","19e5dc9c241b6ba7","9b138ed6642d73f0","642606a7087933d6","4367aaf8e8181460","3f09971b91c883ba","0595b1ffc3f7e4e2","451ea89da809822d","a87a1b2633a285e9","4dcc1ae31ce56612","db138c44420145a7","85ac22c4c64e902b","47aa71bad21e33dd","5c8ae359966ac843","2dc2e9a797332b74","12fcc8dff2478ef6","19f7b8557b0a8d37","4ac88a5f24cc0faa"]);
const hash16 = (e) => crypto.createHash("sha256").update(String(e).toLowerCase().replace(/\.+$/, "")).digest("hex").slice(0, 16);
// Like reviewable, but older orders from before the files email existed count too (they got the files on screen).
const pastReviewable = (p) => p.status === "captured" && !Number(p.amount_refunded) && p.notes
  && !p.notes.review_rating && productsOf(p).length > 0 && !ownPayment(p);
export function pastRange(v = process.env.REVIEW_PAST) {
  const m = /^\s*(\d{4}-\d{2}-\d{2})\s*\.\.\s*(\d{4}-\d{2}-\d{2})\s*$/.exec(String(v || ""));
  if (!m) return null;
  const from = Math.floor(Date.parse(m[1] + "T00:00:00+05:30") / 1000), to = Math.floor(Date.parse(m[2] + "T23:59:59+05:30") / 1000);
  return from > 0 && to > from ? { from, to } : null;
}
export async function pastSweep(instance, alreadyAsked = new Set()) {
  const range = pastRange();
  if (!range) return {};
  const asked = new Set(alreadyAsked);
  const todo = [];
  let left = 0, done = true;
  for (let page = 0; page < 25; page++) {
    const r = await instance.payments.all({ from: range.from, to: range.to, count: 100, skip: page * 100 });
    const batch = r.items || [];
    for (const p of batch) {                             // newest first, so a newer order of the same person is seen first
      const e = emailOf(p);
      if (p.notes && (p.notes.review_asked || p.notes.review_rating)) { asked.add(e); continue; }
      if (!pastReviewable(p) || !validEmail(e) || BOUNCED.has(hash16(e)) || asked.has(e)) continue;
      asked.add(e);
      left++;
      if (todo.length < PAST_PER_RUN) todo.push(p);
    }
    if (batch.length < 100) break;
    if (page === 24 || todo.length >= PAST_PER_RUN) { done = false; break; }  // enough for this run
  }
  let sent = 0;
  for (const p of todo) {
    try {
      const order = await instance.orders.fetch(p.order_id);
      if (order.notes && order.notes.review_asked) continue;
      const when = stamp();
      await instance.orders.edit(p.order_id, { notes: { ...(order.notes || {}), review_asked: when } });
      const products = productsOf(p);
      await sendReviewEmail({ to: emailOf(p), products, question: questionFor(products[0]), link: reviewLink(p.id), paymentId: p.id, past: true });
      if (Object.keys(p.notes).length < 15) { try { await instance.payments.edit(p.id, { notes: { ...p.notes, review_asked: when } }); } catch (e) { /* fine */ } }
      sent++;
    } catch (e) {
      console.error("Past review ask failed", p.id, e && (e.error || e.message || e));
    }
  }
  console.log(`Past review requests: ${sent} sent, ${done ? Math.max(0, left - sent) : "more"} left`);
  return { pastAsked: sent, pastLeft: done ? Math.max(0, left - sent) : "more" };
}
