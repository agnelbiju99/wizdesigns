import Razorpay from "razorpay";

// Recent real purchases, for the "someone just bought" pop-up.
// Returns only payment times and 24-hour / 48-hour / 7-day counts — never names, phone numbers, emails or payment IDs.
//   /api/recent-orders                 → Complete Bundle orders
//   /api/recent-orders?product=planner → AI Money Coach Planner orders
//   /api/recent-orders?product=wedding → Wedding Planning Dashboard orders
//   /api/recent-orders?product=debt    → orders that include the Debt-Free Tracker (on its own, with add-ons, or as an add-on)
//   /api/recent-orders?product=board   → Board Exam Tracker orders (with or without add-ons)
//   /api/recent-orders?product=<product id> → orders for that product, with or without add-ons (e.g. college-survival)

const PRODUCTS = {
  // All prices the bundle has been sold at, so recent sales keep showing after each price change:
  // ₹749 / ₹998, ₹979 / ₹1,228, ₹1,279 / ₹1,528, ₹1,328 (bundle + ₹49 planner add-on), ₹974 (planner-buyer offer).
  bundle: [74900, 99800, 97900, 122800, 127900, 152800, 132800, 97400, 82800, 135800],
  // Planner on its own and with the affirmation cards: ₹699 / ₹798, ₹88 / ₹187, ₹278 / ₹377 (from 20 Nov).
  // With one ₹48 add-on (Debt-Free Tracker or 2027 Year Reset): ₹136 / ₹326; with both: ₹184 / ₹374.
  // 2–3 Dec: ₹118, with one add-on ₹166, with both ₹214 (then back to ₹88).
  planner: [69900, 79800, 8800, 18700, 27800, 37700, 13600, 32600, 18400, 37400, 11800, 16600, 21400, 26200, 47400, 56100, 64800],   // last 3: from 1 Feb 2027
  // Wedding Planning Dashboard on its own (₹174, now ₹134) and with the ₹49 planner add-on (₹223, then ₹183).
  // From 27 Nov: + ₹58 planner ₹192, + ₹48 Debt-Free Tracker ₹182, + both ₹240.
  wedding: [17400, 22300, 13400, 18300, 19200, 18200, 24000],
};
// Products counted by the product name saved on each order (exact, whatever the price or add-ons).
const PRODUCT_NOTES = {
  // Every order that includes the Debt-Free Tracker: bought on its page (debt-tracker, debt-tracker-money, …)
  // or as an add-on on another page (money-planner-debt, money-planner-debt-yr, year-reset-debt, year-reset-money-debt).
  debt: /(^|-)debt(-|$)/,
  // Every order that includes the Attendance & CGPA Tracker: on its own page (college-survival, …, College Pack)
  // or as an add-on on another page (student-budget-att, study-prompts-att, …).
  attendance: /^college-survival(-|$)|(^|-)att(-|$)/,
  // Every Board Exam Tracker order (on its own or with the Digital Detox / Year Reset add-ons).
  board: /^board-exam(-|$)/,
  // Every order that includes the 2027 Year Reset: on its own page (year-reset, …) or as the "yr" add-on
  // anywhere else (money-planner-yr, money-planner-debt-yr, debt-tracker-money-yr, gym-tracker-meal-yr, board-exam-yr, …).
  yr: /^year-reset(-|$)|(^|-)yr(-|$)/,
  // Every order that includes the AI Money Coach Planner: on its own page, as an add-on on any other page
  // (…-money, …-money-yr) or with the bundle (combo-all-4-planner).
  "planner-all": /(^|-)money(-|$)|^combo-all-4-planner$/,
  // Every paid order on the site (for the homepage "real orders" line).
  all: /^/,
};
const MAX_AGE_DAYS = 30;
const MAX_RESULTS = 10;
const MAX_PAGES = 10; // up to 1,000 payments per request

// Your own test payments are left out so they never show as customer orders.
const EXCLUDE_PHONES = ["8301070364"];
const EXCLUDE_EMAILS = ["agnelbiju99@gmail.com"];

function isOwnPayment(p) {
  const phone = String(p.contact || "").replace(/\D/g, "");
  const email = String(p.email || "").toLowerCase();
  return EXCLUDE_PHONES.some((n) => phone.endsWith(n)) || EXCLUDE_EMAILS.includes(email);
}

// Razorpay payments, fetched once and shared by every request this server handles for 10 minutes
// (each product page asks for its own counts; without this, every visitor started up to 60 Razorpay calls).
const SHARED_MS = 10 * 60 * 1000;
let shared = null;   // { at, since, items, pending }
async function paymentsSince(instance, since, maxPages) {
  const fresh = shared && Date.now() - shared.at < SHARED_MS && shared.since <= since;
  if (fresh) return shared.pending ? shared.pending : shared.items;
  const pending = (async () => {
    // Pages are fetched 6 at a time (one by one took longer than Vercel's 60 seconds at 400+ orders a day).
    const items = [];
    for (let start = 0; start < maxPages; start += 6) {
      const pages = [];
      for (let page = start; page < Math.min(start + 6, maxPages); page++) pages.push(page);
      const batches = await Promise.all(pages.map((page) => instance.payments.all({ from: since, count: 100, skip: page * 100 }).then((r) => r.items || [])));
      let done = false;
      for (const b of batches) { items.push(...b); if (b.length < 100) { done = true; break; } }
      if (done) break;
    }
    return items;
  })();
  shared = { at: Date.now(), since, items: null, pending };
  try {
    const items = await pending;
    shared = { at: Date.now(), since, items, pending: null };
    return items;
  } catch (e) { shared = null; throw e; }
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const key = (req.query && req.query.product) || "bundle";
  // Any product, by the start of its product id: ?product=college-survival counts college-survival,
  // college-survival-detox, college-survival-job-money, … (every order that started on that page).
  const custom = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(key) && !PRODUCTS[key] && !PRODUCT_NOTES[key]
    ? new RegExp("^" + key + "(-|$)") : null;
  const notesMatch = PRODUCT_NOTES[key] || custom;
  const amounts = PRODUCTS[key] || PRODUCTS.bundle;
  const productOf = (p) => String((p.notes && p.notes.product) || "");

  const instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  try {
    const now = Math.floor(Date.now() / 1000);
    // ?days=60 looks further back (up to 365 days) for sales counts; the pop-ups use the default 30.
    const days = Math.min(365, Math.max(1, parseInt((req.query && req.query.days) || MAX_AGE_DAYS, 10) || MAX_AGE_DAYS));
    const since = now - days * 24 * 60 * 60;
    const maxPages = days > MAX_AGE_DAYS ? 60 : MAX_PAGES;

    // Razorpay returns at most 100 payments per call, newest first, so page through them (shared, see above).
    const all = await paymentsSince(instance, since, maxPages);
    const items = all.filter((p) => p.created_at >= since);

    const matched = items
      .filter((p) => p.status === "captured" && !isOwnPayment(p))
      .filter((p) => notesMatch
        ? notesMatch.test(productOf(p))
        // By amount. Debt-Free / Job Hunt Tracker / Offer Check / Family Docs combos share amounts with others
        // (₹174 = old wedding price), so leave them out.
        : amounts.includes(p.amount) && !/^((debt|job)-tracker|offer-check|family-docs)/.test(productOf(p)));
    const times = matched.map((p) => p.created_at).sort((a, b) => b - a);
    // How many of those orders were each product / add-on combination, and the amount paid (counts only).
    const byProduct = {};
    matched.forEach((p) => { const k = (productOf(p) || "unknown") + " ₹" + p.amount / 100; byProduct[k] = (byProduct[k] || 0) + 1; });

    // Orders and money received per calendar day in India (IST), newest day first.
    const byDay = {};
    matched.forEach((p) => {
      const d = new Date((p.created_at + 5.5 * 3600) * 1000).toISOString().slice(0, 10);
      const x = byDay[d] || (byDay[d] = { orders: 0, revenue: 0 });
      x.orders += 1; x.revenue += p.amount / 100;
    });

    const last24h = times.filter((t) => t >= now - 24 * 60 * 60).length;
    const last48h = times.filter((t) => t >= now - 48 * 60 * 60).length;
    const last7d = times.filter((t) => t >= now - 7 * 24 * 60 * 60).length;

    // Let Vercel cache this (5 minutes for pop-ups, 1 hour for the long sales counts), and keep showing the
    // last good numbers for up to a day while it refreshes, so visitors never each call Razorpay.
    res.setHeader("Cache-Control", `s-maxage=${days > MAX_AGE_DAYS ? 3600 : 300}, stale-while-revalidate=86400`);
    return res.status(200).json({ purchases: times.slice(0, MAX_RESULTS), last24h, last48h, last72h: times.filter((t) => t >= now - 72 * 60 * 60).length, last5d: times.filter((t) => t >= now - 5 * 24 * 60 * 60).length, last10d: times.filter((t) => t >= now - 10 * 24 * 60 * 60).length, last7d, last30d: times.filter((t) => t >= now - 30 * 24 * 60 * 60).length, total: times.length, days, byProduct, byDay });
  } catch (err) {
    console.error("Recent orders fetch failed:", err);
    // Cache the failure for 2 minutes too, so a Razorpay hiccup isn't retried by every visitor at once.
    res.setHeader("Cache-Control", "s-maxage=120");
    const why = err && (err.statusCode || (err.error && err.error.code)) || "error";
    return res.status(500).json({ purchases: [], last24h: 0, last48h: 0, last7d: 0, error: String(why).slice(0, 40) });
  }
}
