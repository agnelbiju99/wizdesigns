import Razorpay from "razorpay";
import { findCoupon } from "./_coupons.js";
import { validEmail } from "./_mail.js";
import { ownsDebtTrackerOnly } from "./verify-payment.js";

const PRODUCTS = {
  "zero-to-trader": { name: "From Zero to Trader", amount: 28900 },
  "screener-guide": { name: "NSE Stock Screener Guide", amount: 39900 },
  "chart-setups-bible": { name: "Chart Setups Bible", amount: 14900 },
  "price-action-strategies": { name: "Price Action Strategies", amount: 14900 },
  "combo-all-4": { name: "Complete Bundle (All 4 Products)", amount: 74900 },
  "combo-all-4-planner": { name: "Complete Bundle + AI Money Coach Planner", amount: 79800 },
  "money-planner": { name: "AI Money Coach Planner", amount: 8800 },
  "money-planner-cards": { name: "AI Money Coach Planner + Financial Affirmation Cards", amount: 13600 },
  "money-planner-debt": { name: "AI Money Coach Planner + Debt-Free Tracker", amount: 13600 },
  "money-planner-yr": { name: "AI Money Coach Planner + 2027 Year Reset", amount: 13600 },
  "money-planner-debt-yr": { name: "AI Money Coach Planner + Debt-Free Tracker + 2027 Year Reset", amount: 18400 },
  "affirmation-cards": { name: "Financial Affirmation Cards", amount: 8800 },
  "product-journey": { name: "What Is A Digital Product?", amount: 8900 },
  "wedding-planner": { name: "Wedding Planning Dashboard", amount: 13400 },
  "wedding-planner-money": { name: "Wedding Planning Dashboard + AI Money Coach Planner", amount: 19200 },
  "wedding-planner-debt": { name: "Wedding Planning Dashboard + Debt-Free Tracker", amount: 18200 },
  "wedding-planner-money-debt": { name: "Wedding Planning Dashboard + AI Money Coach Planner + Debt-Free Tracker", amount: 24000 },
  "year-reset": { name: "2027 Year Reset", amount: 8900 },
  "year-reset-money": { name: "2027 Year Reset + AI Money Coach Planner", amount: 14700 },
  "year-reset-debt": { name: "2027 Year Reset + Debt-Free Tracker", amount: 13700 },
  "year-reset-money-debt": { name: "2027 Year Reset + AI Money Coach Planner + Debt-Free Tracker", amount: 19500 },
  "debt-tracker": { name: "Debt-Free Tracker", amount: 7800 },
  "debt-tracker-money": { name: "Debt-Free Tracker + AI Money Coach Planner", amount: 16700 },   // ₹214 with the app increase, same as Planner + Tracker
  "debt-tracker-yr": { name: "Debt-Free Tracker + 2027 Year Reset", amount: 12600 },
  "debt-tracker-money-yr": { name: "Debt-Free Tracker + AI Money Coach Planner + 2027 Year Reset", amount: 21500 },   // ₹262, same as Planner + Tracker + Year Reset
  "job-tracker": { name: "Job Hunt Tracker", amount: 4400 },
  "job-tracker-money": { name: "Job Hunt Tracker + AI Money Coach Planner", amount: 9200 },
  "job-tracker-yr": { name: "Job Hunt Tracker + 2027 Year Reset", amount: 9200 },
  "job-tracker-money-yr": { name: "Job Hunt Tracker + AI Money Coach Planner + 2027 Year Reset", amount: 14000 },
  "job-tracker-offer": { name: "Job Hunt Tracker + Offer Check", amount: 8300 },
  "job-tracker-money-offer": { name: "Job Hunt Tracker + AI Money Coach Planner + Offer Check", amount: 13100 },
  "job-tracker-yr-offer": { name: "Job Hunt Tracker + 2027 Year Reset + Offer Check", amount: 13100 },
  "job-tracker-money-yr-offer": { name: "Job Hunt Tracker + AI Money Coach Planner + 2027 Year Reset + Offer Check", amount: 17900 },
  "offer-check": { name: "Offer Check", amount: 4400 },
  "offer-check-job": { name: "Offer Check + Job Hunt Tracker", amount: 8300 },
  "offer-check-money": { name: "Offer Check + AI Money Coach Planner", amount: 9200 },
  "offer-check-job-money": { name: "Offer Check + Job Hunt Tracker + AI Money Coach Planner", amount: 13100 },
  "meal-planner": { name: "Budget Meal Planner", amount: 4400 },
  "meal-planner-money": { name: "Budget Meal Planner + AI Money Coach Planner", amount: 10200 },
  "meal-planner-debt": { name: "Budget Meal Planner + Debt-Free Tracker", amount: 9200 },
  "meal-planner-money-debt": { name: "Budget Meal Planner + AI Money Coach Planner + Debt-Free Tracker", amount: 15000 },
  "digital-detox": { name: "Digital Detox 30-Day Challenge", amount: 4400 },
  "digital-detox-yr": { name: "Digital Detox + 2027 Year Reset", amount: 9200 },
  "digital-detox-money": { name: "Digital Detox + AI Money Coach Planner", amount: 10200 },
  "digital-detox-yr-money": { name: "Digital Detox + 2027 Year Reset + AI Money Coach Planner", amount: 15000 },
  "board-exam": { name: "Board Exam Tracker 2027", amount: 4600 },
  "board-exam-detox": { name: "Board Exam Tracker 2027 + Digital Detox", amount: 8500 },
  "board-exam-yr": { name: "Board Exam Tracker 2027 + 2027 Year Reset", amount: 9400 },
  "board-exam-detox-yr": { name: "Board Exam Tracker 2027 + Digital Detox + 2027 Year Reset", amount: 13300 },
  "college-survival": { name: "Attendance & CGPA Tracker", amount: 4400 },
  "college-survival-detox": { name: "Attendance & CGPA Tracker + Digital Detox", amount: 8300 },
  "college-survival-job": { name: "Attendance & CGPA Tracker + Job Hunt Tracker", amount: 8300 },
  "college-survival-money": { name: "Attendance & CGPA Tracker + AI Money Coach Planner", amount: 10200 },
  "college-survival-detox-job": { name: "Attendance & CGPA Tracker + Digital Detox + Job Hunt Tracker", amount: 12200 },
  "college-survival-detox-money": { name: "Attendance & CGPA Tracker + Digital Detox + AI Money Coach Planner", amount: 14100 },
  "college-survival-job-money": { name: "Attendance & CGPA Tracker + Job Hunt Tracker + AI Money Coach Planner", amount: 14100 },
  "college-survival-detox-job-money": { name: "Attendance & CGPA Tracker + Digital Detox + Job Hunt Tracker + AI Money Coach Planner", amount: 18000 },
  // College Pack (from 1 Dec): Attendance & CGPA + Digital Detox + Job Hunt + Student Budget Planner
  "college-survival-detox-job-budget": { name: "College Pack: Attendance & CGPA Tracker + Digital Detox + Job Hunt Tracker + Student Budget Planner", amount: 15900 },
  "student-budget": { name: "Student Budget Planner", amount: 4400 },
  "neet-tracker": { name: "NEET Study Tracker", amount: 6400 },
  "neet-tracker-prompts": { name: "NEET Study Tracker + AI Study Prompts", amount: 10300 },
  "neet-tracker-detox": { name: "NEET Study Tracker + Digital Detox", amount: 10300 },
  "neet-tracker-prompts-detox": { name: "NEET Study Tracker + AI Study Prompts + Digital Detox", amount: 14200 },
  "student-budget-att": { name: "Student Budget Planner + Attendance & CGPA Tracker", amount: 8300 },
  "student-budget-meal": { name: "Student Budget Planner + Budget Meal Planner", amount: 8300 },
  "student-budget-att-meal": { name: "Student Budget Planner + Attendance & CGPA Tracker + Budget Meal Planner", amount: 12200 },
  "psc-exam": { name: "PSC Exam Prep Tracker", amount: 6600 },
  "psc-exam-prompts": { name: "PSC Exam Prep Tracker + AI Study Prompts", amount: 10500 },
  "psc-exam-budget": { name: "PSC Exam Prep Tracker + Student Budget Planner", amount: 10500 },
  "psc-exam-prompts-budget": { name: "PSC Exam Prep Tracker + AI Study Prompts + Student Budget Planner", amount: 14400 },
  "ats-kit": { name: "ATS Resume Kit", amount: 3700 },
  "ats-kit-interview": { name: "ATS Resume Kit + Interview Guide", amount: 13600 },
  "ats-kit-job": { name: "ATS Resume Kit + Job Hunt Tracker", amount: 7600 },
  "ats-kit-interview-job": { name: "ATS Resume Kit + Interview Guide + Job Hunt Tracker", amount: 17500 },
  "interview-guide": { name: "Interview Guide", amount: 13500 },
  "interview-guide-job": { name: "Interview Guide + Job Hunt Tracker", amount: 17400 },
  "interview-guide-money": { name: "Interview Guide + AI Money Coach Planner", amount: 19300 },
  "interview-guide-job-money": { name: "Interview Guide + Job Hunt Tracker + AI Money Coach Planner", amount: 23200 },
  "house-tracker": { name: "House Construction Tracker", amount: 8700 },
  "house-tracker-money": { name: "House Construction Tracker + AI Money Coach Planner", amount: 14500 },
  "house-tracker-debt": { name: "House Construction Tracker + Debt-Free Tracker", amount: 13500 },
  "house-tracker-money-debt": { name: "House Construction Tracker + AI Money Coach Planner + Debt-Free Tracker", amount: 19300 },
  "medicine-tracker": { name: "Medicine & Health Tracker", amount: 8600 },
  "solo-travel": { name: "Solo Travel Planner", amount: 7700 },
  "my-day": { name: "My Day Planner", amount: 7900 },
  "baby-day-log": { name: "Baby Day Log", amount: 7900 },
  "gulf-family-money": { name: "Gulf Family Money", amount: 8400 },
  "challenge-tracker": { name: "75-Day Challenge Tracker", amount: 7400 },
  "period-diary": { name: "Period Diary", amount: 4400 },
  "panayam-book": { name: "Panayam Book", amount: 8800 },
  "trade-diary": { name: "Trade Diary", amount: 8800 },
  "subscription-check": { name: "Subscription Check", amount: 3700 },
  "abroad-file": { name: "Abroad File", amount: 8800 },
  "bridal-date-book": { name: "Bridal Date Book", amount: 7400 },
  "current-bill-kaaval": { name: "Current Bill Kaaval", amount: 4400 },
  "vehicle-book": { name: "Vehicle Book", amount: 5400 },
  "small-stay-book": { name: "Small Stay Book", amount: 5400 },
  "savings-challenge": { name: "2027 Savings Challenge", amount: 8800 },
  "cab-driver-book": { name: "Cab Driver Earnings Book", amount: 8800 },
  "free-days": { name: "Free Days", amount: 8800 },
  "office-claim-book": { name: "Office Claim Book", amount: 8800 },
  // Debt-Free Kit 2027: Debt-Free Tracker + Panayam Book (₹125 + ₹88 = ₹213 bought separately).
  "debt-free-kit": { name: "Debt-Free Kit 2027", amount: 16900 },
  // Panayam Book for people who already own Debt-Free Tracker: only with that earlier order (checked below).
  "panayam-book-owner": { name: "Panayam Book (Debt-Free Tracker owner price)", amount: 7900 },
  "medicine-tracker-docs": { name: "Medicine & Health Tracker + Family Docs Tracker", amount: 13400 },
  "medicine-tracker-money": { name: "Medicine & Health Tracker + AI Money Coach Planner", amount: 14400 },
  "medicine-tracker-docs-money": { name: "Medicine & Health Tracker + Family Docs Tracker + AI Money Coach Planner", amount: 19200 },
  "order-book": { name: "Business Order Book", amount: 8400 },
  "order-book-money": { name: "Business Order Book + AI Money Coach Planner", amount: 14200 },
  "order-book-debt": { name: "Business Order Book + Debt-Free Tracker", amount: 13200 },
  "order-book-money-debt": { name: "Business Order Book + AI Money Coach Planner + Debt-Free Tracker", amount: 19000 },
  "family-docs": { name: "Family Docs Tracker", amount: 7800 },
  "family-docs-money": { name: "Family Docs Tracker + AI Money Coach Planner", amount: 13600 },
  "family-docs-yr": { name: "Family Docs Tracker + 2027 Year Reset", amount: 12600 },
  "family-docs-money-yr": { name: "Family Docs Tracker + AI Money Coach Planner + 2027 Year Reset", amount: 18400 },
  "study-prompts": { name: "AI Study Prompts", amount: 7800 },
  "study-prompts-att": { name: "AI Study Prompts + Attendance & CGPA Tracker", amount: 11700 },
  "study-prompts-detox": { name: "AI Study Prompts + Digital Detox", amount: 11700 },
  "study-prompts-att-detox": { name: "AI Study Prompts + Attendance & CGPA Tracker + Digital Detox", amount: 15600 },
  "gym-tracker": { name: "Gym Progress Tracker", amount: 8400 },
  "gym-tracker-meal": { name: "Gym Progress Tracker + Budget Meal Planner", amount: 12300 },
  "gym-tracker-yr": { name: "Gym Progress Tracker + 2027 Year Reset", amount: 13200 },
  "gym-tracker-meal-yr": { name: "Gym Progress Tracker + Budget Meal Planner + 2027 Year Reset", amount: 17100 },
  // Thank-you offer for planner buyers: only valid with a recent planner payment (checked below).
  "combo-all-4-offer": { name: "Complete Bundle (Planner buyer offer)", amount: 97400 },
};

// Planner-buyer offer: the bundle at ₹974 within 48 hours of a paid planner order.
const OFFER_WINDOW_SECONDS = 48 * 60 * 60;
const PLANNER_AMOUNTS = [69900, 79800, 8800, 18700, 27800, 37700, 13600, 32600, 18400, 37400, 16600, 21400, 26200, 30200, 38900, 47600];   // last 3: planner-page prices from 1 Feb 2027

// Scheduled price change. The ₹749-bundle prices (the amounts above) are back as a sale until
// 3 Dec 2026, 11:59 PM IST; from 4 Dec 2026, 12:00 AM IST these amounts are charged instead.
// (The first switch was on 4 Nov 2026.) The website switches the prices it shows at the same moment.
const PRICE_CHANGE_AT = Date.parse("2026-12-03T18:30:00Z");
const NEW_AMOUNTS = {
  "zero-to-trader": 49900,
  "screener-guide": 69900,
  "chart-setups-bible": 29900,
  "price-action-strategies": 29900,
  // The Complete Bundle was ₹1,279 (₹1,328 with the planner) from 4 Dec 2026. From 1 Jan 2027 it is ₹749 again
  // (₹798 with the ₹49 planner add-on): the amounts in PRODUCTS above, until the 1 Feb prices (FEB_AMOUNTS) start.
};

// Scheduled price change for the planner and all the apps: offer prices until 4 Dec 2026, 11:59 PM IST;
// from 5 Dec 2026, 12:00 AM IST the new prices below are charged. (Trading guides and combos are not affected.)
const PLANNER_CHANGE_AT = Date.parse("2026-12-04T18:30:00Z");
const PLANNER_NEW_AMOUNTS = {
  // From 6 Dec 2026 the planner is ₹166 (+₹48 for each add-on).
  "money-planner": 16600,
  "money-planner-cards": 21400,
  "money-planner-debt": 21400,
  "money-planner-yr": 21400,
  "money-planner-debt-yr": 26200,
};

// Apps: each product (and every add-on combination that starts with it) goes up by the main product's
// increase in rupees; add-on prices stay the same. +60%: ₹44→70, ₹46→74, ₹78→125, ₹84→134, ₹88→141, ₹89→142, ₹134→214.
const APP_INCREASE = {
  "job-tracker": 2600, "offer-check": 2600, "meal-planner": 2600, "digital-detox": 2600, "college-survival": 2600,
  "student-budget": 2600,
  "neet-tracker": 3800,
  "board-exam": 200,   // Board Exam Tracker ₹48 from 31 Dec 2026 (was +2800 = ₹74); add-ons stay ₹39 / ₹48
  "debt-tracker": 4700, "family-docs": 4700, "study-prompts": 4700,
  "affirmation-cards": 5300, "year-reset": 5300,
  "wedding-planner": 8000,
  "gym-tracker": 5000, "order-book": 5000,
};
function appIncrease(id) {
  for (const k in APP_INCREASE) if (id === k || id.startsWith(k + "-")) return APP_INCREASE[k];
  return 0;
}

// New prices from 1 Feb 2027, 12:00 AM IST. Until then today's prices are charged (the New Year offer), and the
// website shows each of these struck out next to today's price as the price "from 1 Feb". From that moment these
// amounts are charged instead; assets/wiz.js (WIZ_FEB, the same table in rupees) switches the shown prices then.
// Apps and bundles: the struck-out price shown in the Christmas sale (today's price ÷ 0.55); the planner too
// (₹302, chosen on 1 Jan instead of its ₹474 Christmas strike).
// Add-on combinations: the app's 1 Feb price + each add-on's 1 Feb price (₹39→71, ₹48→87, ₹58→105, ₹89→162, ₹99→180).
// To cancel the rise: move FEB_CHANGE_AT here and in assets/wiz.js to a later date, and take assets/offer.js off
// the pages, so the site stops showing these as the 1 Feb prices.
const FEB_CHANGE_AT = Date.parse("2027-01-31T18:30:00Z");
const FEB_AMOUNTS = {
  "zero-to-trader": 90700,
  "screener-guide": 127100,
  "chart-setups-bible": 54400,
  "price-action-strategies": 54400,
  "combo-all-4": 232500,
  "combo-all-4-planner": 241500,
  "money-planner": 30200,
  "money-planner-cards": 38900,
  "money-planner-debt": 38900,
  "money-planner-yr": 38900,
  "money-planner-debt-yr": 47600,
  "affirmation-cards": 25600,
  "product-journey": 16200,
  "wedding-planner": 38900,
  "wedding-planner-money": 49400,
  "wedding-planner-debt": 47600,
  "wedding-planner-money-debt": 58100,
  "year-reset": 25800,
  "year-reset-money": 36300,
  "year-reset-debt": 34500,
  "year-reset-money-debt": 45000,
  "debt-tracker": 22700,
  "debt-tracker-money": 38900,
  "debt-tracker-yr": 31400,
  "debt-tracker-money-yr": 47600,
  "job-tracker": 12700,
  "job-tracker-money": 21400,
  "job-tracker-yr": 21400,
  "job-tracker-money-yr": 30100,
  "job-tracker-offer": 19800,
  "job-tracker-money-offer": 28500,
  "job-tracker-yr-offer": 28500,
  "job-tracker-money-yr-offer": 37200,
  "offer-check": 12700,
  "offer-check-job": 19800,
  "offer-check-money": 21400,
  "offer-check-job-money": 28500,
  "meal-planner": 12700,
  "meal-planner-money": 23200,
  "meal-planner-debt": 21400,
  "meal-planner-money-debt": 31900,
  "digital-detox": 12700,
  "digital-detox-yr": 21400,
  "digital-detox-money": 23200,
  "digital-detox-yr-money": 31900,
  "board-exam": 8700,
  "board-exam-detox": 15800,
  "board-exam-yr": 17400,
  "board-exam-detox-yr": 24500,
  "college-survival": 12700,
  "college-survival-detox": 19800,
  "college-survival-job": 19800,
  "college-survival-money": 23200,
  "college-survival-detox-job": 26900,
  "college-survival-detox-money": 30300,
  "college-survival-job-money": 30300,
  "college-survival-detox-job-money": 37400,
  "college-survival-detox-job-budget": 33600,
  "student-budget": 12700,
  "neet-tracker": 18500,
  "neet-tracker-prompts": 25600,
  "neet-tracker-detox": 25600,
  "neet-tracker-prompts-detox": 32700,
  "student-budget-att": 19800,
  "student-budget-meal": 19800,
  "student-budget-att-meal": 26900,
  "psc-exam": 12000,
  "psc-exam-prompts": 19100,
  "psc-exam-budget": 19100,
  "psc-exam-prompts-budget": 26200,
  "ats-kit": 6700,
  "ats-kit-interview": 24700,
  "ats-kit-job": 13800,
  "ats-kit-interview-job": 31800,
  "interview-guide": 24500,
  "interview-guide-job": 31600,
  "interview-guide-money": 35000,
  "interview-guide-job-money": 42100,
  "house-tracker": 15800,
  "house-tracker-money": 26300,
  "house-tracker-debt": 24500,
  "house-tracker-money-debt": 35000,
  "medicine-tracker": 15600,
  "solo-travel": 14000,
  "my-day": 14400,
  "baby-day-log": 14400,
  "gulf-family-money": 15300,
  "challenge-tracker": 13500,
  "period-diary": 8000,
  "panayam-book": 16000,
  "trade-diary": 16000,
  "subscription-check": 6700,
  "abroad-file": 16000,
  "bridal-date-book": 13500,
  "current-bill-kaaval": 8000,
  "vehicle-book": 9800,
  "small-stay-book": 9800,
  "savings-challenge": 16000,
  "cab-driver-book": 16000,
  "free-days": 16000,
  "office-claim-book": 16000,
  "debt-free-kit": 30700,
  "panayam-book-owner": 14400,
  "medicine-tracker-docs": 24300,
  "medicine-tracker-money": 26100,
  "medicine-tracker-docs-money": 34800,
  "order-book": 24400,
  "order-book-money": 34900,
  "order-book-debt": 33100,
  "order-book-money-debt": 43600,
  "family-docs": 22700,
  "family-docs-money": 33200,
  "family-docs-yr": 31400,
  "family-docs-money-yr": 41900,
  "study-prompts": 22700,
  "study-prompts-att": 29800,
  "study-prompts-detox": 29800,
  "study-prompts-att-detox": 36900,
  "gym-tracker": 24400,
  "gym-tracker-meal": 31500,
  "gym-tracker-yr": 33100,
  "gym-tracker-meal-yr": 40200,
  "combo-all-4-offer": 177100,
};

// Today's price of a product, in paise.
function priceOf(productId) {
  let amount = PRODUCTS[productId].amount;
  if (Date.now() >= PRICE_CHANGE_AT && NEW_AMOUNTS[productId]) amount = NEW_AMOUNTS[productId];
  if (Date.now() >= PLANNER_CHANGE_AT && PLANNER_NEW_AMOUNTS[productId]) amount = PLANNER_NEW_AMOUNTS[productId];
  if (Date.now() >= PLANNER_CHANGE_AT) amount += appIncrease(productId);
  if (Date.now() >= FEB_CHANGE_AT && FEB_AMOUNTS[productId]) amount = FEB_AMOUNTS[productId];
  return amount;
}

// The two 2-guide combos were taken off sale on 1 Jan 2027 (the Complete Bundle is the way to get them together).
// People who bought them still get their files: api/verify-payment.js and "Email me again" keep both lists.
const RETIRED = new Set(["combo-zero-screener", "combo-price-chart"]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { productId, offerPaymentId, coupon, email, gift, source } = req.body || {};
  if (RETIRED.has(productId)) {
    return res.status(400).json({ error: "This combo isn't sold any more. The Complete Bundle has all 4 guides: wizdesigns.vercel.app/combo-all-4.html" });
  }
  const product = PRODUCTS[productId];

  if (!product) {
    return res.status(400).json({ error: "Invalid product" });
  }

  let amount = priceOf(productId);
  // The planner-buyer offer never costs more than the regular bundle (in January 2027 the bundle is ₹749, below ₹974).
  if (productId === "combo-all-4-offer") amount = Math.min(amount, priceOf("combo-all-4"));

  const instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  // Coupon codes (api/_coupons.js): checked here, so the price can't be changed in the browser.
  const cp = findCoupon(coupon, productId, amount);
  if (cp && amount - cp.off >= 100) amount -= cp.off;

  const notes = { product: productId };
  if (cp) notes.coupon = cp.code;
  // where to email the files after payment (asked on the site before checkout)
  const em = String(email || "").trim().toLowerCase();
  if (validEmail(em)) notes.email = em;
  // where the buyer came from (a reel link such as /note500 → source: last500note). Notes only:
  // it never changes the price or the delivery. Anything but a short plain tag is ignored.
  const src = typeof source === "string" ? source.trim().toLowerCase() : "";
  if (/^[a-z0-9][a-z0-9_-]{0,31}$/.test(src)) notes.source = src;
  // Bought as a gift: the app link is also emailed to the recipient, with the buyer's message.
  // Two notes only (Razorpay allows 15 per payment): gift_to, and gift_note = {"n": to-name, "f": from-name, "m": message}.
  if (gift && typeof gift === "object") {
    const to = String(gift.to || "").trim().toLowerCase();
    const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
    if (validEmail(to)) {
      notes.gift_to = to;
      const g = { n: clean(gift.name, 40), f: clean(gift.from, 40), m: clean(gift.msg, 140) };
      let s = JSON.stringify(g);
      while (s.length > 250 && g.m) { g.m = g.m.slice(0, -10); s = JSON.stringify(g); }
      notes.gift_note = s;
    }
  }
  if (productId === "combo-all-4-offer") {
    try {
      const p = await instance.payments.fetch(String(offerPaymentId || ""));
      const fresh = Math.floor(Date.now() / 1000) - p.created_at <= OFFER_WINDOW_SECONDS;
      if (p.status !== "captured" || !PLANNER_AMOUNTS.includes(p.amount) || !fresh) {
        return res.status(400).json({ error: "This offer has expired or isn't valid for this purchase." });
      }
      notes.offer_from = p.id;
    } catch (e) {
      return res.status(400).json({ error: "This offer has expired or isn't valid for this purchase." });
    }
  }

  if (productId === "panayam-book-owner") {
    const bad = "That Order ID isn't a Debt-Free Tracker order. Check the Order ID in your Debt-Free Tracker email (it starts with pay_), or message us on WhatsApp.";
    try {
      const p = await instance.payments.fetch(String(offerPaymentId || "").trim());
      if (p.status !== "captured" || Number(p.amount_refunded) || !ownsDebtTrackerOnly((p.notes || {}).product)) {
        return res.status(400).json({ error: bad });
      }
      notes.offer_from = p.id;
    } catch (e) {
      return res.status(400).json({ error: bad });
    }
  }

  try {
    const order = await instance.orders.create({
      amount,
      currency: "INR",
      notes,
    });

    return res.status(200).json({
      orderId: order.id,
      amount,
      keyId: process.env.RAZORPAY_KEY_ID,
      productName: product.name,
    });
  } catch (err) {
    console.error("Order creation failed:", err);
    return res.status(500).json({ error: "Could not create order" });
  }
}
