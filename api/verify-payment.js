import crypto from "crypto";
import Razorpay from "razorpay";
import { sendFilesEmail, sendGiftEmail, validEmail, maskEmail, mailReady } from "./_mail.js";

const ZERO_TO_TRADER = "https://drive.google.com/file/d/1WUH-JyctTKCeYb7d5OA5NIgyymOKeBHJ/view?usp=sharing";
// NSE Stock Screener Guide (Jan 2027 edition, without the Breakout Scanner), hosted on this site at a
// hard-to-guess address (not linked anywhere, not indexed). Earlier buyers' emails point to the old
// Drive copy, which is left as it is so their links keep working.
const SCREENER_GUIDE = "/nse-stock-screener-guide-fb3368361b22.pdf";
const CHART_SETUPS_BIBLE = "https://drive.google.com/drive/folders/1EsqJa6mxVbJ4f3QZl6uyzD7vbxFGnYxB?usp=drive_link";
// Price Action Strategies (Jan 2027 edition: page 5 no longer mentions the Breakout Scanner), hosted on this
// site at a hard-to-guess address (not linked anywhere, not indexed). Earlier buyers' emails point to the old
// Drive copy, which is left as it is so their links keep working.
const PRICE_ACTION_STRATEGIES = "/price-action-strategies-01dae5cf45cf.pdf";
const PRODUCT_JOURNEY = "https://drive.google.com/file/d/1ZPNMTz7gwHV4HU3ID5-bUoerLGnjr0BR/view?usp=sharing";
// AI Money Coach Planner: Google Drive folder holding
// finance_productivity_planner.html + README.txt (share: "Anyone with the link").
// Financial Affirmation Cards PDF, hosted on this site (the file name is hard to guess on purpose).
const AFFIRMATION_CARDS = "/financial-affirmation-cards-0517e912d076.pdf";
// Wedding Planning Dashboard: Google Drive folder (share: "Anyone with the link").
const WEDDING_PLANNER = "https://drive.google.com/drive/folders/1eZ2M4a_Y5du5x7OhKDQASVO0HoRLZLxr?usp=drive_link";
// 2027 Year Reset app: Google Drive folder (share: "Anyone with the link").
const YEAR_RESET = "https://drive.google.com/drive/folders/1POBtLWwvBAY1VCNHHdNs7m_XtDuDdzUO?usp=drive_link";
// 2027 Year Reset app, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const YEAR_RESET_APP = "/year-reset-app-6c6966f58990.html";
const YEAR_RESET_FILES = [
  { label: "Open 2027 Year Reset online", url: YEAR_RESET_APP },
  { label: "2027 Year Reset (Drive)", url: YEAR_RESET },
];
// Debt-Free Tracker: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const PSC_EXAM = "/psc-exam-app-90978abfa963.html";
const ATS_KIT = "/ats-kit-app-5d4fce749fa3.html";
const INTERVIEW_GUIDE = "/interview-guide-app-f0c4cb81bdec.html";
const ORDER_BOOK = "/order-book-app-74f842ac4aa5.html";
const HOUSE_TRACKER = "/house-tracker-app-b6cafae89245.html";
const MEDICINE_TRACKER = "/medicine-tracker-app-4c529c795731.html";
const SOLO_TRAVEL = "/solo-travel-app-d4e5ed3d3f40.html";
const MY_DAY = "/my-day-app-4ba73fc0b7c5.html";
const BABY_DAY_LOG = "/baby-day-log-app-30ff3ec90f31.html";
const GULF_FAMILY_MONEY = "/gulf-family-money-app-7774c874d228.html";
const CHALLENGE_TRACKER = "/challenge-tracker-app-6a14914a4390.html";
const PERIOD_DIARY = "/period-diary-app-ef1fb234aff1.html";
const PANAYAM_BOOK = "/panayam-book-app-d9d811b2a38e.html";
const PANAYAM_GUIDE = "/panayam-book-how-to-open.pdf";
const TRADE_DIARY = "/trade-diary-app-4ac95f478965.html";
const TRADE_GUIDE = "/trade-diary-how-to-open.pdf";
const SUBSCRIPTION_CHECK = "/subscription-check-app-e62b252375c8.html";
const SUBSCRIPTION_GUIDE = "/subscription-check-how-to-open.pdf";
const ABROAD_FILE = "/abroad-file-app-2287a3d97484.html";
const ABROAD_GUIDE = "/abroad-file-how-to-open.pdf";
const BRIDAL_DATE_BOOK = "/bridal-date-book-app-b8ddd268519a.html";
const BRIDAL_GUIDE = "/bridal-date-book-how-to-open.pdf";
const BILL_KAAVAL = "/current-bill-kaaval-app-d7e80502ab03.html";
const BILL_KAAVAL_GUIDE = "/current-bill-kaaval-how-to-open.pdf";
const VEHICLE_BOOK = "/vehicle-book-app-2cb2ed7f5d8f.html";
const VEHICLE_GUIDE = "/vehicle-book-how-to-open.pdf";
const SMALL_STAY_BOOK = "/small-stay-book-app-d98c5f7250df.html";
const SMALL_STAY_GUIDE = "/small-stay-book-how-to-open.pdf";
const SAVINGS_CHALLENGE = "/savings-challenge-app-3fef76d66496.html";
const SAVINGS_GUIDE = "/savings-challenge-how-to-open.pdf";
const CAB_DRIVER_BOOK = "/cab-driver-book-app-9f4633709779.html";
const FREE_DAYS = "/free-days-app-ae0e1f125f63.html";
const OFFICE_CLAIM_BOOK = "/office-claim-book-app-d93f48136631.html";
// New buyers get the redesigned app. Earlier buyers keep the classic one at /debt-free-tracker-app-6c0b6ccc4898.html
// (same saved data, so either link shows the same loans and payments).
const DEBT_TRACKER = "/debt-free-tracker-v2-app-647029c07ad3.html";
// Job Hunt Tracker: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const JOB_TRACKER = "/job-hunt-tracker-app-d058450e2f9d.html";
// Offer Check: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const OFFER_CHECK = "/offer-check-app-661c4fb86337.html";
// Budget Meal Planner: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const MEAL_PLANNER = "/meal-planner-app-11a8f92c6f8b.html";
// Digital Detox 30-Day Challenge: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const DIGITAL_DETOX = "/digital-detox-app-3886733794de.html";
// Board Exam Tracker 2027: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const BOARD_EXAM = "/board-exam-app-3ed203953c75.html";
// Attendance & CGPA Tracker: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
// New version for buyers from 24 Dec 2026. Earlier buyers keep /college-survival-app-31f0de15aa0e.html (same saved data: one storage key).
const COLLEGE_SURVIVAL = "/college-survival-v2-app-fdf3d0114d5e.html";
// Student Budget Planner: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const STUDENT_BUDGET = "/student-budget-app-c1504581743c.html";
// NEET Study Tracker: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const NEET_TRACKER = "/neet-tracker-app-0e0fcf3de540.html";
// Family Docs Tracker: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const FAMILY_DOCS = "/family-docs-app-630307c5d2f9.html";
// AI Study Prompts: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const STUDY_PROMPTS = "/study-prompts-app-c5f051d6d18b.html";
// Gym Progress Tracker: the app itself, hosted on this site at a hard-to-guess address (not linked anywhere, not indexed).
const GYM_TRACKER = "/gym-tracker-app-1a868913f449.html";
const MONEY_PLANNER = "https://drive.google.com/drive/folders/1ZWEOXSbZQ6lVgjLlLZ_xgkUHIBJY1Mh5?usp=sharing";
// Online versions hosted on this site at hard-to-guess addresses (not linked anywhere).
// Buyers get "Open … online" first, plus the Drive folder to download a copy.
// New buyers get the new Finance Planner design (from 6 Dec 2026). Earlier buyers keep the old planner at
// /money-planner-app-ff302d7d542a.html, which stays live and unchanged.
const MONEY_PLANNER_APP = "/finance-planner-app-89a78c6d31fa.html";
const WEDDING_PLANNER_APP = "/wedding-planner-app-51204f2737cf.html";
const PLANNER_FILES = [
  { label: "Open AI Money Coach Planner online", url: MONEY_PLANNER_APP },
  { label: "Download the planner (Drive)", url: MONEY_PLANNER },
];
const WEDDING_FILES = [
  { label: "Open Wedding Planning Dashboard online", url: WEDDING_PLANNER_APP },
  { label: "Download the wedding planner + guide (Drive)", url: WEDDING_PLANNER },
];

export const PRODUCT_NAMES = {
  "zero-to-trader": "From Zero to Trader",
  "screener-guide": "NSE Stock Screener Guide",
  "chart-setups-bible": "Chart Setups Bible",
  "price-action-strategies": "Price Action Strategies",
  "combo-all-4": "Complete Bundle (All 4 Products)",
  "combo-all-4-offer": "Complete Bundle (All 4 Products)",
  "combo-all-4-planner": "Complete Bundle + AI Money Coach Planner",
  "money-planner": "AI Money Coach Planner",
  "money-planner-cards": "AI Money Coach Planner + Financial Affirmation Cards",
  "money-planner-debt": "AI Money Coach Planner + Debt-Free Tracker",
  "money-planner-yr": "AI Money Coach Planner + 2027 Year Reset",
  "money-planner-debt-yr": "AI Money Coach Planner + Debt-Free Tracker + 2027 Year Reset",
  "affirmation-cards": "Financial Affirmation Cards",
  "combo-zero-screener": "From Zero to Trader + NSE Screener Guide",
  "combo-price-chart": "Price Action Strategies + Chart Setups Bible",
  "product-journey": "What Is A Digital Product?",
  "wedding-planner": "Wedding Planning Dashboard",
  "wedding-planner-money": "Wedding Planning Dashboard + AI Money Coach Planner",
  "wedding-planner-debt": "Wedding Planning Dashboard + Debt-Free Tracker",
  "wedding-planner-money-debt": "Wedding Planning Dashboard + AI Money Coach Planner + Debt-Free Tracker",
  "year-reset": "2027 Year Reset",
  "year-reset-money": "2027 Year Reset + AI Money Coach Planner",
  "year-reset-debt": "2027 Year Reset + Debt-Free Tracker",
  "year-reset-money-debt": "2027 Year Reset + AI Money Coach Planner + Debt-Free Tracker",
  "debt-tracker": "Debt-Free Tracker",
  "debt-tracker-money": "Debt-Free Tracker + AI Money Coach Planner",
  "debt-tracker-yr": "Debt-Free Tracker + 2027 Year Reset",
  "debt-tracker-money-yr": "Debt-Free Tracker + AI Money Coach Planner + 2027 Year Reset",
  "job-tracker": "Job Hunt Tracker",
  "job-tracker-money": "Job Hunt Tracker + AI Money Coach Planner",
  "job-tracker-yr": "Job Hunt Tracker + 2027 Year Reset",
  "job-tracker-money-yr": "Job Hunt Tracker + AI Money Coach Planner + 2027 Year Reset",
  "job-tracker-offer": "Job Hunt Tracker + Offer Check",
  "job-tracker-money-offer": "Job Hunt Tracker + AI Money Coach Planner + Offer Check",
  "job-tracker-yr-offer": "Job Hunt Tracker + 2027 Year Reset + Offer Check",
  "job-tracker-money-yr-offer": "Job Hunt Tracker + AI Money Coach Planner + 2027 Year Reset + Offer Check",
  "offer-check": "Offer Check",
  "offer-check-job": "Offer Check + Job Hunt Tracker",
  "offer-check-money": "Offer Check + AI Money Coach Planner",
  "offer-check-job-money": "Offer Check + Job Hunt Tracker + AI Money Coach Planner",
  "meal-planner": "Budget Meal Planner",
  "meal-planner-money": "Budget Meal Planner + AI Money Coach Planner",
  "meal-planner-debt": "Budget Meal Planner + Debt-Free Tracker",
  "meal-planner-money-debt": "Budget Meal Planner + AI Money Coach Planner + Debt-Free Tracker",
  "digital-detox": "Digital Detox 30-Day Challenge",
  "digital-detox-yr": "Digital Detox + 2027 Year Reset",
  "digital-detox-money": "Digital Detox + AI Money Coach Planner",
  "digital-detox-yr-money": "Digital Detox + 2027 Year Reset + AI Money Coach Planner",
  "board-exam": "Board Exam Tracker 2027",
  "board-exam-detox": "Board Exam Tracker 2027 + Digital Detox",
  "board-exam-yr": "Board Exam Tracker 2027 + 2027 Year Reset",
  "board-exam-detox-yr": "Board Exam Tracker 2027 + Digital Detox + 2027 Year Reset",
  "college-survival": "Attendance & CGPA Tracker",
  "college-survival-detox": "Attendance & CGPA Tracker + Digital Detox",
  "college-survival-job": "Attendance & CGPA Tracker + Job Hunt Tracker",
  "college-survival-money": "Attendance & CGPA Tracker + AI Money Coach Planner",
  "college-survival-detox-job": "Attendance & CGPA Tracker + Digital Detox + Job Hunt Tracker",
  "college-survival-detox-money": "Attendance & CGPA Tracker + Digital Detox + AI Money Coach Planner",
  "college-survival-job-money": "Attendance & CGPA Tracker + Job Hunt Tracker + AI Money Coach Planner",
  "college-survival-detox-job-money": "Attendance & CGPA Tracker + Digital Detox + Job Hunt Tracker + AI Money Coach Planner",
  "college-survival-detox-job-budget": "College Pack: Attendance & CGPA Tracker + Digital Detox + Job Hunt Tracker + Student Budget Planner",
  "student-budget": "Student Budget Planner",
  "neet-tracker": "NEET Study Tracker",
  "neet-tracker-prompts": "NEET Study Tracker + AI Study Prompts",
  "neet-tracker-detox": "NEET Study Tracker + Digital Detox",
  "neet-tracker-prompts-detox": "NEET Study Tracker + AI Study Prompts + Digital Detox",
  "student-budget-att": "Student Budget Planner + Attendance & CGPA Tracker",
  "student-budget-meal": "Student Budget Planner + Budget Meal Planner",
  "student-budget-att-meal": "Student Budget Planner + Attendance & CGPA Tracker + Budget Meal Planner",
  "psc-exam": "PSC Exam Prep Tracker",
  "psc-exam-prompts": "PSC Exam Prep Tracker + AI Study Prompts",
  "psc-exam-budget": "PSC Exam Prep Tracker + Student Budget Planner",
  "psc-exam-prompts-budget": "PSC Exam Prep Tracker + AI Study Prompts + Student Budget Planner",
  "ats-kit": "ATS Resume Kit",
  "ats-kit-interview": "ATS Resume Kit + Interview Guide",
  "ats-kit-job": "ATS Resume Kit + Job Hunt Tracker",
  "ats-kit-interview-job": "ATS Resume Kit + Interview Guide + Job Hunt Tracker",
  "interview-guide": "Interview Guide",
  "interview-guide-job": "Interview Guide + Job Hunt Tracker",
  "interview-guide-money": "Interview Guide + AI Money Coach Planner",
  "interview-guide-job-money": "Interview Guide + Job Hunt Tracker + AI Money Coach Planner",
  "house-tracker": "House Construction Tracker",
  "house-tracker-money": "House Construction Tracker + AI Money Coach Planner",
  "house-tracker-debt": "House Construction Tracker + Debt-Free Tracker",
  "house-tracker-money-debt": "House Construction Tracker + AI Money Coach Planner + Debt-Free Tracker",
  "medicine-tracker": "Medicine & Health Tracker",
  "solo-travel": "Solo Travel Planner",
  "my-day": "My Day Planner",
  "baby-day-log": "Baby Day Log",
  "gulf-family-money": "Gulf Family Money",
  "challenge-tracker": "75-Day Challenge Tracker",
  "period-diary": "Period Diary",
  "panayam-book": "Panayam Book",
  "panayam-book-owner": "Panayam Book",
  "debt-free-kit": "Debt-Free Kit 2027",
  "trade-diary": "Trade Diary",
  "subscription-check": "Subscription Check",
  "abroad-file": "Abroad File",
  "bridal-date-book": "Bridal Date Book",
  "current-bill-kaaval": "Current Bill Kaaval",
  "vehicle-book": "Vehicle Book",
  "small-stay-book": "Small Stay Book",
  "savings-challenge": "2027 Savings Challenge",
  "cab-driver-book": "Cab Driver Earnings Book",
  "free-days": "Free Days",
  "office-claim-book": "Office Claim Book",
  "medicine-tracker-docs": "Medicine & Health Tracker + Family Docs Tracker",
  "medicine-tracker-money": "Medicine & Health Tracker + AI Money Coach Planner",
  "medicine-tracker-docs-money": "Medicine & Health Tracker + Family Docs Tracker + AI Money Coach Planner",
  "order-book": "Business Order Book",
  "order-book-money": "Business Order Book + AI Money Coach Planner",
  "order-book-debt": "Business Order Book + Debt-Free Tracker",
  "order-book-money-debt": "Business Order Book + AI Money Coach Planner + Debt-Free Tracker",
  "family-docs": "Family Docs Tracker",
  "family-docs-money": "Family Docs Tracker + AI Money Coach Planner",
  "family-docs-yr": "Family Docs Tracker + 2027 Year Reset",
  "family-docs-money-yr": "Family Docs Tracker + AI Money Coach Planner + 2027 Year Reset",
  "study-prompts": "AI Study Prompts",
  "study-prompts-att": "AI Study Prompts + Attendance & CGPA Tracker",
  "study-prompts-detox": "AI Study Prompts + Digital Detox",
  "study-prompts-att-detox": "AI Study Prompts + Attendance & CGPA Tracker + Digital Detox",
  "gym-tracker": "Gym Progress Tracker",
  "gym-tracker-meal": "Gym Progress Tracker + Budget Meal Planner",
  "gym-tracker-yr": "Gym Progress Tracker + 2027 Year Reset",
  "gym-tracker-meal-yr": "Gym Progress Tracker + Budget Meal Planner + 2027 Year Reset",
};

const BUNDLE_FILES = [
  { label: "From Zero to Trader", url: ZERO_TO_TRADER },
  { label: "NSE Stock Screener Guide", url: SCREENER_GUIDE },
  { label: "Chart Setups Bible", url: CHART_SETUPS_BIBLE },
  { label: "Price Action Strategies", url: PRICE_ACTION_STRATEGIES },
];

export const PRODUCT_FILES = {
  "zero-to-trader": [{ label: "From Zero to Trader", url: ZERO_TO_TRADER }],
  "screener-guide": [{ label: "NSE Stock Screener Guide", url: SCREENER_GUIDE }],
  "chart-setups-bible": [{ label: "Chart Setups Bible", url: CHART_SETUPS_BIBLE }],
  "price-action-strategies": [{ label: "Price Action Strategies", url: PRICE_ACTION_STRATEGIES }],
  "combo-all-4": BUNDLE_FILES,
  "combo-all-4-offer": BUNDLE_FILES,
  "combo-all-4-planner": [...BUNDLE_FILES, ...PLANNER_FILES],
  "money-planner": PLANNER_FILES,
  "money-planner-cards": [
    ...PLANNER_FILES,
    { label: "Financial Affirmation Cards", url: AFFIRMATION_CARDS },
  ],
  "money-planner-debt": [
    ...PLANNER_FILES,
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "money-planner-yr": [
    ...PLANNER_FILES,
    ...YEAR_RESET_FILES,
  ],
  "money-planner-debt-yr": [
    ...PLANNER_FILES,
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
    ...YEAR_RESET_FILES,
  ],
  "affirmation-cards": [{ label: "Financial Affirmation Cards", url: AFFIRMATION_CARDS }],
  "combo-zero-screener": [
    { label: "From Zero to Trader", url: ZERO_TO_TRADER },
    { label: "NSE Stock Screener Guide", url: SCREENER_GUIDE },
  ],
  "combo-price-chart": [
    { label: "Price Action Strategies", url: PRICE_ACTION_STRATEGIES },
    { label: "Chart Setups Bible", url: CHART_SETUPS_BIBLE },
  ],
  "product-journey": [{ label: "What Is A Digital Product?", url: PRODUCT_JOURNEY }],
  "wedding-planner": WEDDING_FILES,
  "wedding-planner-money": [
    ...WEDDING_FILES,
    ...PLANNER_FILES,
  ],
  "wedding-planner-debt": [
    ...WEDDING_FILES,
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "wedding-planner-money-debt": [
    ...WEDDING_FILES,
    ...PLANNER_FILES,
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "year-reset": YEAR_RESET_FILES,
  "year-reset-money": [
    ...YEAR_RESET_FILES,
    ...PLANNER_FILES,
  ],
  "year-reset-debt": [
    ...YEAR_RESET_FILES,
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "year-reset-money-debt": [
    ...YEAR_RESET_FILES,
    ...PLANNER_FILES,
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "debt-tracker": [{ label: "Open Debt-Free Tracker", url: DEBT_TRACKER }],
  "debt-tracker-money": [
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
    ...PLANNER_FILES,
  ],
  "debt-tracker-yr": [
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
    ...YEAR_RESET_FILES,
  ],
  "debt-tracker-money-yr": [
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
    ...PLANNER_FILES,
    ...YEAR_RESET_FILES,
  ],
  "job-tracker": [{ label: "Open Job Hunt Tracker", url: JOB_TRACKER }],
  "job-tracker-money": [
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...PLANNER_FILES,
  ],
  "job-tracker-yr": [
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...YEAR_RESET_FILES,
  ],
  "job-tracker-money-yr": [
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...PLANNER_FILES,
    ...YEAR_RESET_FILES,
  ],
  "job-tracker-offer": [
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    { label: "Open Offer Check", url: OFFER_CHECK },
  ],
  "job-tracker-money-offer": [
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...PLANNER_FILES,
    { label: "Open Offer Check", url: OFFER_CHECK },
  ],
  "job-tracker-yr-offer": [
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...YEAR_RESET_FILES,
    { label: "Open Offer Check", url: OFFER_CHECK },
  ],
  "job-tracker-money-yr-offer": [
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...PLANNER_FILES,
    ...YEAR_RESET_FILES,
    { label: "Open Offer Check", url: OFFER_CHECK },
  ],
  "offer-check": [{ label: "Open Offer Check", url: OFFER_CHECK }],
  "offer-check-job": [
    { label: "Open Offer Check", url: OFFER_CHECK },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
  ],
  "offer-check-money": [
    { label: "Open Offer Check", url: OFFER_CHECK },
    ...PLANNER_FILES,
  ],
  "offer-check-job-money": [
    { label: "Open Offer Check", url: OFFER_CHECK },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...PLANNER_FILES,
  ],
  "meal-planner": [{ label: "Open Budget Meal Planner", url: MEAL_PLANNER }],
  "meal-planner-money": [
    { label: "Open Budget Meal Planner", url: MEAL_PLANNER },
    ...PLANNER_FILES,
  ],
  "meal-planner-debt": [
    { label: "Open Budget Meal Planner", url: MEAL_PLANNER },
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "meal-planner-money-debt": [
    { label: "Open Budget Meal Planner", url: MEAL_PLANNER },
    ...PLANNER_FILES,
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "digital-detox": [{ label: "Open Digital Detox", url: DIGITAL_DETOX }],
  "digital-detox-yr": [
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
    ...YEAR_RESET_FILES,
  ],
  "digital-detox-money": [
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
    ...PLANNER_FILES,
  ],
  "digital-detox-yr-money": [
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
    ...YEAR_RESET_FILES,
    ...PLANNER_FILES,
  ],
  "board-exam": [{ label: "Open Board Exam Tracker", url: BOARD_EXAM }],
  "board-exam-detox": [
    { label: "Open Board Exam Tracker", url: BOARD_EXAM },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
  ],
  "board-exam-yr": [
    { label: "Open Board Exam Tracker", url: BOARD_EXAM },
    ...YEAR_RESET_FILES,
  ],
  "board-exam-detox-yr": [
    { label: "Open Board Exam Tracker", url: BOARD_EXAM },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
    ...YEAR_RESET_FILES,
  ],
  "college-survival": [{ label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL }],
  "college-survival-detox": [
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
  ],
  "college-survival-job": [
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
  ],
  "college-survival-money": [
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    ...PLANNER_FILES,
  ],
  "college-survival-detox-job": [
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
  ],
  "college-survival-detox-job-budget": [
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    { label: "Open Student Budget Planner", url: STUDENT_BUDGET },
  ],
  "student-budget": [{ label: "Open Student Budget Planner", url: STUDENT_BUDGET }],
  "neet-tracker": [{ label: "Open NEET Study Tracker", url: NEET_TRACKER }],
  "neet-tracker-prompts": [
    { label: "Open NEET Study Tracker", url: NEET_TRACKER },
    { label: "Open AI Study Prompts", url: STUDY_PROMPTS },
  ],
  "neet-tracker-detox": [
    { label: "Open NEET Study Tracker", url: NEET_TRACKER },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
  ],
  "neet-tracker-prompts-detox": [
    { label: "Open NEET Study Tracker", url: NEET_TRACKER },
    { label: "Open AI Study Prompts", url: STUDY_PROMPTS },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
  ],
  "student-budget-att": [
    { label: "Open Student Budget Planner", url: STUDENT_BUDGET },
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
  ],
  "student-budget-meal": [
    { label: "Open Student Budget Planner", url: STUDENT_BUDGET },
    { label: "Open Budget Meal Planner", url: MEAL_PLANNER },
  ],
  "student-budget-att-meal": [
    { label: "Open Student Budget Planner", url: STUDENT_BUDGET },
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    { label: "Open Budget Meal Planner", url: MEAL_PLANNER },
  ],
  "college-survival-detox-money": [
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
    ...PLANNER_FILES,
  ],
  "college-survival-job-money": [
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...PLANNER_FILES,
  ],
  "college-survival-detox-job-money": [
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...PLANNER_FILES,
  ],
  "psc-exam": [
    { label: "Open PSC Exam Prep Tracker", url: PSC_EXAM },
  ],
  "psc-exam-prompts": [
    { label: "Open PSC Exam Prep Tracker", url: PSC_EXAM },
    { label: "Open AI Study Prompts", url: STUDY_PROMPTS },
  ],
  "psc-exam-budget": [
    { label: "Open PSC Exam Prep Tracker", url: PSC_EXAM },
    { label: "Open Student Budget Planner", url: STUDENT_BUDGET },
  ],
  "psc-exam-prompts-budget": [
    { label: "Open PSC Exam Prep Tracker", url: PSC_EXAM },
    { label: "Open AI Study Prompts", url: STUDY_PROMPTS },
    { label: "Open Student Budget Planner", url: STUDENT_BUDGET },
  ],
  "ats-kit": [
    { label: "Open ATS Resume Kit", url: ATS_KIT },
  ],
  "ats-kit-interview": [
    { label: "Open ATS Resume Kit", url: ATS_KIT },
    { label: "Open Interview Guide", url: INTERVIEW_GUIDE },
  ],
  "ats-kit-job": [
    { label: "Open ATS Resume Kit", url: ATS_KIT },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
  ],
  "ats-kit-interview-job": [
    { label: "Open ATS Resume Kit", url: ATS_KIT },
    { label: "Open Interview Guide", url: INTERVIEW_GUIDE },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
  ],
  "interview-guide": [{ label: "Open Interview Guide", url: INTERVIEW_GUIDE }],
  "interview-guide-job": [
    { label: "Open Interview Guide", url: INTERVIEW_GUIDE },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
  ],
  "interview-guide-money": [
    { label: "Open Interview Guide", url: INTERVIEW_GUIDE },
    ...PLANNER_FILES,
  ],
  "interview-guide-job-money": [
    { label: "Open Interview Guide", url: INTERVIEW_GUIDE },
    { label: "Open Job Hunt Tracker", url: JOB_TRACKER },
    ...PLANNER_FILES,
  ],
  "house-tracker": [{ label: "Open House Construction Tracker", url: HOUSE_TRACKER }],
  "house-tracker-money": [
    { label: "Open House Construction Tracker", url: HOUSE_TRACKER },
    ...PLANNER_FILES,
  ],
  "house-tracker-debt": [
    { label: "Open House Construction Tracker", url: HOUSE_TRACKER },
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "house-tracker-money-debt": [
    { label: "Open House Construction Tracker", url: HOUSE_TRACKER },
    ...PLANNER_FILES,
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "medicine-tracker": [{ label: "Open Medicine & Health Tracker", url: MEDICINE_TRACKER }],
  "solo-travel": [{ label: "Open Solo Travel Planner", url: SOLO_TRAVEL }],
  "my-day": [{ label: "Open My Day Planner", url: MY_DAY }],
  "baby-day-log": [{ label: "Open Baby Day Log", url: BABY_DAY_LOG }],
  "gulf-family-money": [{ label: "Open Gulf Family Money", url: GULF_FAMILY_MONEY }],
  "challenge-tracker": [{ label: "Open 75-Day Challenge Tracker", url: CHALLENGE_TRACKER }],
  "period-diary": [{ label: "Open Period Diary", url: PERIOD_DIARY }],
  "panayam-book": [{ label: "Open Panayam Book", url: PANAYAM_BOOK }, { label: "How to open (guide)", url: PANAYAM_GUIDE }],
  "panayam-book-owner": [{ label: "Open Panayam Book", url: PANAYAM_BOOK }, { label: "How to open (guide)", url: PANAYAM_GUIDE }],
  "debt-free-kit": [
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
    { label: "Open Panayam Book", url: PANAYAM_BOOK },
    { label: "Panayam Book: how to open (guide)", url: PANAYAM_GUIDE },
  ],
  "trade-diary": [{ label: "Open Trade Diary", url: TRADE_DIARY }, { label: "How to open (guide)", url: TRADE_GUIDE }],
  "subscription-check": [{ label: "Open Subscription Check", url: SUBSCRIPTION_CHECK }, { label: "How to open (guide)", url: SUBSCRIPTION_GUIDE }],
  "abroad-file": [{ label: "Open Abroad File", url: ABROAD_FILE }, { label: "How to open (guide)", url: ABROAD_GUIDE }],
  "bridal-date-book": [{ label: "Open Bridal Date Book", url: BRIDAL_DATE_BOOK }, { label: "How to open (guide)", url: BRIDAL_GUIDE }],
  "current-bill-kaaval": [{ label: "Open Current Bill Kaaval", url: BILL_KAAVAL }, { label: "How to open (guide)", url: BILL_KAAVAL_GUIDE }],
  "vehicle-book": [{ label: "Open Vehicle Book", url: VEHICLE_BOOK }, { label: "How to open (guide)", url: VEHICLE_GUIDE }],
  "small-stay-book": [{ label: "Open Small Stay Book", url: SMALL_STAY_BOOK }, { label: "How to open (guide)", url: SMALL_STAY_GUIDE }],
  "savings-challenge": [{ label: "Open 2027 Savings Challenge", url: SAVINGS_CHALLENGE }, { label: "How to open (guide)", url: SAVINGS_GUIDE }],
  "cab-driver-book": [{ label: "Open Cab Driver Earnings Book", url: CAB_DRIVER_BOOK }],
  "free-days": [{ label: "Open Free Days", url: FREE_DAYS }],
  "office-claim-book": [{ label: "Open Office Claim Book", url: OFFICE_CLAIM_BOOK }],
  "medicine-tracker-docs": [
    { label: "Open Medicine & Health Tracker", url: MEDICINE_TRACKER },
    { label: "Open Family Docs Tracker", url: FAMILY_DOCS },
  ],
  "medicine-tracker-money": [
    { label: "Open Medicine & Health Tracker", url: MEDICINE_TRACKER },
    ...PLANNER_FILES,
  ],
  "medicine-tracker-docs-money": [
    { label: "Open Medicine & Health Tracker", url: MEDICINE_TRACKER },
    { label: "Open Family Docs Tracker", url: FAMILY_DOCS },
    ...PLANNER_FILES,
  ],
  "order-book": [{ label: "Open Business Order Book", url: ORDER_BOOK }],
  "order-book-money": [
    { label: "Open Business Order Book", url: ORDER_BOOK },
    ...PLANNER_FILES,
  ],
  "order-book-debt": [
    { label: "Open Business Order Book", url: ORDER_BOOK },
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "order-book-money-debt": [
    { label: "Open Business Order Book", url: ORDER_BOOK },
    ...PLANNER_FILES,
    { label: "Open Debt-Free Tracker", url: DEBT_TRACKER },
  ],
  "family-docs": [{ label: "Open Family Docs Tracker", url: FAMILY_DOCS }],
  "family-docs-money": [
    { label: "Open Family Docs Tracker", url: FAMILY_DOCS },
    ...PLANNER_FILES,
  ],
  "family-docs-yr": [
    { label: "Open Family Docs Tracker", url: FAMILY_DOCS },
    ...YEAR_RESET_FILES,
  ],
  "family-docs-money-yr": [
    { label: "Open Family Docs Tracker", url: FAMILY_DOCS },
    ...PLANNER_FILES,
    ...YEAR_RESET_FILES,
  ],
  "study-prompts": [{ label: "Open AI Study Prompts", url: STUDY_PROMPTS }],
  "study-prompts-att": [
    { label: "Open AI Study Prompts", url: STUDY_PROMPTS },
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
  ],
  "study-prompts-detox": [
    { label: "Open AI Study Prompts", url: STUDY_PROMPTS },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
  ],
  "study-prompts-att-detox": [
    { label: "Open AI Study Prompts", url: STUDY_PROMPTS },
    { label: "Open Attendance & CGPA Tracker", url: COLLEGE_SURVIVAL },
    { label: "Open Digital Detox", url: DIGITAL_DETOX },
  ],
  "gym-tracker": [{ label: "Open Gym Progress Tracker", url: GYM_TRACKER }],
  "gym-tracker-meal": [
    { label: "Open Gym Progress Tracker", url: GYM_TRACKER },
    { label: "Open Budget Meal Planner", url: MEAL_PLANNER },
  ],
  "gym-tracker-yr": [
    { label: "Open Gym Progress Tracker", url: GYM_TRACKER },
    ...YEAR_RESET_FILES,
  ],
  "gym-tracker-meal-yr": [
    { label: "Open Gym Progress Tracker", url: GYM_TRACKER },
    { label: "Open Budget Meal Planner", url: MEAL_PLANNER },
    ...YEAR_RESET_FILES,
  ],
};

export function driveDirectDownloadUrl(shareUrl) {
  if (shareUrl.includes("/drive/folders/")) {
    return shareUrl;
  }
  const match = shareUrl.match(/\/d\/([^/]+)/);
  const fileId = match ? match[1] : null;
  return fileId ? `https://drive.google.com/uc?export=download&id=${fileId}` : shareUrl;
}

// The order includes Debt-Free Tracker (new or classic) but not Panayam Book: it can get Panayam Book at the owner price.
export const ownsDebtTrackerOnly = (productId) => {
  const urls = (PRODUCT_FILES[productId] || []).map((f) => f.url);
  return urls.some((u) => /^\/debt-free-tracker-(v2-)?app-/.test(u)) && !urls.includes(PANAYAM_BOOK);
};
const ownerOffer = (productId, paymentId) => ownsDebtTrackerOnly(productId)
  ? { text: "Have gold loans too? Get Panayam Book for ₹79 with this order", url: "/panayam-book.html?own=" + encodeURIComponent(paymentId) + "#owner" }
  : null;

export const filesFor = (productId) => (PRODUCT_FILES[productId] || []).map((f) => ({ label: f.label, url: driveDirectDownloadUrl(f.url) }));

// Email the buyer their files and note it on the Razorpay payment (emailed_at / emailed_to), so the webhook
// backup and "Email me again" know what happened. force = send even if it was sent before.
// A gift's recipient email (once). Returns the address it went to, or null.
async function deliverGift(paymentId, notes, productId) {
  if (!notes.gift_to || notes.gift_sent_at || !validEmail(notes.gift_to)) return null;
  let g = {};
  try { g = JSON.parse(notes.gift_note || "{}"); } catch (e) {}
  await sendGiftEmail({ to: notes.gift_to, toName: g.n, fromName: g.f, message: g.m, productName: PRODUCT_NAMES[productId], files: filesFor(productId), paymentId });
  notes.gift_sent_at = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
  return notes.gift_to;
}

export async function deliverByEmail(instance, paymentId, { force = false, to = null, mark = null } = {}) {
  if (!mailReady()) return { sent: false, reason: "not-configured" };
  const p = await instance.payments.fetch(paymentId);
  if (!["captured", "authorized"].includes(p.status)) return { sent: false, reason: "not-paid" };
  const notes = { ...(p.notes || {}) };
  const productId = notes.product;
  if (!productId || !PRODUCT_FILES[productId]) return { sent: false, reason: "unknown-product" };
  // the gift goes out once, even when the buyer's own email was already sent
  let gifted = null;
  try { gifted = await deliverGift(paymentId, notes, productId); } catch (e) { console.error("Gift email failed:", e && (e.message || e)); }
  if (!force && notes.emailed_at) {
    if (gifted) { try { await instance.payments.edit(paymentId, { notes }); } catch (e) {} }
    return { sent: false, reason: "already", to: notes.emailed_to, gift: notes.gift_sent_at ? notes.gift_to : null };
  }
  const email = [to, notes.email, p.email].find((e) => validEmail(e));
  if (!email) {
    if (gifted) { try { await instance.payments.edit(paymentId, { notes }); } catch (e) {} }
    return { sent: false, reason: "no-email", gift: gifted };
  }
  await sendFilesEmail({ to: email, productName: PRODUCT_NAMES[productId], files: filesFor(productId), paymentId, giftTo: notes.gift_to || null, offer: ownerOffer(productId, paymentId) });
  notes.emailed_at = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
  notes.emailed_to = email.slice(0, 120);
  if (mark) Object.assign(notes, mark);
  try { await instance.payments.edit(paymentId, { notes }); } catch (e) { console.error("Could not note the email on the payment:", e && (e.error || e.message)); }
  return { sent: true, to: email, gift: notes.gift_sent_at ? notes.gift_to : null };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body || {};

  if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
    return res.status(400).json({ error: "Missing payment details" });
  }

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    console.error("Payment signature verification failed for order:", razorpay_order_id);
    return res.status(400).json({ error: "Payment verification failed" });
  }

  const instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  try {
    const order = await instance.orders.fetch(razorpay_order_id);
    const productId = order.notes?.product;

    if (!productId || !PRODUCT_FILES[productId]) {
      console.error("Unknown product on verified order:", razorpay_order_id);
      return res.status(400).json({ error: "Unknown product for this order" });
    }

    const files = PRODUCT_FILES[productId].map((f) => ({
      label: f.label,
      url: driveDirectDownloadUrl(f.url),
    }));

    // Email the files too (from your Gmail), so the buyer has them even after closing this page.
    let email = { sent: false };
    // (at most 7 seconds, so a slow Gmail never holds up the download screen; the webhook backup sends it then)
    try {
      email = await Promise.race([
        deliverByEmail(instance, razorpay_payment_id),
        new Promise((r) => setTimeout(() => r({ sent: false, reason: "slow" }), 7000)),
      ]);
    } catch (e) { console.error("Email failed:", e && (e.message || e)); email = { sent: false, reason: "error" }; }

    return res.status(200).json({
      productName: PRODUCT_NAMES[productId],
      files,
      emailed: !!email.sent || email.reason === "already",
      emailedTo: email.to ? maskEmail(email.to) : null,
      giftedTo: email.gift ? maskEmail(email.gift) : null,
      emailReady: mailReady(),
    });
  } catch (err) {
    console.error("Order fetch failed:", err);
    return res.status(500).json({ error: "Could not verify order" });
  }
}
