// Shared by the failed-payments page and the failed-payment email sweep (not a route: name starts with "_").
export const SITE = "https://wizdesigns.vercel.app";
export const EXCLUDE_PHONES = ["8301070364"];            // your own test payments
export const EXCLUDE_EMAILS = ["agnelbiju99@gmail.com"];
const PAGE = {
  "money-planner": "/money-planner.html", "debt-tracker": "/debt-free-tracker.html", "year-reset": "/year-reset-2027.html",
  "wedding-planner": "/wedding-planner.html", "job-tracker": "/job-hunt-tracker.html", "offer-check": "/offer-check.html",
  "meal-planner": "/meal-planner.html", "digital-detox": "/digital-detox.html", "board-exam": "/board-exam-tracker.html",
  "college-survival": "/college-survival.html", "family-docs": "/family-docs.html", "study-prompts": "/study-prompts.html", "gym-tracker": "/gym-tracker.html", "order-book": "/order-book.html", "house-tracker": "/house-tracker.html", "medicine-tracker": "/medicine-tracker.html", "solo-travel": "/solo-travel.html", "my-day": "/my-day.html", "baby-day-log": "/baby-day-log.html", "gulf-family-money": "/gulf-family-money.html", "challenge-tracker": "/challenge-tracker.html", "period-diary": "/period-diary.html", "panayam-book": "/panayam-book.html", "debt-free-kit": "/debt-free-kit.html", "trade-diary": "/trade-diary.html", "subscription-check": "/subscription-check.html", "abroad-file": "/abroad-file.html", "bridal-date-book": "/bridal-date-book.html", "current-bill-kaaval": "/current-bill-kaaval.html", "vehicle-book": "/vehicle-book.html", "savings-challenge": "/savings-challenge.html", "free-days": "/free-days.html", "cab-driver-book": "/cab-driver-book.html", "office-claim-book": "/office-claim-book.html", "small-stay-book": "/small-stay-book.html", "interview-guide": "/interview-guide.html", "ats-kit": "/ats-kit.html", "psc-exam": "/psc-exam.html", "student-budget": "/student-budget.html", "neet-tracker": "/neet-tracker.html",
  "affirmation-cards": "/affirmation-cards.html", "combo-all-4": "/combo-all-4.html", "zero-to-trader": "/zero-to-trader.html",
  "screener-guide": "/screener-guide.html", "chart-setups-bible": "/chart-setups-bible.html", "price-action-strategies": "/price-action-strategies.html",
};
export const pageFor = (id) => { for (const k in PAGE) if (id === k || String(id).startsWith(k + "-")) return SITE + PAGE[k]; return SITE + "/"; };
export const digits = (s) => String(s || "").replace(/\D/g, "");
export function tip(reason) {
  const r = String(reason || "").toLowerCase();
  if (r.includes("insufficient")) return "try another UPI app or bank account, or ask Amma/Achan to pay.";
  if (r.includes("invalid") || r.includes("declined") || r.includes("issuer")) return "try a different UPI app (GPay/PhonePe) or another bank account.";
  return "open the link in Chrome and pay with GPay/PhonePe, and finish the payment in the app within a few minutes.";
}
