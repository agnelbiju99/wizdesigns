/* Wiz Designs shared script — used by the homepage and product pages.
   (combo-all-4.html keeps its own copy of this logic inline.)
   Any <button class="buy" data-product data-name data-amount> starts a Razorpay checkout. */

// Product pages keep every image except their own mockups out of the HTML (data-shot / data-srcset),
// so Pinterest's link preview and product tags only offer the mockups. Load them here, first thing.
document.querySelectorAll("source[data-srcset]").forEach((s) => { s.srcset = s.dataset.srcset; });
document.querySelectorAll("img[data-shot]").forEach((img) => { img.src = img.dataset.shot; });

// ---------- Where the buyer came from (reel links) ----------
// A short link like /note500 (vercel.json) opens a page with ?src=last500note. The tag is kept on this
// device for 7 days and sent with each order, so the Razorpay order notes show source: last500note.
// It never changes the price or what is delivered. No tag, or storage blocked: checkout works as before.
const SOURCE_DAYS = 7;
let pageSource = "";
function cleanSource(v) { v = String(v || "").trim().toLowerCase(); return /^[a-z0-9][a-z0-9_-]{0,31}$/.test(v) ? v : ""; }
try {
  const u = new URL(location.href);
  const s = cleanSource(u.searchParams.get("src"));
  if (s) {
    pageSource = s;
    try { localStorage.setItem("wizSrc", JSON.stringify({ s, at: Date.now() })); } catch (e) {}
    u.searchParams.delete("src");   // a shared copy of this page's address won't carry the tag
    try { history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (e) {}
  }
} catch (e) {}
function buyerSource() {
  if (pageSource) return pageSource;
  try {
    const v = JSON.parse(localStorage.getItem("wizSrc") || "null");
    if (v && Date.now() - Number(v.at) < SOURCE_DAYS * 86400000) return cleanSource(v.s);
  } catch (e) {}
  return "";
}

// ---------- Scheduled price change: 4 Dec 2026, 12:00 AM IST ----------
// The ₹749-bundle prices are back as a sale until 3 Dec, 11:59 PM IST (first switch was 4 Nov).
// Before this moment those prices show; from it, every price on the page switches
// to the new one. The server (api/create-order.js) switches what it charges at the same moment.
const PRICE_CHANGE_AT = Date.parse("2026-12-03T18:30:00Z");
// From 1 Jan 2027 the Complete Bundle is ₹749 again (₹798 with the planner) until the 1 Feb prices, so ₹749 / ₹798 and
// 74900 / 79800 are no longer switched; its "save" amount is today's guides (₹1,796) minus ₹749 = ₹1,047.
const PRICE_TEXT_AFTER = {
  "998": "1,528", "986": "1,796", "237": "1,047",
  "289": "499", "399": "699", "149": "299",
  "688": "1,198", "298": "598", "139": "649", "119": "419",
  "460": "780", "350": "580", "600": "980", "299": "829"
};
const PRICE_AMOUNT_AFTER = { "28900": "49900", "39900": "69900", "14900": "29900", "99800": "152800" };
const newPricesLive = () => Date.now() >= PRICE_CHANGE_AT;
function newPriceText(t) {
  return t.replace(/₹([\d,]+)/g, (m, v) => (PRICE_TEXT_AFTER[v] ? "₹" + PRICE_TEXT_AFTER[v] : m));
}
if (newPricesLive()) {
  document.querySelectorAll(".price-countdown").forEach((el) => el.remove());
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue.indexOf("₹") !== -1 && !node.parentElement.closest("[data-price-fixed]")) node.nodeValue = newPriceText(node.nodeValue);
  }
  document.querySelectorAll("[data-amount]").forEach((b) => {
    if (PRICE_AMOUNT_AFTER[b.dataset.amount] && !b.closest("[data-price-fixed]")) b.dataset.amount = PRICE_AMOUNT_AFTER[b.dataset.amount];
  });
}

// ---------- Scheduled price change for the planner and all apps: 5 Dec 2026, 12:00 AM IST ----------
// Offer prices run until 4 Dec, 11:59 PM IST. Elements marked data-later / data-amount-later switch to the new
// price at that moment; the countdowns, struck-out "was" prices and "% off" tags (.pre-strike) disappear.
// The server (api/create-order.js) changes what it charges at the same time.
const PLANNER_CHANGE_AT = Date.parse("2026-12-04T18:30:00Z");
const plannerPriceLive = () => Date.now() >= PLANNER_CHANGE_AT;
// shown prices of the apps after the change (for prices built in this script)
const APP_LATER = { "₹64": "₹102", "₹84": "₹134", "₹44": "₹70", "₹46": "₹74", "₹78": "₹125", "₹88": "₹141", "₹89": "₹142", "₹134": "₹214", "₹133": "₹161", "₹122": "₹148", "₹159": "₹185" };
const appPrice = (t) => { const v = plannerPriceLive() && APP_LATER[t] ? APP_LATER[t] : t; return typeof febPriceLive === "function" && febPriceLive() ? febText(v) : v; };
if (plannerPriceLive()) {
  document.querySelectorAll(".offer-countdown, .pre-strike").forEach((el) => el.remove());
  document.querySelectorAll("[data-later]").forEach((el) => { el.textContent = el.dataset.later; });
  document.querySelectorAll("[data-amount-later]").forEach((b) => { b.dataset.amount = b.dataset.amountLater; });
}

// ---------- Sale prices inside fixed-price areas (until 4 Dec 2026, 12:00 AM IST) ----------
// data-sale-text / data-sale-amount show the sale price; data-sale-text-later is used once the planner is ₹166.
if (!newPricesLive()) {
  document.querySelectorAll("[data-sale-text]").forEach((el) => {
    el.textContent = plannerPriceLive() && el.dataset.saleTextLater ? el.dataset.saleTextLater : el.dataset.saleText;
  });
  document.querySelectorAll("[data-sale-amount]").forEach((b) => { b.dataset.amount = b.dataset.saleAmount; });
}

// ---------- New prices from 1 Feb 2027, 12:00 AM IST ----------
// Until 31 Jan, 11:59 PM IST today's prices stay (the New Year offer) and assets/offer.js shows each 1 Feb price
// struck out next to today's price. From 1 Feb every price on the page switches to its 1 Feb price, and the server
// (api/create-order.js FEB_AMOUNTS, the same table in paise) charges it. To cancel the rise, move FEB_CHANGE_AT here
// and in api/create-order.js, and take assets/offer.js off the pages.
//   WIZ_FEB: product id → 1 Feb price (₹).  FEB_TEXT: a price written on the pages today → its 1 Feb price
//   (apps, add-ons, bundles, and the "save" and "just ₹… more" amounts worked out from them).
//   data-feb="₹…" on an element: its exact 1 Feb text (where the same amount means two things).
//   data-feb-fixed: an area whose ₹ amounts are examples, not prices (left as they are).
const FEB_CHANGE_AT = Date.parse("2027-01-31T18:30:00Z");
const febPriceLive = () => Date.now() >= FEB_CHANGE_AT;
const WIZ_FEB = {"zero-to-trader":907, "screener-guide":1271, "chart-setups-bible":544, "price-action-strategies":544, "combo-all-4":2325, "combo-all-4-planner":2415, "money-planner":302, "money-planner-cards":389, "money-planner-debt":389, "money-planner-yr":389, "money-planner-debt-yr":476, "affirmation-cards":256, "combo-zero-screener":998, "combo-price-chart":325, "product-journey":162, "wedding-planner":389, "wedding-planner-money":494, "wedding-planner-debt":476, "wedding-planner-money-debt":581, "year-reset":258, "year-reset-money":363, "year-reset-debt":345, "year-reset-money-debt":450, "debt-tracker":227, "debt-tracker-money":389, "debt-tracker-yr":314, "debt-tracker-money-yr":476, "job-tracker":127, "job-tracker-money":214, "job-tracker-yr":214, "job-tracker-money-yr":301, "job-tracker-offer":198, "job-tracker-money-offer":285, "job-tracker-yr-offer":285, "job-tracker-money-yr-offer":372, "offer-check":127, "offer-check-job":198, "offer-check-money":214, "offer-check-job-money":285, "meal-planner":127, "meal-planner-money":232, "meal-planner-debt":214, "meal-planner-money-debt":319, "digital-detox":127, "digital-detox-yr":214, "digital-detox-money":232, "digital-detox-yr-money":319, "board-exam":87, "board-exam-detox":158, "board-exam-yr":174, "board-exam-detox-yr":245, "college-survival":127, "college-survival-detox":198, "college-survival-job":198, "college-survival-money":232, "college-survival-detox-job":269, "college-survival-detox-money":303, "college-survival-job-money":303, "college-survival-detox-job-money":374, "college-survival-detox-job-budget":336, "student-budget":127, "neet-tracker":185, "neet-tracker-prompts":256, "neet-tracker-detox":256, "neet-tracker-prompts-detox":327, "student-budget-att":198, "student-budget-meal":198, "student-budget-att-meal":269, "psc-exam":120, "psc-exam-prompts":191, "psc-exam-budget":191, "psc-exam-prompts-budget":262, "ats-kit":67, "ats-kit-interview":247, "ats-kit-job":138, "ats-kit-interview-job":318, "interview-guide":245, "interview-guide-job":316, "interview-guide-money":350, "interview-guide-job-money":421, "house-tracker":158, "house-tracker-money":263, "house-tracker-debt":245, "house-tracker-money-debt":350, "medicine-tracker":156, "solo-travel":140, "my-day":144, "baby-day-log":144, "gulf-family-money":153, "challenge-tracker":135, "period-diary":80, "panayam-book":160, "trade-diary":160, "subscription-check":67, "abroad-file":160, "bridal-date-book":135, "current-bill-kaaval":80, "vehicle-book":98, "small-stay-book":98, "savings-challenge":160, "cab-driver-book":160, "free-days":160, "office-claim-book":160, "debt-free-kit":307, "panayam-book-owner":144, "medicine-tracker-docs":243, "medicine-tracker-money":261, "medicine-tracker-docs-money":348, "order-book":244, "order-book-money":349, "order-book-debt":331, "order-book-money-debt":436, "family-docs":227, "family-docs-money":332, "family-docs-yr":314, "family-docs-money-yr":419, "study-prompts":227, "study-prompts-att":298, "study-prompts-detox":298, "study-prompts-att-detox":369, "gym-tracker":244, "gym-tracker-meal":315, "gym-tracker-yr":331, "gym-tracker-meal-yr":402, "combo-all-4-offer":1771};
const FEB_TEXT = {"37":67, "39":71, "44":80, "48":87, "49":90, "54":98, "58":105, "66":120, "70":127, "74":135, "77":140, "79":144, "84":153, "86":156, "87":158, "88":160, "89":162, "95":172, "96":174, "99":180, "102":185, "125":227, "134":244, "135":245, "141":256, "142":258, "166":302, "169":307, "179":325, "185":336, "213":387, "214":389, "267":485, "299":544, "305":554, "419":763, "499":907, "517":941, "549":998, "580":1054, "598":1088, "649":1180, "699":1271, "780":1418, "974":1771, "980":1781, "1198":2178, "1279":2325, "1328":2415, "1796":3266, "749":2325, "798":2415, "1047":941};
function febText(t) {
  return t.replace(/₹(\s?)(\d[\d,]*\d|\d)/g, (m, sp, v) => { const n = FEB_TEXT[v.replace(/,/g, "")]; return n ? "₹" + sp + n.toLocaleString("en-IN") : m; });
}
window.WIZ_FEB = WIZ_FEB; window.WIZ_FEB_TEXT = FEB_TEXT; window.WIZ_FEB_AT = FEB_CHANGE_AT;
// Planner-buyer bundle offer: only while it is cheaper than the regular bundle. The bundle is ₹749 in January 2027
// (the offer would be ₹974), so it is off until the 1 Feb prices (offer ₹1,771, bundle ₹2,325).
const bundleOfferLive = () => febPriceLive();
if (febPriceLive()) {
  document.querySelectorAll("[data-feb]").forEach((el) => { el.textContent = el.dataset.feb; });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue.indexOf("₹") !== -1 && !node.parentElement.closest("[data-feb], [data-feb-fixed], script, style")) node.nodeValue = febText(node.nodeValue);
  }
  document.querySelectorAll("[data-product][data-amount]").forEach((b) => { if (WIZ_FEB[b.dataset.product]) b.dataset.amount = WIZ_FEB[b.dataset.product] * 100; });
}

// ============ SETTINGS — EDIT THIS ============
// Your WhatsApp Business number with country code, digits only. Example: "919876543210"
// While this is empty, all WhatsApp buttons stay hidden.
const WHATSAPP_NUMBER = "918301070364";
// ===============================================

function waLink(msg) {
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
}

document.querySelectorAll(".js-wa, .js-wa-hint").forEach((el) => {
  if (!WHATSAPP_NUMBER) { el.style.display = "none"; return; }
  if (el.classList.contains("js-wa")) {
    el.href = waLink(el.dataset.msg || "Hi!");
    el.target = "_blank";
    el.rel = "noopener";
    el.addEventListener("click", () => {
      if (typeof fbq === "function") fbq("track", "Contact");
    });
  }
});

// ---------- Checkout ----------
let currentRzp = null;

function openCheckoutSafely(rzp) {
  currentRzp = rzp;
  // Push a history entry so the phone's back button closes the checkout
  // instead of leaving the page.
  history.pushState({ wizCheckoutOpen: true }, "", location.href);
  rzp.open();
}

// Remove the extra history entry once checkout closes by any other means,
// so the next back press works normally.
function clearCheckoutHistory() {
  if (history.state && history.state.wizCheckoutOpen) history.back();
}

window.addEventListener("popstate", function () {
  if (currentRzp) {
    const rzp = currentRzp;
    currentRzp = null;
    try { rzp.close(); } catch (e) {}
  }
});

function setStatus(msg) {
  const el = document.getElementById("status-message");
  if (!el) return;
  el.textContent = msg;
  if (msg) el.scrollIntoView({ block: "center" });
}

function startCheckout(btn) {
  const productId = btn.dataset.product;
  const productName = btn.dataset.name;
  const amountRupees = parseInt(btn.dataset.amount, 10) / 100;

  if (typeof fbq === "function") {
    fbq("track", "InitiateCheckout", {
      content_ids: [productId], content_name: productName, content_type: "product",
      value: amountRupees, currency: "INR", num_items: 1
    });
  }

  if (typeof Razorpay === "undefined") {
    setStatus("Payment page is still loading — please tap the button again in a second.");
    return;
  }

  askEmail().then((email) => {
  if (!email) return;   // closed the email box
  btn.disabled = true;
  const originalText = btn.textContent;
  btn.textContent = "Opening checkout...";
  setStatus("");

  fetch("/api/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, email, gift: pendingGift || undefined, offerPaymentId: btn.dataset.offer || undefined, coupon: btn.dataset.coupon || undefined, source: buyerSource() || undefined }),
  })
    .then((orderRes) => {
      // an offer that needs an earlier order: show the server's reason (e.g. the Order ID isn't valid)
      if (!orderRes.ok && btn.dataset.offer) return orderRes.json().catch(() => ({})).then((j) => { throw new Error(j.error || "Could not start checkout. Please try again."); });
      if (!orderRes.ok) throw new Error("Could not start checkout. Please try again.");
      return orderRes.json();
    })
    .then((order) => {
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: "INR",
        name: "Wiz Designs",
        description: productName,
        order_id: order.orderId,
        handler: async function (response) {
          currentRzp = null;
          clearCheckoutHistory();
          setStatus("Payment received — verifying...");
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (!verifyRes.ok) throw new Error("Could not verify payment.");
            const result = await verifyRes.json();

            if (typeof fbq === "function") {
              fbq("track", "Purchase", {
                value: amountRupees,
                currency: "INR",
                content_name: productName,
                content_ids: [productId],
                content_type: "product",
              }, { eventID: response.razorpay_payment_id });
            }

            setStatus("");
            showDownloadLink(result.productName, result.files, response.razorpay_payment_id, productId, response, result);
          } catch (err) {
            setStatus(
              "Payment succeeded but we couldn't fetch your download link automatically. " +
              (WHATSAPP_NUMBER
                ? "Please WhatsApp us your payment ID (" + response.razorpay_payment_id + ") and we'll send it right away."
                : "Please DM us your payment ID (" + response.razorpay_payment_id + ") on Instagram @agnel_biju and we'll send it right away.")
            );
          }
        },
        modal: {
          ondismiss: function () {
            btn.disabled = false;
            btn.textContent = originalText;
            if (currentRzp) { currentRzp = null; clearCheckoutHistory(); }
            showCheckoutHelp(btn);
          },
        },
        prefill: { email },
        theme: { color: "#00C9A7" },
      };

      const rzp = new Razorpay(options);
      rzp.on("payment.failed", function () {
        setStatus("Payment didn't go through. No money was taken — please try again, or try a different UPI app.");
        btn.disabled = false;
        btn.textContent = originalText;
      });

      openCheckoutSafely(rzp);
      btn.disabled = false;
      btn.textContent = originalText;
    })
    .catch((err) => {
      setStatus(err.message || "Something went wrong. Please try again.");
      btn.disabled = false;
      btn.textContent = originalText;
    });
  });
}

document.querySelectorAll("button[data-product]").forEach((btn) => {
  btn.addEventListener("click", () => startCheckout(btn));
});

// Extra Buy buttons (final section + sticky bar) all trigger the main one.
// ---------- Closed-checkout help prompt ----------
// Shown when someone closes the Razorpay window without paying: offers WhatsApp help or a retry.
// Appears at most once per page visit so it never nags.
let checkoutHelpShown = false;
function showCheckoutHelp(btn) {
  if (checkoutHelpShown) return;
  checkoutHelpShown = true;
  const name = btn.dataset.name;
  const price = "₹" + parseInt(btn.dataset.amount, 10) / 100;
  let box = document.getElementById("checkout-help");
  if (!box) {
    box = document.createElement("div");
    box.className = "checkout-help";
    box.id = "checkout-help";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Need help with your payment?");
    box.innerHTML =
      '<div class="ch-card">' +
        '<button class="ch-x" aria-label="Close">&times;</button>' +
        "<h3>Didn't go through, or still deciding?</h3>" +
        "<p>No money was taken. If your UPI app didn't open or you have a question, message me on WhatsApp — I'll help you finish, or you can pay by direct UPI.</p>" +
        '<div class="ch-actions">' +
          '<a class="ch-wa" target="_blank" rel="noopener">Chat on WhatsApp</a>' +
          '<button class="ch-retry">Try again</button>' +
        "</div>" +
        '<span class="ch-note">Tap Try again to reopen the secure payment window.</span>' +
      "</div>";
    document.body.appendChild(box);
    box.querySelector(".ch-x").addEventListener("click", () => box.classList.remove("open"));
  }
  const wa = box.querySelector(".ch-wa");
  if (WHATSAPP_NUMBER) {
    wa.href = waLink("Hi! I was buying " + name + " (" + price + ") on your website but didn't finish. Can you help?");
    wa.onclick = () => {
      if (typeof fbq === "function") fbq("track", "Contact", { content_name: name });
      box.classList.remove("open");
    };
  } else {
    wa.style.display = "none";
  }
  box.querySelector(".ch-retry").onclick = () => {
    box.classList.remove("open");
    btn.click();
  };
  document.getElementById("buy-toast") && document.getElementById("buy-toast").classList.remove("show");
  box.classList.add("open");
  if (typeof fbq === "function") fbq("trackCustom", "CheckoutClosed", { content_name: name, value: parseInt(btn.dataset.amount, 10) / 100, currency: "INR" });
}

const mainBuyBtn = document.getElementById("buy-btn");
// "Send it as a gift" under the main buy button: same checkout, with the gift part of the email box open.
if (mainBuyBtn && !mainBuyBtn.dataset.offer) {
  const g = document.createElement("button");
  g.type = "button"; g.className = "gift-link";
  g.textContent = Date.now() < Date.parse("2026-12-31T18:30:00Z") ? "🎁 Send it as a Christmas gift"
    : Date.now() < Date.parse("2027-01-31T18:30:00Z") ? "🎁 Send it as a New Year gift" : "🎁 Send it as a gift";
  g.addEventListener("click", () => { giftMode = true; mainBuyBtn.click(); if (typeof fbq === "function") fbq("trackCustom", "GiftStart", { content_name: mainBuyBtn.dataset.name }); });
  mainBuyBtn.after(g);
}
document.querySelectorAll(".js-buy-proxy").forEach((b) => {
  b.addEventListener("click", () => mainBuyBtn && mainBuyBtn.click());
});

// Checkout only opens by itself for links that ask for it: page.html?buy=1
if (mainBuyBtn && new URLSearchParams(location.search).get("buy") === "1") {
  window.addEventListener("load", () => setTimeout(() => mainBuyBtn.click(), 600));
}

function showDownloadLink(productName, files, paymentId, productId, payment, result) {
  document.getElementById("success-product-name").textContent = productName + " is ready!";

  const container = document.getElementById("success-download-links");
  container.innerHTML = files
    .map(
      (f) =>
        '<a href="' + f.url + '" target="_blank" rel="noopener" class="download-btn">Download: ' + f.label + "</a>"
    )
    .join("");

  const successWa = document.getElementById("success-wa");
  if (WHATSAPP_NUMBER && successWa) {
    successWa.href = waLink("Hi! I bought " + productName + " (payment ID " + paymentId + ") and need help with my order.");
  }

  // Thank-you offer for planner buyers: the bundle at ₹974 for 48 hours (checked on the server).
  const old = document.getElementById("offer-box");
  if (old) old.remove();
  // The thank-you offer is paused while the regular bundle is ₹749 (January 2027: cheaper than the ₹974 offer).
  // It comes back with the 1 Feb prices (₹1,771 instead of ₹2,325).
  if ((productId === "money-planner" || productId === "money-planner-cards" || productId === "money-planner-debt" || productId === "money-planner-yr" || productId === "money-planner-debt-yr") && bundleOfferLive()) {
    const box = document.createElement("div");
    box.className = "offer-box";
    box.id = "offer-box";
    box.innerHTML =
      '<div class="ob-top">Thank-you offer · next 48 hours</div>' +
      '<div class="ob-title">All 4 trading guides for <b>' + febText("₹974") + '</b> <s>' + febText("₹1,279") + '</s></div>' +
      '<p class="ob-text">From Zero to Trader, NSE Screener Guide, Chart Setups Bible and Price Action Strategies — only for planner buyers.</p>' +
      '<a class="ob-btn" href="/bundle-offer.html?p=' + encodeURIComponent(paymentId) + '" target="_blank" rel="noopener">See the offer →</a>';
    document.querySelector("#success-overlay .success-box").insertBefore(box, document.querySelector("#success-overlay .close-note").nextSibling);
    if (typeof fbq === "function") fbq("trackCustom", "OfferShown", { content_name: "Planner buyer bundle offer" });
  }

  if (payment) addMailBox(payment, result || {});
  if (payment) addReviewBox(productName, payment);

  document.getElementById("success-overlay").classList.add("open");

  if (files.length === 1) {
    window.open(files[0].url, "_blank", "noopener");
  }
}

// ---------- Review box on the thank-you screen ----------
// Stars + a short review, saved by /api/review onto the buyer's own Razorpay payment (verified purchases only).
// The buyer chooses whether it may be shown on the website; you pick which ones to use.
function addReviewBox(productName, payment) {
  const old = document.getElementById("review-box");
  if (old) old.remove();
  const short = productName.split(" + ")[0];
  const box = document.createElement("div");
  box.className = "review-box";
  box.id = "review-box";
  box.innerHTML =
    '<div class="rv-title">How do you like the ' + short.replace(/[<>&]/g, "") + '?</div>' +
    '<p class="rv-sub">Try it first, then leave a quick rating. It helps other buyers.</p>' +
    '<div class="rv-stars" role="radiogroup" aria-label="Your rating">' +
    [1, 2, 3, 4, 5].map((n) => '<button type="button" role="radio" aria-checked="false" aria-label="' + n + ' star' + (n > 1 ? "s" : "") + '" data-n="' + n + '">★</button>').join("") +
    "</div>" +
    '<div class="rv-more" hidden>' +
    '<textarea id="rv-text" maxlength="250" rows="3" placeholder="What did you like? What could be better?"></textarea>' +
    '<input id="rv-name" maxlength="60" placeholder="Your first name and place (optional), e.g. Anu, Kochi" />' +
    '<label class="rv-ok"><input type="checkbox" id="rv-ok" /> You can show my review on the website</label>' +
    '<button type="button" class="rv-send">Send review</button>' +
    '<p class="rv-msg" role="status"></p>' +
    "</div>";
  document.querySelector("#success-overlay .success-box").insertBefore(box, document.querySelector("#success-overlay .close-note").nextSibling);

  let stars = 0;
  const btns = box.querySelectorAll(".rv-stars button");
  btns.forEach((b) => b.addEventListener("click", () => {
    stars = +b.dataset.n;
    btns.forEach((x) => { const on = +x.dataset.n <= stars; x.classList.toggle("on", on); x.setAttribute("aria-checked", String(+x.dataset.n === stars)); });
    box.querySelector(".rv-more").hidden = false;
  }));

  const send = box.querySelector(".rv-send"), msg = box.querySelector(".rv-msg");
  send.addEventListener("click", async () => {
    if (!stars) { msg.textContent = "Tap the stars first."; return; }
    send.disabled = true; msg.textContent = "Sending…";
    try {
      const r = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_payment_id: payment.razorpay_payment_id,
          razorpay_order_id: payment.razorpay_order_id,
          razorpay_signature: payment.razorpay_signature,
          rating: stars,
          text: document.getElementById("rv-text").value,
          name: document.getElementById("rv-name").value,
          ok: document.getElementById("rv-ok").checked,
        }),
      });
      if (!r.ok) throw new Error("save failed");
      box.innerHTML = '<div class="rv-title">Thank you</div><p class="rv-sub">Your review was sent to Agnel.</p>';
      if (typeof fbq === "function") fbq("trackCustom", "ReviewSent", { value: stars });
    } catch (e) {
      send.disabled = false;
      msg.textContent = "Couldn't send it. Please try again in a minute.";
    }
  });
}

// ---------- Ask for the buyer's email before checkout ----------
// The files are emailed after payment, so we ask once (remembered on this phone) and fill it into Razorpay.
const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;
// Gift: "Send it as a gift" opens the email box with the gift part on; the details go with the order.
let giftMode = false, pendingGift = null;
function askEmail() {
  return new Promise((resolve) => {
    let saved = "";
    try { saved = localStorage.getItem("wizEmail") || ""; } catch (e) {}
    let ov = document.getElementById("email-sheet");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "email-sheet"; ov.className = "email-sheet";
      ov.innerHTML =
        '<form class="es-box" novalidate role="dialog" aria-modal="true" aria-labelledby="es-title">' +
        '<button type="button" class="es-x" aria-label="Close">&times;</button>' +
        '<h3 id="es-title">Where should we send your files?</h3>' +
        '<p class="es-sub">We email your download links right after payment, so you never lose them.</p>' +
        '<input type="email" id="es-email" name="email" autocomplete="email" inputmode="email" placeholder="you@gmail.com" required />' +
        '<label class="es-gift"><input type="checkbox" id="es-gift-on" /> <span>🎁 This is a gift: send it to someone</span></label>' +
        '<div class="es-giftbox" hidden>' +
        '<label class="es-l" for="es-g-name">Their name</label><input type="text" id="es-g-name" maxlength="40" autocomplete="off" placeholder="e.g. Amma" />' +
        '<label class="es-l" for="es-g-to">Their email: we send the app here</label><input type="email" id="es-g-to" maxlength="120" autocomplete="off" inputmode="email" placeholder="them@gmail.com" />' +
        '<label class="es-l" for="es-g-from">From: your name, shown on the gift</label><input type="text" id="es-g-from" maxlength="40" autocomplete="name" placeholder="Your name" />' +
        '<label class="es-l" for="es-g-msg">Your message (optional)</label><textarea id="es-g-msg" maxlength="140" rows="2" placeholder="' + (Date.now() < Date.parse("2026-12-31T18:30:00Z") ? "Merry Christmas! 🎄" : Date.now() < Date.parse("2027-01-31T18:30:00Z") ? "Happy New Year! ✨" : "Enjoy this little gift 💛") + '"></textarea>' +
        "</div>" +
        '<p class="es-err" role="alert"></p>' +
        '<button type="submit" class="es-go">Continue to payment</button>' +
        '<p class="es-note">Only used to send your files. No spam.</p>' +
        "</form>";
      document.body.appendChild(ov);
    }
    const form = ov.querySelector("form"), input = ov.querySelector("#es-email"), err = ov.querySelector(".es-err");
    input.value = saved; err.textContent = "";
    const gOn = ov.querySelector("#es-gift-on"), gBox = ov.querySelector(".es-giftbox");
    const setGift = (on) => {
      gOn.checked = on; gBox.hidden = !on;
      ov.querySelector("#es-title").textContent = on ? "Send it as a gift 🎁" : "Where should we send your files?";
      ov.querySelector(".es-sub").textContent = on ? "Your email gets the receipt and your own copy. We email the app to them with your message right after payment." : "We email your download links right after payment, so you never lose them.";
      input.placeholder = on ? "Your email (for your copy)" : "you@gmail.com";
    };
    gOn.onchange = () => { setGift(gOn.checked); if (gOn.checked) setTimeout(() => ov.querySelector(input.value ? "#es-g-name" : "#es-email").focus(), 50); };
    try { const f = ov.querySelector("#es-g-from"); if (!f.value) f.value = localStorage.getItem("wizGiftFrom") || ""; } catch (x) {}
    setGift(!!giftMode); giftMode = false; pendingGift = null;
    const done = (val) => {
      ov.classList.remove("open"); document.body.classList.remove("modal-open");
      form.onsubmit = null; ov.onclick = null; ov.querySelector(".es-x").onclick = null;
      resolve(val);
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const v = input.value.trim().toLowerCase();
      if (!EMAIL_RE.test(v)) { err.textContent = "Please type a full email, like name@gmail.com"; input.focus(); return; }
      if (gOn.checked) {
        const to = ov.querySelector("#es-g-to").value.trim().toLowerCase();
        if (!EMAIL_RE.test(to)) { err.textContent = "Type their full email, so we can send them the app"; ov.querySelector("#es-g-to").focus(); return; }
        if (to === v) { err.textContent = "Their email is the same as yours. Type their email for the gift."; ov.querySelector("#es-g-to").focus(); return; }
        pendingGift = { to, name: ov.querySelector("#es-g-name").value.trim(), from: ov.querySelector("#es-g-from").value.trim(), msg: ov.querySelector("#es-g-msg").value.trim() };
        try { localStorage.setItem("wizGiftFrom", pendingGift.from); } catch (x) {}
      }
      try { localStorage.setItem("wizEmail", v); } catch (x) {}
      done(v);
    };
    ov.querySelector(".es-x").onclick = () => done(null);
    ov.onclick = (e) => { if (e.target === ov) done(null); };
    ov.classList.add("open"); document.body.classList.add("modal-open");
    setTimeout(() => { if (!saved) input.focus(); }, 250);
  });
}

// ---------- Thank-you screen: "We've emailed your files" + Email me again ----------
function addMailBox(payment, result) {
  const box = document.getElementById("success-mail");
  if (!box) return;
  if (!result.emailReady) { box.hidden = true; return; }
  const dl = document.getElementById("success-download-links");
  if (dl && dl.nextElementSibling !== box) dl.after(box);   // right under the download buttons
  box.hidden = false;
  const render = (msg, sentTo) => {
    box.innerHTML =
      (sentTo ? '<p class="sm-ok">Sent to <b></b>. Check your inbox (and Spam).</p>' : '<p class="sm-ok">' + msg + "</p>") +
      '<div class="sm-row"><button type="button" class="sm-again">Email me again</button><button type="button" class="sm-other">Use a different email</button></div>' +
      '<form class="sm-form" hidden><input type="email" autocomplete="email" inputmode="email" placeholder="you@gmail.com" /><button type="submit">Send</button></form>' +
      '<p class="sm-msg" role="status"></p>';
    if (sentTo) box.querySelector(".sm-ok b").textContent = sentTo;
    const msg2 = box.querySelector(".sm-msg"), form = box.querySelector(".sm-form");
    const send = async (email) => {
      msg2.textContent = "Sending…";
      try {
        const r = await fetch("/api/resend-files", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ razorpay_payment_id: payment.razorpay_payment_id, razorpay_order_id: payment.razorpay_order_id, razorpay_signature: payment.razorpay_signature, email: email || undefined }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { msg2.textContent = j.error || "Couldn't send it. Please try again."; return; }
        if (email) { try { localStorage.setItem("wizEmail", email); } catch (e) {} }
        render("", j.to);
        box.querySelector(".sm-msg").textContent = "Sent again.";
      } catch (e) { msg2.textContent = "Couldn't send it. Please check your connection."; }
    };
    box.querySelector(".sm-again").onclick = () => send(null);
    box.querySelector(".sm-other").onclick = () => { form.hidden = false; form.querySelector("input").focus(); };
    form.onsubmit = (e) => { e.preventDefault(); const v = form.querySelector("input").value.trim().toLowerCase(); if (!EMAIL_RE.test(v)) { msg2.textContent = "Please type a full email, like name@gmail.com"; return; } send(v); };
  };
  if (result.emailed && result.emailedTo) render("", result.emailedTo);
  else render("We'll also email your files. Tap below if it hasn't arrived in a minute.", null);
  if (result.giftedTo) {
    const g = document.createElement("p"); g.className = "sm-gift";
    g.textContent = "🎁 Your gift was emailed to " + result.giftedTo + ", with your message.";
    box.prepend(g);
  }
}

function closeSuccessModal() {
  document.getElementById("success-overlay").classList.remove("open");
}

// ---------- Sticky buy bar ----------
const stickyBar = document.getElementById("sticky-bar");
const buyBox = document.getElementById("buy-box");
// "Buy now" right under the price at the top, so visitors from a reel don't have to scroll 3 screens
// to find a button. It scrolls to the buy box, where the add-ons are.
let heroBuy = null;
const titlePrice = buyBox && document.querySelector(".title-price");
if (titlePrice) {
  heroBuy = document.createElement("a");
  heroBuy.className = "hero-buy";
  heroBuy.href = "#buy-box";
  heroBuy.innerHTML = 'Buy now <span aria-hidden="true">↓</span>';
  titlePrice.insertAdjacentElement("afterend", heroBuy);
  heroBuy.addEventListener("click", (ev) => {
    ev.preventDefault();
    const r = buyBox.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top - Math.max(16, (window.innerHeight - Math.min(r.height, window.innerHeight)) / 3), behavior: "smooth" });
    if (typeof fbq === "function") try { fbq("trackCustom", "HeroBuyTap"); } catch (e) {}
  });
}
if (stickyBar && buyBox && "IntersectionObserver" in window) {
  // The bar shows once the top of the page (the Buy now button, or the title) has scrolled away,
  // and hides while the buy box itself is on screen.
  const top = heroBuy || document.querySelector("h1");
  let pastTop = false, boxOn = false;
  const update = () => { const on = pastTop && !boxOn; stickyBar.classList.toggle("show", on); document.body.classList.toggle("sticky-on", on); };
  new IntersectionObserver((entries) => { boxOn = entries[0].isIntersecting; update(); }).observe(buyBox);
  if (top) new IntersectionObserver((entries) => { const e = entries[0]; pastTop = !e.isIntersecting && e.boundingClientRect.top < 0; update(); }).observe(top);
  else { pastTop = true; update(); }
}

// ---------- Scroll reveal + count-up ----------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function countUp(el) {
  const to = parseInt(el.dataset.to, 10);
  const fmt = (n) => el.dataset.format === "in" ? n.toLocaleString("en-IN") : String(n);
  if (reduceMotion) { el.textContent = fmt(to); return; }
  const start = performance.now(), dur = 1400;
  (function tick(now) {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}

if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll(".count").forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
}

// ---------- Lightbox ----------
let gallery = [], lightboxIndex = 0;

function openGallery(srcs, i) {
  gallery = srcs;
  lightboxIndex = (i + gallery.length) % gallery.length;
  document.getElementById("lightbox-img").src = gallery[lightboxIndex];
  document.getElementById("lightbox-overlay").classList.add("open");
}
function stepLightbox(d) { openGallery(gallery, lightboxIndex + d); }
function closeLightbox() { document.getElementById("lightbox-overlay").classList.remove("open"); }

document.addEventListener("keydown", (e) => {
  const lb = document.getElementById("lightbox-overlay");
  if (!lb || !lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") stepLightbox(-1);
  if (e.key === "ArrowRight") stepLightbox(1);
});

// Any image with class "zoomable" opens on its own.
document.querySelectorAll("img.zoomable").forEach((img) => {
  img.style.cursor = "zoom-in";
  img.addEventListener("click", () => openGallery([img.getAttribute("src")], 0));
});

// ---------- Real app screens: Light / Dark switch, tap to zoom ----------
document.querySelectorAll(".app-shots").forEach((sec) => {
  const tracks = sec.querySelectorAll(".shot-track");
  sec.querySelectorAll(".shot-switch button").forEach((b) => {
    b.addEventListener("click", () => {
      sec.querySelectorAll(".shot-switch button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      tracks.forEach((t) => { t.hidden = t.dataset.set !== b.dataset.set; if (!t.hidden) t.scrollLeft = 0; });
    });
  });
  tracks.forEach((t) => {
    const imgs = Array.from(t.querySelectorAll("img"));
    imgs.forEach((img, i) => img.addEventListener("click", () => openGallery(imgs.map((x) => x.getAttribute("src")), i)));
  });
});

// ---------- Look-inside carousel ----------
const peekTrack = document.getElementById("peek-track");
if (peekTrack) {
  const peekImgs = Array.from(peekTrack.querySelectorAll("img"));
  const peekCount = document.getElementById("peek-count");
  const peekSrcs = peekImgs.map((img) => img.getAttribute("src"));

  const currentPeek = () => {
    const mid = peekTrack.scrollLeft + peekTrack.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    peekTrack.querySelectorAll(".peek").forEach((el, i) => {
      const d = Math.abs(el.offsetLeft - peekTrack.offsetLeft + el.offsetWidth / 2 - mid);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  };

  peekTrack.addEventListener("scroll", () => {
    if (peekCount) peekCount.textContent = (currentPeek() + 1) + " / " + peekImgs.length;
  }, { passive: true });

  document.querySelectorAll(".peek-btn").forEach((b) => {
    b.addEventListener("click", () => {
      const i = Math.min(peekImgs.length - 1, Math.max(0, currentPeek() + parseInt(b.dataset.dir, 10)));
      const el = peekTrack.querySelectorAll(".peek")[i];
      peekTrack.scrollTo({ left: el.offsetLeft - peekTrack.offsetLeft - (peekTrack.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
    });
  });

  peekImgs.forEach((img, i) => img.addEventListener("click", () => openGallery(peekSrcs, i)));
}

// ---------- Instagram reels: load Instagram's player only when the section is near ----------
(function () {
  const reels = document.getElementById("reels");
  if (!reels) return;
  let loaded = false;
  function loadInstagram() {
    if (loaded) return;
    loaded = true;
    const sc = document.createElement("script");
    sc.async = true;
    sc.src = "https://www.instagram.com/embed.js";
    sc.onload = () => { if (window.instgrm) window.instgrm.Embeds.process(); };
    document.body.appendChild(sc);
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { loadInstagram(); io.disconnect(); }
    }, { rootMargin: "600px 0px" });
    io.observe(reels);
  } else {
    loadInstagram();
  }
})();

// ---------- Recent purchase pop-up (real orders only, from /api/recent-orders) ----------
(function () {
  const toast = document.getElementById("buy-toast");
  // No purchase pop-up on the wedding planner page.
  if (!toast || toast.dataset.product === "wedding") return;
  const when = document.getElementById("bt-when");
  // Each pop-up stays 6 seconds, then a 3-second pause before the next one.
  const FIRST_DELAY = 2000, SHOW_FOR = 6000, PAUSE = 3000, GAP = SHOW_FOR + PAUSE, MAX_SHOWN = 6;
  let dismissed = false;
  try { dismissed = sessionStorage.getItem("wizToastClosed") === "1"; } catch (e) {}
  if (dismissed) return;

  function ago(ts) {
    const s = Math.max(60, Math.floor(Date.now() / 1000) - ts);
    const m = Math.floor(s / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
    if (d >= 1) return d === 1 ? "1 day ago" : d + " days ago";
    if (h >= 1) return h === 1 ? "1 hour ago" : h + " hours ago";
    return m === 1 ? "1 minute ago" : m + " minutes ago";
  }

  // Don't pop up over the checkout, a zoomed image or the download screen.
  function busy() {
    return currentRzp || document.querySelector(".lightbox-overlay.open, .success-overlay.open, .checkout-help.open, .nr-card.show");
  }

  document.getElementById("bt-close").addEventListener("click", () => {
    toast.classList.remove("show");
    dismissed = true;
    try { sessionStorage.setItem("wizToastClosed", "1"); } catch (e) {}
  });

  // Fetch right away so the first pop-up can appear exactly FIRST_DELAY after the page opens.
  const pageStart = Date.now();
  const product = toast.dataset.product || "bundle";
  // AI Money Coach Planner pop-up: counted since launch, so it can show the total planners sold.
  const isPlanner = product === "planner" || product === "planner-all";
  fetch("/api/recent-orders" + (product === "bundle" ? "" : "?product=" + encodeURIComponent(product) + (isPlanner ? "&days=365" : "")))
    .then((r) => (r.ok ? r.json() : { purchases: [] }))
    .then((data) => {
      // Real order counts, each shown once there are enough to mean something.
      // AI Money Coach Planner: total planners sold and the 7-day count. Other pages: the 24-hour count.
      const count = document.getElementById("bt-count");
      if (count) {
        const lines = [];
        if (isPlanner) {
          if (data.total >= 10) lines.push(data.total.toLocaleString("en-IN") + " planners sold so far");
          if (data.last7d >= 3) lines.push(data.last7d.toLocaleString("en-IN") + " sold in the last 7 days");
        } else if (data.last24h >= 3) {
          lines.push("" + data.last24h + " orders in the last 24 hours");
        }
        count.textContent = "";
        lines.forEach((t) => { const s = document.createElement("span"); s.textContent = t; s.style.display = "block"; count.appendChild(s); });
        count.hidden = lines.length === 0;
      }
      const list = (data.purchases || []).slice(0, MAX_SHOWN);
      const waited = Date.now() - pageStart;
      list.forEach((ts, i) => {
        setTimeout(() => {
          if (dismissed || busy()) return;
          when.textContent = ago(ts);
          toast.classList.add("show");
          setTimeout(() => toast.classList.remove("show"), SHOW_FOR);
        }, Math.max(0, FIRST_DELAY - waited) + i * GAP);
      });
    })
    .catch(() => {});
})();

// ---------- Live sales badge next to the buy button ----------
// <div class="sales-badge" data-sales="planner-all" data-kind="top"> — filled from real Razorpay orders
// (/api/recent-orders, counted since launch, your own test payments left out). Hidden until the numbers load,
// and stays hidden if they're too small to mean anything.
(function () {
  document.querySelectorAll(".sales-badge[data-sales]").forEach((el) => {
    fetch("/api/recent-orders?product=" + encodeURIComponent(el.dataset.sales) + "&days=365")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !(d.total >= 10)) return;
        const total = d.total.toLocaleString("en-IN");
        const name = el.dataset.noun || "sold";
        if (el.dataset.kind === "sold") {
          el.innerHTML = '<span class="sb-tag">Trending</span><span class="sb-text"><b>' + total + "</b> " + name + (d.last10d >= 3 ? " · <b>" + d.last10d + "</b> in the last 10 days" : "") + "</span>";
        } else if (el.dataset.kind === "live") {
          // live orders in the last 48 hours (falls back to the total when there are fewer than 3)
          el.innerHTML = '<span class="sb-tag">Live orders</span><span class="sb-text">' + (d.last48h >= 3 ? "<b>" + d.last48h + "</b> ordered in the last 48 hours · " : "") + "<b>" + total + "</b> " + name + " so far</span>";
        } else if (el.dataset.kind === "trending" && d.last5d >= 5) {
          el.innerHTML = '<span class="sb-tag">Trending</span><span class="sb-text"><b>' + d.last5d + "</b> sold in the last 5 days · <b>" + total + "</b> " + name + " since launch</span>";
        } else {
          el.innerHTML = '<span class="sb-tag">Top-selling product</span><span class="sb-text"><b>' + total + "</b> " + name + " so far" + (el.dataset.window === "3d" ? (d.last7d >= 3 ? " · <b>" + d.last7d + "</b> in the last 7 days" : "") : (d.last24h >= 3 ? " · <b>" + d.last24h + "</b> in the last 24 hours" : "")) + "</span>";
        }
        el.hidden = false;
      })
      .catch(() => {});
  });
})();

// ---------- Add-on cards: how many people bought this add-on ----------
// <span class="addon-sold" data-addon-sales="debt" data-with="money-planner" data-with-name="the planner"> — every real order
// that includes it (on its own page or as an add-on anywhere), and how many of those added it to data-with.
(function () {
  document.querySelectorAll(".addon-sold[data-addon-sales]").forEach((el) => {
    fetch("/api/recent-orders?product=" + encodeURIComponent(el.dataset.addonSales) + "&days=365")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !(d.total >= 10)) return;
        let withN = 0;
        const pre = el.dataset.with;
        if (pre && d.byProduct) for (const k in d.byProduct) if (k.startsWith(pre + "-")) withN += d.byProduct[k];
        el.innerHTML = '<svg class="icon"><use href="#i-check"/></svg><span><b>' + d.total.toLocaleString("en-IN") + "</b> people bought this" +
          (withN >= 3 ? " · <b>" + withN.toLocaleString("en-IN") + "</b> added it to " + (el.dataset.withName || "this") : "") + "</span>";
        el.hidden = false;
      })
      .catch(() => {});
  });
})();

// ---------- Homepage: live count of real orders ----------
(function () {
  const pill = document.getElementById("orders-pill");
  if (!pill) return;
  fetch("/api/recent-orders?product=all&days=365")
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d || !(d.total >= 50)) return;
      const n = Math.floor(d.total / 10) * 10;   // rounded down: "320+"
      document.getElementById("orders-pill-text").textContent = n.toLocaleString("en-IN") + "+ real orders · " + (d.last7d != null ? d.last7d + " in the last 7 days" : d.last24h + " in the last 24 hours");
      pill.hidden = false;
    })
    .catch(() => {});
})();

// ---------- Swipe a pop-up sideways to close it ----------
// Works on the order pop-up and the new-release card: drag it left or right past 70px and it's dismissed
// (same as tapping ×). A short drag springs back.
function makeSwipeable(el, onDismiss) {
  let x0 = null, dx = 0;
  el.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; dx = 0; el.style.transition = "none"; }, { passive: true });
  el.addEventListener("touchmove", (e) => {
    if (x0 === null) return;
    dx = e.touches[0].clientX - x0;
    el.style.transform = "translateX(" + dx + "px)";
    el.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / 260));
  }, { passive: true });
  el.addEventListener("touchend", () => {
    if (x0 === null) return;
    x0 = null;
    el.style.transition = "transform 0.25s ease, opacity 0.25s ease";
    if (Math.abs(dx) > 70) {
      el.style.transform = "translateX(" + (dx < 0 ? -120 : 120) + "%)"; el.style.opacity = "0";
      setTimeout(() => { el.style.transform = ""; el.style.opacity = ""; el.style.transition = ""; onDismiss(); }, 250);
    } else {
      el.style.transform = ""; el.style.opacity = "";
      setTimeout(() => { el.style.transition = ""; }, 260);
    }
  });
}
(function () {
  const toast = document.getElementById("buy-toast"), x = document.getElementById("bt-close");
  if (toast && x) makeSwipeable(toast, () => x.click());
})();

// ---------- New releases: a small card on product pages ----------
// Shows one newly launched product (never the page you're on) once you've scrolled a bit, when no other
// pop-up is open. Stays 12 seconds; close with × or a swipe. Once per visit.
const NEW_RELEASES = [
  { id: "cab-driver-book", url: "/cab-driver-book.html", name: "Cab Driver Earnings Book", desc: "Your real take-home after commission, fuel and EMI, shift by shift. For cab, auto and bike taxi drivers.", price: "₹88", img: "images/card/cdb-today.jpg" },
  { id: "free-days", url: "/free-days.html", name: "Free Days", desc: "Count days free of smoking, drinks or any habit, and the money you keep. Not medical advice.", price: "₹88", img: "images/card/fdy-today.jpg" },
  { id: "office-claim-book", url: "/office-claim-book.html", name: "Office Claim Book", desc: "Log work costs, make the month's claim, and see what your office still owes you.", price: "₹88", img: "images/card/ocb-today.jpg" },
  { id: "savings-challenge", url: "/savings-challenge.html", name: "2027 Savings Challenge", desc: "Fill a box each time you save: 52 weeks, 100 envelopes, daily or your own goal, with No-Spend January.", price: "₹88", img: "images/card/svc-today.jpg" },
  { id: "debt-free-kit", url: "/debt-free-kit.html", name: "Debt-Free Kit 2027", desc: "Debt-Free Tracker + Panayam Book: every loan, card and gold pledge in one kit.", price: "₹169", img: "images/card/dfk-cover.jpg" },
  { id: "abroad-file", url: "/abroad-file.html", name: "Abroad File", desc: "Study-abroad applications, documents and the education loan EMI in one place.", price: "₹88", img: "images/card/abf-today.jpg" },
  { id: "bridal-date-book", url: "/bridal-date-book.html", name: "Bridal Date Book", desc: "Bookings, leave-home time plan, clash warnings and advances for bridal makeup and mehendi artists.", price: "₹74", img: "images/card/bdb-today.jpg" },
  { id: "current-bill-kaaval", url: "/current-bill-kaaval.html", name: "Current Bill Kaaval", desc: "Know your KSEB bill before it comes: projected bill, the 500-unit line and what each appliance uses.", price: "₹44", img: "images/card/cbk-today.jpg" },
  { id: "vehicle-book", url: "/vehicle-book.html", name: "Vehicle Book", desc: "What your scooter, bike or car really costs: fuel, EMI, service, mileage and insurance dates.", price: "₹54", img: "images/card/vhb-today.jpg" },
  { id: "small-stay-book", url: "/small-stay-book.html", name: "Small Stay Book", desc: "Every room and booking for your homestay in one calendar, with double-booking warnings.", price: "₹54", img: "images/card/ssb-today.jpg" },
  { id: "subscription-check", url: "/subscription-check.html", name: "Subscription Check", desc: "Every subscription, trial and auto-debit in one list, with the yearly cost.", price: "₹37", img: "images/card/sbc-today.jpg" },
  { id: "trade-diary", url: "/trade-diary.html", name: "Trade Diary", desc: "A trading journal with a daily loss limit that tells you when to stop.", price: "₹88", img: "images/card/tdy-today.jpg" },
  { id: "panayam-book", url: "/panayam-book.html", name: "Panayam Book", desc: "Every family gold loan in one place, with the interest and due date.", price: "₹88", img: "images/card/pnb-today.jpg" },
  { id: "period-diary", url: "/period-diary.html", name: "Period Diary", desc: "Log your period in one tap and see when the next one may start.", price: "₹44", img: "images/card/pdy-today.jpg" },
  { id: "challenge-tracker", url: "/challenge-tracker.html", name: "75-Day Challenge Tracker", desc: "Tick off up to 8 daily habits and watch 75 days turn green.", price: "₹74", img: "images/card/ctk-today.jpg" },
  { id: "gulf-family-money", url: "/gulf-family-money.html", name: "Gulf Family Money", desc: "Every rupee sent home from the Gulf, and where it went.", price: "₹84", img: "images/card/gfm-home.jpg" },
  { id: "baby-day-log", url: "/baby-day-log.html", name: "Baby Day Log", desc: "Feeds, sleep and nappies in one tap, for the whole family.", price: "₹79", img: "images/card/bdl-today.jpg" },
  { id: "my-day", url: "/my-day.html", name: "My Day Planner", desc: "Tasks, habits, calendar and lists on one screen. Type many tasks at once.", price: "₹79", img: "images/card/mdy-today.jpg" },
  { id: "solo-travel", url: "/solo-travel.html", name: "Solo Travel Planner", desc: "Your solo trip in one app: plan, bookings, money and I'm safe messages home.", price: "₹77", img: "images/card/mk/solo-travel-1.jpg" },
  { id: "medicine-tracker", url: "/medicine-tracker.html", name: "Medicine & Health Tracker", desc: "Every medicine, dose, refill and reading for the family in one app.", price: "₹86", img: "images/card/mk/medicine-tracker-1.jpg" },
  { id: "house-tracker", url: "/house-tracker.html", name: "House Construction Tracker", desc: "Every rupee of your house build, by stage, person and material.", price: "₹87", img: "images/card/mk/house-tracker-1.jpg" },
  { id: "ats-kit", url: "/ats-kit.html", name: "ATS Resume Kit", desc: "A clean, ATS-friendly resume, matched to every job post.", price: "₹37", img: "images/card/mk/ats-kit-1.jpg" },
  { id: "psc-exam", url: "/psc-exam.html", name: "PSC Exam Prep Tracker", desc: "Your syllabus and exam date, turned into a daily study plan.", price: "₹66", img: "images/card/mk/psc-exam-1.jpg" },
  { id: "interview-guide", url: "/interview-guide.html", name: "Interview Guide", desc: "Practise your interview out loud, with questions built for your role and resume.", price: "₹135", img: "images/card/ig2-home.jpg" },
  { id: "order-book", url: "/order-book.html", name: "Business Order Book", desc: "Every order, due date and balance in one place, with WhatsApp messages.", price: "₹84", img: "images/card/mk/order-book-1.jpg" },
  { id: "neet-tracker", url: "/neet-tracker.html", name: "NEET Study Tracker", desc: "Countdown, daily plan, all 82 chapters, mocks and revision.", price: "₹64", img: "images/card/mk/neet-tracker-1.jpg" },
  { id: "student-budget", url: "/student-budget.html", name: "Student Budget Planner", desc: "What you can spend today and still last till money day.", price: "₹44", img: "images/card/mk/student-budget-1.jpg" },
  { id: "gym-tracker", url: "/gym-tracker.html", name: "Gym Progress Tracker", desc: "Know what to lift today, log it in seconds, watch your strength grow.", price: "₹84", img: "images/card/mk/gym-tracker-1.jpg" },
  { id: "study-prompts", url: "/study-prompts.html", name: "AI Study Prompts", desc: "Ready prompts that make ChatGPT and Gemini teach and quiz you.", price: "₹78", img: "images/card/mk/study-prompts-1.jpg" },
  { id: "college-survival", url: "/college-survival.html", name: "Attendance & CGPA Tracker", desc: "How many classes you can still miss, and the SGPA you need.", price: "₹44", img: "images/mk/college-survival-1.jpg" },
  { id: "family-docs", url: "/family-docs.html", name: "Family Docs Tracker", desc: "Every family document and renewal date in one app.", price: "₹78", img: "images/mk/family-docs-1.jpg" },
  { id: "board-exam", url: "/board-exam-tracker.html", name: "Board Exam Tracker 2027", desc: "Countdown and study plan for SSLC, Plus Two and CBSE.", price: "₹48", img: "images/mk/board-exam-tracker-1.jpg" },
];
(function () {
  const here = location.pathname.replace(/\/$/, "/index.html");
  if (here === "/index.html" || !document.getElementById("buy-btn")) return;   // homepage has its own section
  let seen = 0;
  try { if (sessionStorage.getItem("wizNrClosed") === "1") return; seen = +sessionStorage.getItem("wizNrCount") || 0; } catch (e) {}
  const list = NEW_RELEASES.filter((p) => p.url !== here);
  if (!list.length) return;
  const item = list[seen % list.length];
  try { sessionStorage.setItem("wizNrCount", String(seen + 1)); } catch (e) {}

  const card = document.createElement("a");
  card.className = "nr-card"; card.href = item.url; card.setAttribute("role", "status");
  card.innerHTML = '<img src="' + item.img + '" alt="" width="64" height="64" loading="lazy" />' +
    '<span class="nr-body"><span class="nr-tag">New release</span><span class="nr-name"></span><span class="nr-desc"></span><span class="nr-go">See it · ' + appPrice(item.price) + ' →</span></span>' +
    '<button type="button" class="nr-x" aria-label="Close">&times;</button>';
  card.querySelector(".nr-name").textContent = item.name;
  card.querySelector(".nr-desc").textContent = item.desc;
  document.body.appendChild(card);

  let shown = false, hideTimer;
  const close = () => { card.classList.remove("show"); clearTimeout(hideTimer); try { sessionStorage.setItem("wizNrClosed", "1"); } catch (e) {} };
  card.querySelector(".nr-x").addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); close(); });
  card.addEventListener("click", () => { if (typeof fbq === "function") fbq("trackCustom", "NewReleaseClick", { content_name: item.name }); });
  makeSwipeable(card, close);

  function free() {
    return !document.querySelector(".buy-toast.show, .lightbox-overlay.open, .success-overlay.open, .checkout-help.open, .demo-overlay") && !currentRzp;
  }
  function tryShow() {
    if (shown) return;
    if (!free()) { setTimeout(tryShow, 2500); return; }
    shown = true;
    card.classList.add("show");
    if (typeof fbq === "function") fbq("trackCustom", "NewReleaseShown", { content_name: item.name });
    hideTimer = setTimeout(() => card.classList.remove("show"), 12000);
  }
  // after the visitor has scrolled a third of the page, or 20 seconds in
  const onScroll = () => { if (window.scrollY > document.body.scrollHeight * 0.33) { window.removeEventListener("scroll", onScroll); tryShow(); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  setTimeout(tryShow, 20000);
})();

// ---------- Homepage: "Help me choose" pop-up ----------
// Opens from the hero link, the menu chip or the banner. Step 1: who is it for (4 choices).
// Step 2: the picks for that choice, with "← Back" to the 4 choices again. × / tap outside / Esc closes.
(function () {
  const ov = document.getElementById("choose-overlay");
  if (!ov) return;
  const out = document.getElementById("pick-out"), picker = document.getElementById("picker");
  const back = document.getElementById("choose-back"), title = document.getElementById("choose-title");
  const P = {
    neet: ["/neet-tracker.html", "images/card/mk/neet-tracker-1.jpg", "NEET Study Tracker", "Countdown, daily plan, chapters, mocks and revision", "₹64"],
    board: ["/board-exam-tracker.html", "images/card/mk/board-exam-tracker-1.jpg", "Board Exam Tracker 2027", "Countdown + daily study plan for SSLC, Plus Two & CBSE", "₹48"],
    exam: ["/?product=board-exam-detox-yr#packs", "images/card/mk/board-exam-tracker-1.jpg", "Exam Pack", "Exam Tracker + Digital Detox + Year Reset", "₹135"],
    detox: ["/digital-detox.html", "images/card/mk/digital-detox-1.jpg", "Digital Detox Challenge", "Less phone, more focus, one small step a day", "₹44"],
    att: ["/college-survival.html", "images/card/mk/college-survival-1.jpg", "Attendance & CGPA Tracker", "Classes you can still miss, and the SGPA you need", "₹44"],
    college: ["/?product=college-survival-detox-job-budget#packs", "images/card/mk/college-survival-1.jpg", "College Pack", "Attendance & CGPA + Detox + Job Hunt + Student Budget", "₹159"],
    budget: ["/student-budget.html", "images/card/mk/student-budget-1.jpg", "Student Budget Planner", "What you can spend today and still last till money day", "₹44"],
    job: ["/job-hunt-tracker.html", "images/card/jht-cover-v2.jpg", "Job Hunt Tracker", "Every application, follow-up and interview", "₹44"],
    offer: ["/offer-check.html", "images/card/mk/offer-check-1.jpg", "Offer Check", "Your real in-hand salary from the CTC", "₹44"],
    planner: ["/money-planner.html", "images/fp/fp2-card.jpg", "AI Money Coach Planner", "Our top seller: budget, savings and a Money Coach", null],
    debt: ["/debt-free-tracker.html", "images/card/dft4-hero.jpg", "Debt-Free Tracker", "EMIs, cards, gold loans and chitty in one plan", "₹78"],
    docs: ["/family-docs.html", "images/card/mk/family-docs-1.jpg", "Family Docs Tracker", "Every document and renewal date for the family", "₹78"],
    wedding: ["/wedding-planner.html", "images/card/wedding-cover.jpg", "Wedding Planning Dashboard", "Budget, guests, vendors and sadya in one place", "₹134"],
    prompts: ["/study-prompts.html", "images/card/mk/study-prompts-1.jpg", "AI Study Prompts", "Make ChatGPT and Gemini teach you, quiz you and prep you", "₹78"],
    psc: ["/psc-exam.html", "images/card/mk/psc-exam-1.jpg", "PSC Exam Prep Tracker", "Kerala PSC, SSC or IBPS: a daily plan with revision built in", "₹66"],
    ats: ["/ats-kit.html", "images/card/mk/ats-kit-1.jpg", "ATS Resume Kit", "An ATS-friendly resume, matched to each job and saved as PDF", "₹37"],
    interview: ["/interview-guide.html", "images/card/ig2-home.jpg", "Interview Guide", "Practise real interviews out loud, round by round, for your job role", "₹135"],
    abroad: ["/abroad-file.html", "images/card/abf-today.jpg", "Abroad File", "Study abroad: applications, documents, education loan EMI and a summary for parents", "₹88"],
    bridal: ["/bridal-date-book.html", "images/card/bdb-today.jpg", "Bridal Date Book", "For bridal makeup and mehendi artists: free dates, leave-home times, clashes and advances", "₹74"],
    quit: ["/free-days.html", "images/card/fdy-today.jpg", "Free Days", "Count days free of smoking, drinks or a habit, and the money you keep", "₹88"],
    claims: ["/office-claim-book.html", "images/card/ocb-today.jpg", "Office Claim Book", "Work costs you paid, claims you sent, and what the office still owes you", "₹88"],
    cab: ["/cab-driver-book.html", "images/card/cdb-today.jpg", "Cab Driver Earnings Book", "You drive for ride apps and want to know what you really take home", "₹88"],
    savings: ["/savings-challenge.html", "images/card/svc-today.jpg", "2027 Savings Challenge", "Save all year: tap a box each time you save, and carry on after a short week", "₹88"],
    kaaval: ["/current-bill-kaaval.html", "images/card/cbk-today.jpg", "Current Bill Kaaval", "Know your KSEB current bill before it comes, and stay under 500 units", "₹44"],
    vehicle: ["/vehicle-book.html", "images/card/vhb-today.jpg", "Vehicle Book", "What your bike or car really costs: fuel, EMI, service and insurance dates", "₹54"],
    stay: ["/small-stay-book.html", "images/card/ssb-today.jpg", "Small Stay Book", "For homestays: every room and booking in one calendar, no double bookings", "₹54"],
    subs: ["/subscription-check.html", "images/card/sbc-today.jpg", "Subscription Check", "Every subscription, trial and UPI AutoPay in one list, with what to cancel first", "₹37"],
    trade: ["/trade-diary.html", "images/card/tdy-today.jpg", "Trade Diary", "A trading journal with a daily loss limit, a checklist and what cost you money", "₹88"],
    kit: ["/debt-free-kit.html", "images/card/dfk-cover.jpg", "Debt-Free Kit 2027", "Debt-Free Tracker + Panayam Book: loans, cards and gold loans in one kit", "₹169"],
    panayam: ["/panayam-book.html", "images/card/pnb-today.jpg", "Panayam Book", "Gold loans: interest so far, due dates, if gold falls, and a family gold locker", "₹88"],
    period: ["/period-diary.html", "images/card/pdy-today.jpg", "Period Diary", "Next period estimate, clash check for functions, medicines and a doctor sheet", "₹44"],
    challenge: ["/challenge-tracker.html", "images/card/ctk-today.jpg", "75-Day Challenge Tracker", "Daily habits for 75 days: streaks, calendar and WhatsApp check-ins", "₹74"],
    gulf: ["/gulf-family-money.html", "images/card/gfm-home.jpg", "Gulf Family Money", "Money sent home from the Gulf, where it went, EMIs, chitty and savings", "₹84"],
    baby: ["/baby-day-log.html", "images/card/bdl-today.jpg", "Baby Day Log", "Feeds, sleep and nappies for your newborn, logged by the whole family", "₹79"],
    myday: ["/my-day.html", "images/card/mdy-today.jpg", "My Day Planner", "Tasks, habits, calendar and lists for your whole day on one screen", "₹79"],
    solo: ["/solo-travel.html", "images/card/mk/solo-travel-1.jpg", "Solo Travel Planner", "A day-by-day plan, bookings, trip money and I'm safe messages to family", "₹77"],
    meds: ["/medicine-tracker.html", "images/card/mk/medicine-tracker-1.jpg", "Medicine & Health Tracker", "Medicines, doses, refills and BP or sugar readings for the whole family", "₹86"],
    house: ["/house-tracker.html", "images/card/mk/house-tracker-1.jpg", "House Construction Tracker", "Every rupee of your house build: stages, workers, materials and loan money", "₹87"],
    orders: ["/order-book.html", "images/card/mk/order-book-1.jpg", "Business Order Book", "Orders, due dates, balances and WhatsApp messages for your home business", "₹84"],
    gym: ["/gym-tracker.html", "images/card/mk/gym-tracker-1.jpg", "Gym Progress Tracker", "What to lift today, every set logged, strength charts", "₹84"],
    meal: ["/meal-planner.html", "images/card/mk/meal-planner-1.jpg", "Budget Meal Planner", "A week of cheap home meals inside your budget", "₹44"],
  };
  const PICKS = { school: ["neet", "abroad", "board", "prompts", "challenge", "exam", "detox"], college: ["quit", "budget", "savings", "abroad", "subs", "att", "myday", "challenge", "period", "ats", "psc", "interview", "prompts", "solo", "college", "gym", "detox"], work: ["cab", "claims", "quit", "myday", "savings", "challenge", "period", "gulf", "kit", "panayam", "subs", "trade", "ats", "interview", "psc", "vehicle", "planner", "solo", "bridal", "stay", "orders", "job", "offer", "gym", "debt"], family: ["quit", "baby", "kaaval", "savings", "vehicle", "abroad", "period", "kit", "panayam", "gulf", "meds", "house", "docs", "myday", "planner", "orders", "debt", "wedding", "meal"] };
  const planner = () => appPrice(typeof plannerPriceLive === "function" && plannerPriceLive() ? "₹166" : "₹88");
  function step1() {
    picker.hidden = false; out.hidden = true; out.innerHTML = ""; back.hidden = true; title.textContent = "Who is it for?";
    picker.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"));
  }
  function open(e) {
    if (e) e.preventDefault();
    step1(); ov.hidden = false; document.body.classList.add("modal-open");
    requestAnimationFrame(() => ov.classList.add("open"));
    if (typeof fbq === "function") fbq("trackCustom", "HelpMeChooseOpen");
  }
  function close() { ov.classList.remove("open"); document.body.classList.remove("modal-open"); setTimeout(() => { ov.hidden = true; }, 200); }
  document.querySelectorAll(".js-choose").forEach((el) => el.addEventListener("click", open));
  document.getElementById("choose-x").addEventListener("click", close);
  ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !ov.hidden) close(); });
  back.addEventListener("click", step1);
  picker.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    picker.hidden = true; out.hidden = false; back.hidden = false; title.textContent = b.textContent;
    out.innerHTML = PICKS[b.dataset.pick].map((k) => {
      const [u, img, name, why, price] = P[k];
      return '<a class="pick-item" href="' + u + '"><img src="' + img + '" alt="" loading="lazy" /><span><span class="pi-name">' + name.replace(/&/g, "&amp;") + '</span><span class="pi-why">' + why.replace(/&/g, "&amp;") + '</span></span><span class="pi-price">' + (price ? appPrice(price) : planner()) + "</span></a>";
    }).join("");
    out.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));   // links to sections on this page
    if (typeof fbq === "function") fbq("trackCustom", "HelpMeChoose", { choice: b.dataset.pick });
  }));
})();

// ---------- Homepage: logo in the sticky menu goes back to the top ----------
(function () {
  const h = document.querySelector(".nav-home");
  if (h) h.addEventListener("click", (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
})();

// ---------- Homepage: sections as slides ----------
// Best sellers, New, Combo bundles, Money, Students, Career, Family & life and Trading sit side by side. A swipe moves
// exactly one section (however fast the flick), the slide snaps cleanly into place, and the page jumps to the
// top of the new section so you start at its first product. Chips, arrows, dots and "Next" do the same.
// Vertical scrolling works as normal: a swipe only counts once the finger clearly moves sideways.
// window.WIZ_SHOW_SECTION(el) jumps to the slide that holds el (used by /?product= links).
(function () {
  const track = document.getElementById("sec-track");
  if (!track) return;
  const panels = Array.from(track.children);
  const rail = document.createElement("div");
  rail.className = "sec-rail";
  panels.forEach((p) => rail.appendChild(p));
  track.appendChild(rail);
  const chips = Array.from(document.querySelectorAll(".cat-nav a[data-sec]"));
  const dots = document.getElementById("sec-dots");
  dots.innerHTML = panels.map(() => "<i></i>").join("");
  const nm = document.getElementById("sh-name"), ct = document.getElementById("sh-count");
  const pv = document.getElementById("sh-prev"), nx = document.getElementById("sh-next");
  const nav = document.querySelector(".cat-nav"), hint = document.getElementById("sec-hint");
  let active = 0;

  const W = () => track.clientWidth;
  const fit = () => { track.style.height = panels[active].offsetHeight + "px"; };
  const place = (px, animate) => {
    rail.style.transition = animate ? "transform .38s cubic-bezier(.22,.8,.24,1)" : "none";
    rail.style.transform = "translate3d(" + px + "px,0,0)";
  };
  function ui() {
    chips.forEach((c) => c.classList.toggle("on", c.dataset.sec === panels[active].dataset.sec));
    Array.from(dots.children).forEach((d, k) => d.classList.toggle("on", k === active));
    const chip = chips.find((c) => c.classList.contains("on"));
    if (chip) chip.parentNode.scrollTo({ left: chip.offsetLeft - 60, behavior: "smooth" });
    if (nm) { nm.textContent = panels[active].getAttribute("aria-label").replace("&amp;", "&"); ct.textContent = (active + 1) + " / " + panels.length; }
    if (pv) { pv.disabled = active === 0; nx.disabled = active === panels.length - 1; }
    panels.forEach((p, k) => p.setAttribute("aria-hidden", String(k !== active)));
  }
  // bring the top of the slides into view (first product of the section)
  function toTop(force) {
    const offset = (nav ? nav.offsetHeight : 0) + (hint ? hint.offsetHeight : 0) + 10;
    const y = track.getBoundingClientRect().top + window.scrollY - offset;
    if (force || window.scrollY > y + 4) window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  }
  function go(i, opts) {
    opts = opts || {};
    i = Math.max(0, Math.min(panels.length - 1, i));
    const changed = i !== active;
    active = i;
    place(-i * W(), opts.animate !== false);
    fit(); ui();
    if (changed || opts.scroll) toTop(opts.scroll === "force");
  }

  // --- swipe handling (touch + mouse) ---
  let x0 = 0, y0 = 0, t0 = 0, dx = 0, mode = null, lastX = 0, lastT = 0, vx = 0;
  function start(x, y) { x0 = lastX = x; y0 = y; t0 = lastT = performance.now(); dx = 0; vx = 0; mode = null; }
  function move(x, y, e) {
    if (mode === null) {
      const ax = Math.abs(x - x0), ay = Math.abs(y - y0);
      if (ax < 8 && ay < 8) return;
      mode = ax > ay * 1.2 ? "x" : "y";           // decide once: sideways swipe or page scroll
    }
    if (mode !== "x") return;
    if (e && e.cancelable) e.preventDefault();
    const now = performance.now();
    vx = (x - lastX) / Math.max(1, now - lastT); lastX = x; lastT = now;
    dx = x - x0;
    const edge = (active === 0 && dx > 0) || (active === panels.length - 1 && dx < 0);
    place(-active * W() + (edge ? dx * 0.3 : dx), false);
  }
  function end() {
    if (mode === "x") {
      const w = W(), fast = Math.abs(vx) > 0.45 && Math.abs(dx) > 24;
      let i = active;
      if (dx < -w * 0.18 || (fast && vx < 0)) i = active + 1;
      else if (dx > w * 0.18 || (fast && vx > 0)) i = active - 1;
      go(i);                                          // exactly one step, or back to where it was
      if (i === active && Math.abs(dx) > 8) suppressClick = true;
    }
    mode = null;
  }
  let suppressClick = false;
  track.addEventListener("touchstart", (e) => { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  track.addEventListener("touchmove", (e) => { if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
  track.addEventListener("touchend", end, { passive: true });
  track.addEventListener("touchcancel", () => { if (mode === "x") go(active); mode = null; }, { passive: true });
  let mouseDown = false;
  track.addEventListener("mousedown", (e) => { if (e.button === 0) { mouseDown = true; start(e.clientX, e.clientY); } });
  window.addEventListener("mousemove", (e) => { if (mouseDown) move(e.clientX, e.clientY, null); });
  window.addEventListener("mouseup", () => { if (mouseDown) { mouseDown = false; if (mode === "x") suppressClick = true; end(); } });
  track.addEventListener("click", (e) => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; } }, true);
  track.addEventListener("dragstart", (e) => { if (mode === "x") e.preventDefault(); });

  if (pv) { pv.addEventListener("click", () => go(active - 1)); nx.addEventListener("click", () => go(active + 1)); }
  if ("ResizeObserver" in window) { const ro = new ResizeObserver(fit); panels.forEach((p) => ro.observe(p)); }
  window.addEventListener("resize", () => { place(-active * W(), false); fit(); });
  window.addEventListener("load", fit);

  // menu chips and any link to a slide (#best, #packs …) switch slides instead of scrolling down
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    const i = panels.findIndex((p) => p.dataset.sec === id || p.querySelector("#" + CSS.escape(id || "x")));
    if (i < 0 || a.classList.contains("js-choose")) return;
    a.addEventListener("click", (e) => { e.preventDefault(); go(i, { scroll: "force" }); });
  });
  window.WIZ_SHOW_SECTION = (el) => { const i = panels.findIndex((p) => p.contains(el)); if (i >= 0) { active = i; place(-i * W(), false); fit(); ui(); } };

  // a "Next: …" button at the end of every slide, for visitors who don't think to swipe
  panels.forEach((p, i) => {
    const nxt = panels[(i + 1) % panels.length];
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "sec-next";
    btn.textContent = i + 1 < panels.length ? "Next: " + nxt.getAttribute("aria-label").replace("&amp;", "&") + " →" : "Back to " + nxt.getAttribute("aria-label") + " ↺";
    btn.addEventListener("click", () => go((i + 1) % panels.length, { scroll: "force" }));
    p.appendChild(btn);
  });

  // one gentle nudge the first time the sections come into view, to show they move sideways
  let nudged = false;
  try { nudged = sessionStorage.getItem("wizNudged") === "1"; } catch (e) {}
  if (!nudged && "IntersectionObserver" in window) {
    let touched = false;
    track.addEventListener("touchstart", () => { touched = true; }, { passive: true, once: true });
    const io = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting || nudged || active !== 0) return;
      nudged = true; io.disconnect();
      try { sessionStorage.setItem("wizNudged", "1"); } catch (e) {}
      setTimeout(() => {
        if (touched || active !== 0) return;
        place(-70, true);
        setTimeout(() => { if (!touched && active === 0 && mode === null) place(0, true); }, 520);
      }, 600);
    }, { threshold: 0.35 });
    io.observe(track);
  }

  // scrollIntoView() on a product could scroll the hidden overflow sideways; the rail does the moving
  track.addEventListener("scroll", () => { if (track.scrollLeft) track.scrollLeft = 0; });
  place(0, false); fit(); ui();
})();

// ---------- 3D avatars on reviews ----------
(function () {
  const avatarTpl = document.getElementById("avatar-tpl");
  if (!avatarTpl) return;
  document.querySelectorAll(".review").forEach((card, n) => {
    const av = card.querySelector(".avatar");
    if (!av) return;
    const svg = avatarTpl.content.firstElementChild.cloneNode(true);
    // give each avatar's gradients unique ids so colours don't clash
    svg.querySelectorAll("[id]").forEach((node) => {
      const id = node.id, uid = id + "-" + n;
      node.id = uid;
      svg.querySelectorAll("[fill='url(#" + id + ")'], [clip-path='url(#" + id + ")']").forEach((ref) => {
        if (ref.getAttribute("fill") === "url(#" + id + ")") ref.setAttribute("fill", "url(#" + uid + ")");
        if (ref.getAttribute("clip-path") === "url(#" + id + ")") ref.setAttribute("clip-path", "url(#" + uid + ")");
      });
    });
    av.style.setProperty("--h", card.dataset.hue || "168");
    av.appendChild(svg);
    const ini = document.createElement("span");
    ini.className = "ini";
    ini.textContent = av.dataset.initial || "";
    av.appendChild(ini);
  });
})();

// ---------- Auto-scrolling strips (marquees) you can swipe ----------
// Each strip moves on its own. Drag it with a finger (or mouse) to move it yourself; a quick flick sends it
// faster, then it eases back to its normal speed and keeps going after you let go. Links inside still work
// on a tap, but not at the end of a drag. The content is duplicated so the loop has no gap.
{
  document.querySelectorAll(".marquee").forEach((marquee) => {
    const track = marquee.querySelector(".marquee-track");
    if (!track || !track.children.length) return;
    Array.from(track.children).forEach((child) => {
      const clone = child.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
    marquee.classList.add("js");
    const dir = marquee.classList.contains("rtl") ? -1 : 1;      // 1 = moves left to right
    const dur = parseFloat(getComputedStyle(marquee).getPropertyValue("--dur")) || 45;
    let half = 0, base = 0, x = 0, v = 0, dragging = false, hover = false, visible = true, moved = 0;
    let lastX = 0, lastT = 0, last = performance.now();
    const measure = () => { half = track.scrollWidth / 2; base = (half / dur) * dir; };
    measure();
    x = dir > 0 ? -half : 0; v = base;
    window.addEventListener("resize", measure);
    track.querySelectorAll("img").forEach((im) => im.complete || im.addEventListener("load", measure, { once: true }));

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!dragging && visible) {
        const target = hover ? 0 : base;
        v += (target - v) * Math.min(1, dt * 1.6);     // flick speed eases back to the normal speed
        x += v * dt;
      }
      if (half > 0) { while (x > 0) x -= half; while (x < -half) x += half; }
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    marquee.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true; moved = 0; lastX = e.clientX; lastT = performance.now(); v = 0;
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(0.001, (now - lastT) / 1000);
      x += dx; moved += Math.abs(dx);
      v = v * 0.5 + (dx / dt) * 0.5;                    // follow the finger's speed
      lastX = e.clientX; lastT = now;
    });
    const end = () => { if (!dragging) return; dragging = false; v = Math.max(-2500, Math.min(2500, v)); };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    // a drag shouldn't count as a tap on a link / screenshot
    marquee.addEventListener("click", (e) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);
    marquee.addEventListener("dragstart", (e) => e.preventDefault());
    if (matchMedia("(hover: hover)").matches) {
      marquee.addEventListener("mouseenter", () => { hover = true; });
      marquee.addEventListener("mouseleave", () => { hover = false; });
    }
    if ("IntersectionObserver" in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(marquee);
  });
}

// ---------- Bundle add-on: AI Money Coach Planner ----------
(function () {
  const check = document.getElementById("addon-check");
  const btn = document.getElementById("buy-btn");
  if (!check || !btn) return;
  const BASE = { product: "combo-all-4", name: "Complete Bundle (All 4 Products)", amount: 74900, label: "Get All 4 Guides — ₹749", short: "Get All 4 Guides", price: "₹749" };
  const PLUS = { product: "combo-all-4-planner", name: "Complete Bundle + AI Money Coach Planner", amount: 79800, label: "Get Bundle + Planner — ₹798", short: "Get Bundle + Planner", price: "₹798" };
  if (newPricesLive()) {
    [BASE, PLUS].forEach((o) => {
      o.amount = +(PRICE_AMOUNT_AFTER[o.amount] || o.amount);
      o.label = newPriceText(o.label);
      o.price = newPriceText(o.price);
    });
  }
  if (febPriceLive()) {
    [BASE, PLUS].forEach((o) => {
      o.amount = WIZ_FEB[o.product] * 100;
      o.label = febText(o.label);
      o.price = febText(o.price);
    });
  }
  const PLANNER_IMGS = ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"];

  function apply() {
    const o = check.checked ? PLUS : BASE;
    document.getElementById("addon").classList.toggle("on", check.checked);
    btn.dataset.product = o.product;
    btn.dataset.name = o.name;
    btn.dataset.amount = o.amount;
    btn.textContent = o.label;
    document.querySelectorAll(".js-buy-proxy").forEach((b) => {
      b.textContent = b.closest(".sticky-bar") ? o.short : o.label;
    });
    document.querySelectorAll(".sticky-bar .now").forEach((el) => { el.textContent = o.price; });
  }
  check.addEventListener("change", () => {
    apply();
    if (check.checked && typeof fbq === "function") fbq("trackCustom", "AddPlannerAddon", { value: (PLUS.amount - BASE.amount) / 100, currency: "INR" });
  });
  apply();

  // The picture and "See the planner" open the preview instead of ticking the box.
  function preview(e) {
    e.preventDefault();
    e.stopPropagation();
    openGallery(PLANNER_IMGS, 0);
  }
  document.getElementById("addon-preview").addEventListener("click", preview);
  const thumb = document.getElementById("addon-thumb");
  thumb.addEventListener("click", preview);
  thumb.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") preview(e); });
})();

// ---------- Two ₹48 add-ons on one buy box (planner page, Debt-Free Tracker page) ----------
// Each add-on is a <label class="addon" id="ID"> with #ID-check, #ID-thumb and #ID-preview.
// combos maps the ticked add-on keys (joined with "+", in the order listed) to the product sold.
function setupAddons(cfg) {
  const btn = document.getElementById("buy-btn");
  const checks = cfg.addons.map((a) => document.getElementById(a.id + "-check"));
  if (!btn || checks.some((c) => !c)) return;
  // from 1 Feb 2027: the app's 1 Feb price, and each add-on's (so every total equals WIZ_FEB for that combination)
  if (febPriceLive()) {
    cfg.basePrice = WIZ_FEB[cfg.combos[""].product];
    cfg.addons.forEach((a) => { a.price = FEB_TEXT[a.price]; });
  }

  function apply() {
    const on = cfg.addons.filter((a, i) => checks[i].checked);
    const key = on.map((a) => a.key).join("+");
    const c = cfg.combos[key];
    const cp = window.WIZ_COUPON;   // set by the coupon box (checked by the server)
    const full = cfg.basePrice + on.reduce((s, a) => s + a.price, 0);
    // pct codes take a percent off the whole order (rounded to the rupee, same as the server)
    const total = full - (cp ? (cp.pct ? Math.round((full * cp.pct) / 100) : cp.off / 100) : 0);
    if (cp) btn.dataset.coupon = cp.code; else delete btn.dataset.coupon;
    cfg.addons.forEach((a, i) => document.getElementById(a.id).classList.toggle("on", checks[i].checked));
    btn.dataset.product = c.product;
    btn.dataset.name = c.name;
    btn.dataset.amount = total * 100;
    btn.textContent = c.label + " — ₹" + total;
    document.querySelectorAll(".js-buy-proxy").forEach((b) => {
      b.textContent = b.closest(".sticky-bar") ? c.short : c.label + " — ₹" + total;
    });
    document.querySelectorAll(".sticky-bar .now").forEach((el) => { el.textContent = "₹" + total; });
  }

  cfg.addons.forEach((a, i) => {
    checks[i].addEventListener("change", () => {
      apply();
      if (checks[i].checked && typeof fbq === "function") fbq("trackCustom", a.event, { value: a.price, currency: "INR", source: cfg.source });
    });
    // The picture and the preview link open the gallery instead of ticking the box.
    const preview = (e) => { e.preventDefault(); e.stopPropagation(); openGallery(a.imgs, 0); };
    document.getElementById(a.id + "-preview").addEventListener("click", preview);
    const thumb = document.getElementById(a.id + "-thumb");
    thumb.addEventListener("click", preview);
    thumb.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") preview(e); });
  });
  apply();
  window.WIZ_REFRESH_PRICE = apply;
}

// Planner page: Debt-Free Tracker ₹48 and 2027 Year Reset ₹48, only with the planner.
setupAddons({
  source: "money-planner",
  basePrice: plannerPriceLive() ? 166 : 88,   // planner price: ₹88 until 4 Dec, ₹278 from 5 Dec, ₹166 from 6 Dec
  addons: [
    { id: "debt-addon", key: "debt", price: 48, event: "AddDebtTrackerAddon", imgs: ["images/dft4-hero.jpg", "images/dft4-laptop.jpg", "images/dft4-loans.jpg", "images/dft4-cards.jpg", "images/dft4-malayalam.jpg", "images/dft4-phones.jpg"] },
    { id: "pl-yr-addon", key: "yr", price: 48, event: "AddYearResetAddon", imgs: ["images/mk/year-reset-2027-1.jpg", "images/yr-phone-dashboard.jpg", "images/yr-app-goals.jpg", "images/yr-vision-phone.jpg", "images/yr-habits-phone.jpg", "images/mk/year-reset-2027-3.jpg"] },
  ],
  combos: {
    "":        { product: "money-planner", name: "AI Money Coach Planner", label: "Get the planner", short: "Get the planner" },
    "debt":    { product: "money-planner-debt", name: "AI Money Coach Planner + Debt-Free Tracker", label: "Get Planner + Debt Tracker", short: "Get Planner + Tracker" },
    "yr":      { product: "money-planner-yr", name: "AI Money Coach Planner + 2027 Year Reset", label: "Get Planner + Year Reset", short: "Get Planner + Year Reset" },
    "debt+yr": { product: "money-planner-debt-yr", name: "AI Money Coach Planner + Debt-Free Tracker + 2027 Year Reset", label: "Get all 3", short: "Get all 3" },
  },
});

// Wedding planner page: AI Money Coach Planner ₹58 and Debt-Free Tracker ₹48, only with the wedding planner.
setupAddons({
  source: "wedding",
  basePrice: plannerPriceLive() ? 214 : 134,
  addons: [
    { id: "wedding-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
    { id: "wedding-debt-addon", key: "debt", price: 48, event: "AddDebtTrackerAddon", imgs: ["images/dft4-hero.jpg", "images/dft4-laptop.jpg", "images/dft4-loans.jpg", "images/dft4-cards.jpg", "images/dft4-malayalam.jpg", "images/dft4-phones.jpg"] },
  ],
  combos: {
    "":           { product: "wedding-planner", name: "Wedding Planning Dashboard", label: "Get the wedding planner", short: "Get the wedding planner" },
    "money":      { product: "wedding-planner-money", name: "Wedding Planning Dashboard + AI Money Coach Planner", label: "Get Wedding + Money Planner", short: "Get both" },
    "debt":       { product: "wedding-planner-debt", name: "Wedding Planning Dashboard + Debt-Free Tracker", label: "Get Wedding + Debt Tracker", short: "Get both" },
    "money+debt": { product: "wedding-planner-money-debt", name: "Wedding Planning Dashboard + AI Money Coach Planner + Debt-Free Tracker", label: "Get all 3", short: "Get all 3" },
  },
});

// Year Reset page: AI Money Coach Planner ₹58 and Debt-Free Tracker ₹48, only with the Year Reset.
setupAddons({
  source: "year-reset",
  basePrice: plannerPriceLive() ? 142 : 89,
  addons: [
    { id: "yr-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
    { id: "yr-debt-addon", key: "debt", price: 48, event: "AddDebtTrackerAddon", imgs: ["images/dft4-hero.jpg", "images/dft4-laptop.jpg", "images/dft4-loans.jpg", "images/dft4-cards.jpg", "images/dft4-malayalam.jpg", "images/dft4-phones.jpg"] },
  ],
  combos: {
    "":           { product: "year-reset", name: "2027 Year Reset", label: "Get the Year Reset", short: "Get the Year Reset" },
    "money":      { product: "year-reset-money", name: "2027 Year Reset + AI Money Coach Planner", label: "Get Year Reset + Money Planner", short: "Get both" },
    "debt":       { product: "year-reset-debt", name: "2027 Year Reset + Debt-Free Tracker", label: "Get Year Reset + Debt Tracker", short: "Get both" },
    "money+debt": { product: "year-reset-money-debt", name: "2027 Year Reset + AI Money Coach Planner + Debt-Free Tracker", label: "Get all 3", short: "Get all 3" },
  },
});

// Debt-Free Tracker page: AI Money Coach Planner ₹89 (so Tracker + Planner = ₹214 and all 3 = ₹262, the same as on the planner page) and 2027 Year Reset ₹48, only with the tracker.
setupAddons({
  source: "debt-tracker",
  basePrice: plannerPriceLive() ? 125 : 78,
  addons: [
    { id: "dft-addon", key: "money", price: 89, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
    { id: "dft-yr-addon", key: "yr", price: 48, event: "AddYearResetAddon", imgs: ["images/mk/year-reset-2027-1.jpg", "images/yr-phone-dashboard.jpg", "images/yr-app-goals.jpg", "images/yr-vision-phone.jpg", "images/yr-habits-phone.jpg", "images/mk/year-reset-2027-3.jpg"] },
  ],
  combos: {
    "":         { product: "debt-tracker", name: "Debt-Free Tracker", label: "Get the tracker", short: "Get the tracker" },
    "money":    { product: "debt-tracker-money", name: "Debt-Free Tracker + AI Money Coach Planner", label: "Get Tracker + Money Planner", short: "Get both" },
    "yr":       { product: "debt-tracker-yr", name: "Debt-Free Tracker + 2027 Year Reset", label: "Get Tracker + Year Reset", short: "Get both" },
    "money+yr": { product: "debt-tracker-money-yr", name: "Debt-Free Tracker + AI Money Coach Planner + 2027 Year Reset", label: "Get all 3", short: "Get all 3" },
  },
});

// Job Hunt Tracker page: AI Money Coach Planner ₹48, 2027 Year Reset ₹48 and Offer Check ₹39, only with the tracker.
setupAddons({
  source: "job-tracker",
  basePrice: plannerPriceLive() ? 70 : 44,
  addons: [
    { id: "jht-addon", key: "money", price: 48, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
    { id: "jht-yr-addon", key: "yr", price: 48, event: "AddYearResetAddon", imgs: ["images/mk/year-reset-2027-1.jpg", "images/yr-phone-dashboard.jpg", "images/yr-app-goals.jpg", "images/yr-vision-phone.jpg", "images/yr-habits-phone.jpg", "images/mk/year-reset-2027-3.jpg"] },
    { id: "jht-oc-addon", key: "offer", price: 39, event: "AddOfferCheckAddon", imgs: ["images/mk/offer-check-1.jpg", "images/mk/offer-check-2.jpg", "images/mk/offer-check-3.jpg", "images/mk/offer-check-4.jpg", "images/mk/offer-check-6.jpg"] },
  ],
  combos: {
    "":         { product: "job-tracker", name: "Job Hunt Tracker", label: "Get the tracker", short: "Get the tracker" },
    "money":    { product: "job-tracker-money", name: "Job Hunt Tracker + AI Money Coach Planner", label: "Get Tracker + Money Planner", short: "Get both" },
    "yr":       { product: "job-tracker-yr", name: "Job Hunt Tracker + 2027 Year Reset", label: "Get Tracker + Year Reset", short: "Get both" },
    "money+yr": { product: "job-tracker-money-yr", name: "Job Hunt Tracker + AI Money Coach Planner + 2027 Year Reset", label: "Get all 3", short: "Get all 3" },
    "offer":          { product: "job-tracker-offer", name: "Job Hunt Tracker + Offer Check", label: "Get Tracker + Offer Check", short: "Get both" },
    "money+offer":    { product: "job-tracker-money-offer", name: "Job Hunt Tracker + AI Money Coach Planner + Offer Check", label: "Get all 3", short: "Get all 3" },
    "yr+offer":       { product: "job-tracker-yr-offer", name: "Job Hunt Tracker + 2027 Year Reset + Offer Check", label: "Get all 3", short: "Get all 3" },
    "money+yr+offer": { product: "job-tracker-money-yr-offer", name: "Job Hunt Tracker + AI Money Coach Planner + 2027 Year Reset + Offer Check", label: "Get all 4", short: "Get all 4" },
  },
});

// Offer Check page: Job Hunt Tracker ₹39 and AI Money Coach Planner ₹48, only with Offer Check.
setupAddons({
  source: "offer-check",
  basePrice: plannerPriceLive() ? 70 : 44,
  addons: [
    { id: "oc-job-addon", key: "job", price: 39, event: "AddJobTrackerAddon", imgs: ["images/jht-cover-v2.jpg", "images/jht-p-interviews.jpg", "images/jht-m-message.jpg", "images/jht-p-flatlay.jpg", "images/jht-p-laptop.jpg"] },
    { id: "oc-money-addon", key: "money", price: 48, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
  ],
  combos: {
    "":          { product: "offer-check", name: "Offer Check", label: "Get Offer Check", short: "Get Offer Check" },
    "job":       { product: "offer-check-job", name: "Offer Check + Job Hunt Tracker", label: "Get Offer Check + Job Tracker", short: "Get both" },
    "money":     { product: "offer-check-money", name: "Offer Check + AI Money Coach Planner", label: "Get Offer Check + Money Planner", short: "Get both" },
    "job+money": { product: "offer-check-job-money", name: "Offer Check + Job Hunt Tracker + AI Money Coach Planner", label: "Get all 3", short: "Get all 3" },
  },
});

// Budget Meal Planner page: AI Money Coach Planner ₹58 and Debt-Free Tracker ₹48, only with the meal planner.
setupAddons({
  source: "meal-planner",
  basePrice: plannerPriceLive() ? 70 : 44,
  addons: [
    { id: "meal-money-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
    { id: "meal-debt-addon", key: "debt", price: 48, event: "AddDebtTrackerAddon", imgs: ["images/dft4-hero.jpg", "images/dft4-laptop.jpg", "images/dft4-loans.jpg", "images/dft4-cards.jpg", "images/dft4-malayalam.jpg", "images/dft4-phones.jpg"] },
  ],
  combos: {
    "":           { product: "meal-planner", name: "Budget Meal Planner", label: "Get the meal planner", short: "Get the meal planner" },
    "money":      { product: "meal-planner-money", name: "Budget Meal Planner + AI Money Coach Planner", label: "Get Meal + Money Planner", short: "Get both" },
    "debt":       { product: "meal-planner-debt", name: "Budget Meal Planner + Debt-Free Tracker", label: "Get Meal Planner + Debt Tracker", short: "Get both" },
    "money+debt": { product: "meal-planner-money-debt", name: "Budget Meal Planner + AI Money Coach Planner + Debt-Free Tracker", label: "Get all 3", short: "Get all 3" },
  },
});

// Digital Detox page: 2027 Year Reset ₹48 and AI Money Coach Planner ₹58, only with the challenge.
setupAddons({
  source: "digital-detox",
  basePrice: plannerPriceLive() ? 70 : 44,
  addons: [
    { id: "detox-yr-addon", key: "yr", price: 48, event: "AddYearResetAddon", imgs: ["images/mk/year-reset-2027-1.jpg", "images/yr-phone-dashboard.jpg", "images/yr-app-goals.jpg", "images/yr-vision-phone.jpg", "images/yr-habits-phone.jpg", "images/mk/year-reset-2027-3.jpg"] },
    { id: "detox-money-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
  ],
  combos: {
    "":         { product: "digital-detox", name: "Digital Detox 30-Day Challenge", label: "Start the challenge", short: "Start the challenge" },
    "yr":       { product: "digital-detox-yr", name: "Digital Detox + 2027 Year Reset", label: "Get Detox + Year Reset", short: "Get both" },
    "money":    { product: "digital-detox-money", name: "Digital Detox + AI Money Coach Planner", label: "Get Detox + Money Planner", short: "Get both" },
    "yr+money": { product: "digital-detox-yr-money", name: "Digital Detox + 2027 Year Reset + AI Money Coach Planner", label: "Get all 3", short: "Get all 3" },
  },
});

// Board Exam Tracker page (₹48): Digital Detox ₹39 and 2027 Year Reset ₹48, only with the exam tracker.
setupAddons({
  source: "board-exam",
  basePrice: 48,   // ₹48 from 31 Dec 2026 (was ₹74)
  addons: [
    { id: "board-detox-addon", key: "detox", price: 39, event: "AddDetoxAddon", imgs: ["images/mk/digital-detox-1.jpg", "images/mk/digital-detox-2.jpg", "images/mk/digital-detox-3.jpg", "images/mk/digital-detox-4.jpg", "images/mk/digital-detox-6.jpg"] },
    { id: "board-yr-addon", key: "yr", price: 48, event: "AddYearResetAddon", imgs: ["images/mk/year-reset-2027-1.jpg", "images/yr-phone-dashboard.jpg", "images/yr-app-goals.jpg", "images/yr-vision-phone.jpg", "images/yr-habits-phone.jpg", "images/mk/year-reset-2027-3.jpg"] },
  ],
  combos: {
    "":         { product: "board-exam", name: "Board Exam Tracker 2027", label: "Get the exam tracker", short: "Get the exam tracker" },
    "detox":    { product: "board-exam-detox", name: "Board Exam Tracker 2027 + Digital Detox", label: "Get Exam Tracker + Detox", short: "Get both" },
    "yr":       { product: "board-exam-yr", name: "Board Exam Tracker 2027 + 2027 Year Reset", label: "Get Exam Tracker + Year Reset", short: "Get both" },
    "detox+yr": { product: "board-exam-detox-yr", name: "Board Exam Tracker 2027 + Digital Detox + 2027 Year Reset", label: "Get all 3", short: "Get all 3" },
  },
});

// Attendance & CGPA Tracker page: Digital Detox ₹39, Job Hunt Tracker ₹39 and AI Money Coach Planner ₹58, only with the dashboard.
setupAddons({
  source: "college-survival",
  basePrice: plannerPriceLive() ? 70 : 44,
  addons: [
    { id: "csd-detox-addon", key: "detox", price: 39, event: "AddDetoxAddon", imgs: ["images/mk/digital-detox-1.jpg", "images/mk/digital-detox-2.jpg", "images/mk/digital-detox-3.jpg", "images/mk/digital-detox-4.jpg", "images/mk/digital-detox-6.jpg"] },
    { id: "csd-job-addon", key: "job", price: 39, event: "AddJobTrackerAddon", imgs: ["images/jht-cover-v2.jpg", "images/jht-p-interviews.jpg", "images/jht-m-message.jpg", "images/jht-p-flatlay.jpg", "images/jht-p-laptop.jpg"] },
    { id: "csd-money-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
  ],
  combos: {
    "": { product: "college-survival", name: "Attendance & CGPA Tracker", label: "Get the tracker", short: "Get the tracker" },
    "detox": { product: "college-survival-detox", name: "Attendance & CGPA Tracker + Digital Detox", label: "Get Tracker + Detox", short: "Get both" },
    "job": { product: "college-survival-job", name: "Attendance & CGPA Tracker + Job Hunt Tracker", label: "Get Tracker + Job Tracker", short: "Get both" },
    "money": { product: "college-survival-money", name: "Attendance & CGPA Tracker + AI Money Coach Planner", label: "Get Tracker + Money Planner", short: "Get both" },
    "detox+job": { product: "college-survival-detox-job", name: "Attendance & CGPA Tracker + Digital Detox + Job Hunt Tracker", label: "Get all 3", short: "Get all 3" },
    "detox+money": { product: "college-survival-detox-money", name: "Attendance & CGPA Tracker + Digital Detox + AI Money Coach Planner", label: "Get all 3", short: "Get all 3" },
    "job+money": { product: "college-survival-job-money", name: "Attendance & CGPA Tracker + Job Hunt Tracker + AI Money Coach Planner", label: "Get all 3", short: "Get all 3" },
    "detox+job+money": { product: "college-survival-detox-job-money", name: "Attendance & CGPA Tracker + Digital Detox + Job Hunt Tracker + AI Money Coach Planner", label: "Get all 4", short: "Get all 4" },
  },
});

// NEET Study Tracker page: AI Study Prompts ₹39 and Digital Detox ₹39, only with the tracker.
setupAddons({
  source: "neet-tracker",
  basePrice: plannerPriceLive() ? 102 : 64,
  addons: [
    { id: "neet-prompts-addon", key: "prompts", price: 39, event: "AddStudyPromptsAddon", imgs: ["images/mk/study-prompts-1.jpg", "images/mk/study-prompts-2.jpg", "images/mk/study-prompts-5.jpg", "images/mk/study-prompts-6.jpg", "images/mk/study-prompts-7.jpg"] },
    { id: "neet-detox-addon", key: "detox", price: 39, event: "AddDetoxAddon", imgs: ["images/mk/digital-detox-1.jpg", "images/mk/digital-detox-2.jpg", "images/mk/digital-detox-3.jpg", "images/mk/digital-detox-4.jpg", "images/mk/digital-detox-6.jpg"] },
  ],
  combos: {
    "": { product: "neet-tracker", name: "NEET Study Tracker", label: "Get the tracker", short: "Get the tracker" },
    "prompts": { product: "neet-tracker-prompts", name: "NEET Study Tracker + AI Study Prompts", label: "Get Tracker + Prompts", short: "Get both" },
    "detox": { product: "neet-tracker-detox", name: "NEET Study Tracker + Digital Detox", label: "Get Tracker + Detox", short: "Get both" },
    "prompts+detox": { product: "neet-tracker-prompts-detox", name: "NEET Study Tracker + AI Study Prompts + Digital Detox", label: "Get all 3", short: "Get all 3" },
  },
});

// Student Budget Planner page: Attendance & CGPA Tracker ₹39 and Budget Meal Planner ₹39, only with the planner.
setupAddons({
  source: "student-budget",
  basePrice: plannerPriceLive() ? 70 : 44,
  addons: [
    { id: "sbp-att-addon", key: "att", price: 39, event: "AddAttendanceAddon", imgs: ["images/mk/college-survival-1.jpg", "images/mk/college-survival-2.jpg", "images/mk/college-survival-5.jpg", "images/mk/college-survival-6.jpg", "images/mk/college-survival-3.jpg"] },
    { id: "sbp-meal-addon", key: "meal", price: 39, event: "AddMealAddon", imgs: ["images/mk/meal-planner-1.jpg", "images/mk/meal-planner-7.jpg", "images/mk/meal-planner-4.jpg", "images/mk/meal-planner-3.jpg", "images/mk/meal-planner-6.jpg"] },
  ],
  combos: {
    "": { product: "student-budget", name: "Student Budget Planner", label: "Get the planner", short: "Get the planner" },
    "att": { product: "student-budget-att", name: "Student Budget Planner + Attendance & CGPA Tracker", label: "Get Planner + Attendance", short: "Get both" },
    "meal": { product: "student-budget-meal", name: "Student Budget Planner + Budget Meal Planner", label: "Get Planner + Meal Planner", short: "Get both" },
    "att+meal": { product: "student-budget-att-meal", name: "Student Budget Planner + Attendance & CGPA Tracker + Budget Meal Planner", label: "Get all 3", short: "Get all 3" },
  },
});

// Family Docs Tracker page: AI Money Coach Planner ₹58 and 2027 Year Reset ₹48, only with the tracker.
setupAddons({
  source: "family-docs",
  basePrice: plannerPriceLive() ? 125 : 78,
  addons: [
    { id: "fd-money-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
    { id: "fd-yr-addon", key: "yr", price: 48, event: "AddYearResetAddon", imgs: ["images/mk/year-reset-2027-1.jpg", "images/yr-phone-dashboard.jpg", "images/yr-app-goals.jpg", "images/yr-vision-phone.jpg", "images/yr-habits-phone.jpg", "images/mk/year-reset-2027-3.jpg"] },
  ],
  combos: {
    "":         { product: "family-docs", name: "Family Docs Tracker", label: "Get the tracker", short: "Get the tracker" },
    "money":    { product: "family-docs-money", name: "Family Docs Tracker + AI Money Coach Planner", label: "Get Tracker + Money Planner", short: "Get both" },
    "yr":       { product: "family-docs-yr", name: "Family Docs Tracker + 2027 Year Reset", label: "Get Tracker + Year Reset", short: "Get both" },
    "money+yr": { product: "family-docs-money-yr", name: "Family Docs Tracker + AI Money Coach Planner + 2027 Year Reset", label: "Get all 3", short: "Get all 3" },
  },
});

// AI Study Prompts page: Attendance & CGPA Tracker ₹39 and Digital Detox ₹39, only with the prompts.
setupAddons({
  source: "study-prompts",
  basePrice: plannerPriceLive() ? 125 : 78,
  addons: [
    { id: "asp-att-addon", key: "att", price: 39, event: "AddAttendanceAddon", imgs: ["images/mk/college-survival-1.jpg", "images/mk/college-survival-2.jpg", "images/mk/college-survival-3.jpg", "images/mk/college-survival-5.jpg", "images/mk/college-survival-6.jpg"] },
    { id: "asp-detox-addon", key: "detox", price: 39, event: "AddDetoxAddon", imgs: ["images/mk/digital-detox-1.jpg", "images/mk/digital-detox-2.jpg", "images/mk/digital-detox-3.jpg", "images/mk/digital-detox-4.jpg", "images/mk/digital-detox-6.jpg"] },
  ],
  combos: {
    "":          { product: "study-prompts", name: "AI Study Prompts", label: "Get the prompts", short: "Get the prompts" },
    "att":       { product: "study-prompts-att", name: "AI Study Prompts + Attendance & CGPA Tracker", label: "Get Prompts + Attendance", short: "Get both" },
    "detox":     { product: "study-prompts-detox", name: "AI Study Prompts + Digital Detox", label: "Get Prompts + Detox", short: "Get both" },
    "att+detox": { product: "study-prompts-att-detox", name: "AI Study Prompts + Attendance & CGPA Tracker + Digital Detox", label: "Get all 3", short: "Get all 3" },
  },
});

// Gym Progress Tracker page: Budget Meal Planner ₹39 and 2027 Year Reset ₹48, only with the gym tracker.
setupAddons({
  source: "gym-tracker",
  basePrice: plannerPriceLive() ? 134 : 84,
  addons: [
    { id: "gym-meal-addon", key: "meal", price: 39, event: "AddMealAddon", imgs: ["images/mk/meal-planner-1.jpg", "images/mk/meal-planner-7.jpg", "images/mk/meal-planner-4.jpg", "images/mk/meal-planner-3.jpg", "images/mk/meal-planner-6.jpg"] },
    { id: "gym-yr-addon", key: "yr", price: 48, event: "AddYearResetAddon", imgs: ["images/mk/year-reset-2027-1.jpg", "images/yr-phone-dashboard.jpg", "images/yr-app-goals.jpg", "images/yr-vision-phone.jpg", "images/yr-habits-phone.jpg", "images/mk/year-reset-2027-3.jpg"] },
  ],
  combos: {
    "":        { product: "gym-tracker", name: "Gym Progress Tracker", label: "Get the tracker", short: "Get the tracker" },
    "meal":    { product: "gym-tracker-meal", name: "Gym Progress Tracker + Budget Meal Planner", label: "Get Gym + Meal Planner", short: "Get both" },
    "yr":      { product: "gym-tracker-yr", name: "Gym Progress Tracker + 2027 Year Reset", label: "Get Gym + Year Reset", short: "Get both" },
    "meal+yr": { product: "gym-tracker-meal-yr", name: "Gym Progress Tracker + Budget Meal Planner + 2027 Year Reset", label: "Get all 3", short: "Get all 3" },
  },
});

// Medicine & Health Tracker page (₹86): Family Docs Tracker ₹48 and AI Money Coach Planner ₹58, only with the tracker.
setupAddons({
  source: "medicine-tracker",
  basePrice: 86,
  addons: [
    { id: "mht-docs-addon", key: "docs", price: 48, event: "AddFamilyDocsAddon", imgs: ["images/mk/family-docs-1.jpg", "images/mk/family-docs-2.jpg", "images/mk/family-docs-4.jpg", "images/mk/family-docs-5.jpg", "images/mk/family-docs-3.jpg", "images/mk/family-docs-6.jpg", "images/mk/family-docs-7.jpg"] },
    { id: "mht-money-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
  ],
  combos: {
    "":           { product: "medicine-tracker", name: "Medicine & Health Tracker", label: "Get the tracker", short: "Get the tracker" },
    "docs":       { product: "medicine-tracker-docs", name: "Medicine & Health Tracker + Family Docs Tracker", label: "Get Tracker + Family Docs", short: "Get both" },
    "money":      { product: "medicine-tracker-money", name: "Medicine & Health Tracker + AI Money Coach Planner", label: "Get Tracker + Planner", short: "Get both" },
    "docs+money": { product: "medicine-tracker-docs-money", name: "Medicine & Health Tracker + Family Docs Tracker + AI Money Coach Planner", label: "Get all 3", short: "Get all 3" },
  },
});

// House Construction Tracker page (₹87): AI Money Coach Planner ₹58 and Debt-Free Tracker ₹48, only with the tracker.
setupAddons({
  source: "house-tracker",
  basePrice: 87,
  addons: [
    { id: "hct-money-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
    { id: "hct-debt-addon", key: "debt", price: 48, event: "AddDebtTrackerAddon", imgs: ["images/dft4-hero.jpg", "images/dft4-laptop.jpg", "images/dft4-loans.jpg", "images/dft4-cards.jpg", "images/dft4-malayalam.jpg", "images/dft4-phones.jpg"] },
  ],
  combos: {
    "":           { product: "house-tracker", name: "House Construction Tracker", label: "Get the tracker", short: "Get the tracker" },
    "money":      { product: "house-tracker-money", name: "House Construction Tracker + AI Money Coach Planner", label: "Get Tracker + Planner", short: "Get both" },
    "debt":       { product: "house-tracker-debt", name: "House Construction Tracker + Debt-Free Tracker", label: "Get Tracker + Debt Tracker", short: "Get both" },
    "money+debt": { product: "house-tracker-money-debt", name: "House Construction Tracker + AI Money Coach Planner + Debt-Free Tracker", label: "Get all 3", short: "Get all 3" },
  },
});

// Business Order Book page: AI Money Coach Planner ₹58 and Debt-Free Tracker ₹48, only with the order book.
setupAddons({
  source: "order-book",
  basePrice: plannerPriceLive() ? 134 : 84,
  addons: [
    { id: "obk-money-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
    { id: "obk-debt-addon", key: "debt", price: 48, event: "AddDebtTrackerAddon", imgs: ["images/dft4-hero.jpg", "images/dft4-laptop.jpg", "images/dft4-loans.jpg", "images/dft4-cards.jpg", "images/dft4-malayalam.jpg", "images/dft4-phones.jpg"] },
  ],
  combos: {
    "":           { product: "order-book", name: "Business Order Book", label: "Get the order book", short: "Get the order book" },
    "money":      { product: "order-book-money", name: "Business Order Book + AI Money Coach Planner", label: "Get Order Book + Planner", short: "Get both" },
    "debt":       { product: "order-book-debt", name: "Business Order Book + Debt-Free Tracker", label: "Get Order Book + Debt Tracker", short: "Get both" },
    "money+debt": { product: "order-book-money-debt", name: "Business Order Book + AI Money Coach Planner + Debt-Free Tracker", label: "Get all 3", short: "Get all 3" },
  },
});

// Interview Guide page (₹135): Job Hunt Tracker ₹39 and AI Money Coach Planner ₹58, only with the guide.
setupAddons({
  source: "interview-guide",
  basePrice: 135,
  addons: [
    { id: "ig-job-addon", key: "job", price: 39, event: "AddJobTrackerAddon", imgs: ["images/jht-cover-v2.jpg", "images/jht-p-interviews.jpg", "images/jht-m-message.jpg", "images/jht-p-flatlay.jpg", "images/jht-p-laptop.jpg"] },
    { id: "ig-money-addon", key: "money", price: 58, event: "AddPlannerAddon", imgs: ["images/fp/fp2-cover.jpg", "images/fp/fp2-laptop.jpg", "images/fp/fp2-monthly.jpg", "images/fp/fp2-weekly.jpg", "images/fp/fp2-goals.jpg", "images/fp/fp2-coach.jpg", "images/fp/fp2-phones.jpg"] },
  ],
  combos: {
    "":          { product: "interview-guide", name: "Interview Guide", label: "Get the Interview Guide", short: "Get the guide" },
    "job":       { product: "interview-guide-job", name: "Interview Guide + Job Hunt Tracker", label: "Get Guide + Job Hunt Tracker", short: "Get both" },
    "money":     { product: "interview-guide-money", name: "Interview Guide + AI Money Coach Planner", label: "Get Guide + Money Planner", short: "Get both" },
    "job+money": { product: "interview-guide-job-money", name: "Interview Guide + Job Hunt Tracker + AI Money Coach Planner", label: "Get all 3", short: "Get all 3" },
  },
});

// PSC Exam Prep Tracker page (₹66): AI Study Prompts ₹39 and Student Budget Planner ₹39, only with it.
setupAddons({
  source: "psc-exam",
  basePrice: 66,
  addons: [
    { id: "psc-prompts-addon", key: "prompts", price: 39, event: "AddStudyPromptsAddon", imgs: ["images/mk/study-prompts-1.jpg", "images/mk/study-prompts-2.jpg", "images/mk/study-prompts-5.jpg", "images/mk/study-prompts-6.jpg", "images/mk/study-prompts-7.jpg"] },
    { id: "psc-budget-addon", key: "budget", price: 39, event: "AddStudentBudgetAddon", imgs: ["images/mk/student-budget-1.jpg", "images/mk/student-budget-3.jpg", "images/mk/student-budget-2.jpg", "images/mk/student-budget-6.jpg", "images/mk/student-budget-5.jpg"] },
  ],
  combos: {
    "": { product: "psc-exam", name: "PSC Exam Prep Tracker", label: "Get the tracker", short: "Get the tracker" },
    "prompts": { product: "psc-exam-prompts", name: "PSC Exam Prep Tracker + AI Study Prompts", label: "Get PSC + Prompts", short: "Get both" },
    "budget": { product: "psc-exam-budget", name: "PSC Exam Prep Tracker + Student Budget Planner", label: "Get PSC + Budget", short: "Get both" },
    "prompts+budget": { product: "psc-exam-prompts-budget", name: "PSC Exam Prep Tracker + AI Study Prompts + Student Budget Planner", label: "Get all 3", short: "Get all 3" },
  },
});

// ATS Resume Kit page (₹37): Interview Guide ₹99 and Job Hunt Tracker ₹39, only with it.
setupAddons({
  source: "ats-kit",
  basePrice: 37,
  addons: [
    { id: "ats-interview-addon", key: "interview", price: 99, event: "AddInterviewGuideAddon", imgs: ["images/ig2-home.jpg", "images/ig2-practise.jpg", "images/ig2-build.jpg", "images/ig2-coach.jpg", "images/ig2-malayalam.jpg", "images/ig2-phones.jpg", "images/ig2-laptop.jpg"] },
    { id: "ats-job-addon", key: "job", price: 39, event: "AddJobTrackerAddon", imgs: ["images/jht-cover-v2.jpg", "images/jht-p-interviews.jpg", "images/jht-m-message.jpg", "images/jht-p-flatlay.jpg", "images/jht-p-laptop.jpg"] },
  ],
  combos: {
    "": { product: "ats-kit", name: "ATS Resume Kit", label: "Get the kit", short: "Get the kit" },
    "interview": { product: "ats-kit-interview", name: "ATS Resume Kit + Interview Guide", label: "Get ATS + Interview", short: "Get both" },
    "job": { product: "ats-kit-job", name: "ATS Resume Kit + Job Hunt Tracker", label: "Get ATS + Job Hunt", short: "Get both" },
    "interview+job": { product: "ats-kit-interview-job", name: "ATS Resume Kit + Interview Guide + Job Hunt Tracker", label: "Get all 3", short: "Get all 3" },
  },
});

// ---------- Demo video on product pages ----------
// A muted, looping preview plays in the .demo-hero box once the page has loaded and it is near the screen (not on data saver
// or reduced motion: then the poster shows with a play button). Tapping it, or "Watch with sound",
// opens the full demo with sound in a pop-up. The full video only downloads when opened.
(function () {
  document.querySelectorAll(".demo-hero").forEach((box) => {
    const frame = box.querySelector(".demo-frame");
    const conn = navigator.connection || {};
    const lite = reduceMotion || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "");
    let preview = null;
    if (!lite) {
      const start = () => {
        preview = document.createElement("video");
        ["muted", "playsinline", "loop", "autoplay"].forEach((a) => preview.setAttribute(a, ""));
        preview.muted = true; preview.preload = "auto"; preview.src = box.dataset.demoPreview;
        preview.addEventListener("playing", () => frame.classList.add("playing"));
        frame.insertBefore(preview, frame.firstChild.nextSibling);
        const p = preview.play(); if (p && p.catch) p.catch(() => {});
      };
      // start only once the page has loaded and the video is near the screen
      const whenLoaded = (fn) => (document.readyState === "complete" ? fn() : window.addEventListener("load", fn));
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); whenLoaded(start); } }, { rootMargin: "300px 0px" });
        io.observe(frame);
      } else whenLoaded(start);
    }
    const open = () => {
      if (preview) preview.pause();
      const o = document.createElement("div");
      o.className = "demo-overlay"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Demo video");
      o.innerHTML = '<video controls playsinline autoplay preload="auto"></video><button class="demo-close" aria-label="Close video">&times;</button>';
      const v = o.querySelector("video"); v.src = box.dataset.demoFull; v.poster = box.dataset.demoPoster;
      const close = () => { v.pause(); v.removeAttribute("src"); v.load(); o.remove(); document.removeEventListener("keydown", esc); if (preview) { const p = preview.play(); if (p && p.catch) p.catch(() => {}); } };
      const esc = (e) => { if (e.key === "Escape") close(); };
      o.addEventListener("click", (e) => { if (e.target === o) close(); });
      o.querySelector(".demo-close").addEventListener("click", close);
      document.addEventListener("keydown", esc);
      document.body.appendChild(o); o.querySelector(".demo-close").focus();
      const p = v.play(); if (p && p.catch) p.catch(() => {});
      if (typeof fbq === "function") fbq("trackCustom", "WatchDemo", { product: box.dataset.product || "" });
    };
    frame.addEventListener("click", open);
    const btn = box.querySelector(".demo-sound"); if (btn) btn.addEventListener("click", open);
  });
})();

// ---------- Coupon box (any page with #coupon-box) ----------
// The server says whether a code works (api/check-coupon); the checkout checks it again.
// A link like page.html?coupon=RSRV fills in and applies the code automatically.
(function () {
  const box = document.getElementById("coupon-box"); if (!box) return;
  const input = document.getElementById("coupon-input"), msg = document.getElementById("coupon-msg");
  const priceEls = [document.querySelector(".price-block .now"), document.querySelector(".title-price b")].filter(Boolean);
  const product = box.dataset.product;
  const base = febPriceLive() && WIZ_FEB[product] ? String(WIZ_FEB[product]) : box.dataset.base;   // from 1 Feb 2027, the 1 Feb price
  async function apply(code) {
    code = String(code || "").trim(); if (!code) return;
    msg.textContent = "Checking…";
    try {
      const r = await fetch("/api/check-coupon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, productId: product, amount: parseInt(base, 10) * 100 }) });
      const d = await r.json();
      if (!d.ok) { window.WIZ_COUPON = null; msg.textContent = "That code isn't valid for this product."; box.classList.remove("ok"); }
      else {
        window.WIZ_COUPON = { code: d.code, off: d.off, pct: d.pct || 0 };
        const b = parseInt(base, 10), now = b - (d.pct ? Math.round((b * d.pct) / 100) : d.off / 100);
        priceEls.forEach((el) => { el.innerHTML = '<s class="coupon-was">₹' + base + "</s> ₹" + now; });
        msg.textContent = "Code " + d.code + " applied: " + (d.pct ? d.pct + "% off, " : "") + "₹" + now + " instead of ₹" + base + "." + (d.pct ? " Add-ons are " + d.pct + "% off too." : "");
        box.classList.add("ok"); input.value = d.code;
        if (typeof fbq === "function") fbq("trackCustom", "CouponApplied", { code: d.code, product });
      }
    } catch (e) { msg.textContent = "Couldn't check the code. Please try again."; }
    if (window.WIZ_REFRESH_PRICE) window.WIZ_REFRESH_PRICE();
  }
  document.getElementById("coupon-apply").addEventListener("click", () => apply(input.value));
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); apply(input.value); } });
  const fromLink = new URLSearchParams(location.search).get("coupon");
  if (fromLink) { box.open = true; input.value = fromLink; apply(fromLink); }
})();

// ---------- Offer countdowns (any .offer-countdown with data-deadline) ----------
document.querySelectorAll(".offer-countdown[data-deadline]").forEach((box) => {
  const end = Date.parse(box.dataset.deadline);
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const ms = end - Date.now();
    if (ms <= 0) { location.reload(); return; }   // reload so every price switches together
    const s = Math.floor(ms / 1000);
    box.querySelector(".pc-d").textContent = Math.floor(s / 86400);
    box.querySelector(".pc-h").textContent = pad(Math.floor((s % 86400) / 3600));
    box.querySelector(".pc-m").textContent = pad(Math.floor((s % 3600) / 60));
    box.querySelector(".pc-s").textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);
});

// ---------- Planner-buyer bundle offer page (bundle-offer.html?p=pay_...) ----------
(function () {
  const page = document.getElementById("offer-page");
  if (!page) return;
  // While the regular bundle is cheaper than this offer (the ₹749 sales), send buyers there.
  if (!bundleOfferLive()) { location.replace("/combo-all-4.html"); return; }
  const pid = new URLSearchParams(location.search).get("p") || "";
  const show = (id) => { ["offer-checking", "offer-valid", "offer-expired"].forEach((x) => { document.getElementById(x).hidden = x !== id; }); };
  fetch("/api/offer-status?p=" + encodeURIComponent(pid))
    .then((r) => r.json())
    .then((d) => {
      if (!d.valid) { show("offer-expired"); return; }
      show("offer-valid");
      document.querySelectorAll("button[data-product='combo-all-4-offer']").forEach((b) => { b.dataset.offer = pid; });
      const pad = (n) => String(n).padStart(2, "0");
      const tick = () => {
        const ms = d.expiresAt - Date.now();
        if (ms <= 0) { show("offer-expired"); return; }
        const s = Math.floor(ms / 1000);
        document.getElementById("of-h").textContent = pad(Math.floor(s / 3600));
        document.getElementById("of-m").textContent = pad(Math.floor((s % 3600) / 60));
        document.getElementById("of-s").textContent = pad(s % 60);
      };
      tick();
      setInterval(tick, 1000);
    })
    .catch(() => show("offer-expired"));
})();

// Backup for the "payment failed, try again" emails: GitHub's 30-minute timer doesn't always fire,
// so a visit to the site also asks for a sweep (at most once per visitor every 30 minutes; the server
// caches the result for 5 minutes and never emails the same order twice).
(function () {
  try {
    const last = +localStorage.getItem("wizSweep") || 0;
    if (Date.now() - last < 30 * 60 * 1000) return;
    localStorage.setItem("wizSweep", String(Date.now()));
  } catch (e) { /* storage blocked: still fine to ask once */ }
  const go = () => fetch("/api/failed-sweep", { keepalive: true }).catch(() => {});
  if ("requestIdleCallback" in window) requestIdleCallback(() => setTimeout(go, 4000));
  else setTimeout(go, 6000);
})();

// ---------- "Most picked combo" box under the add-ons ----------
// <div class="combo-pick" data-combo-sales="money-planner-debt-yr" data-addons="debt-addon,pl-yr-addon">
// Shows how many real orders of that exact combo came in the last 24 hours (hidden if fewer than 3),
// and its button ticks every add-on in the combo.
(function () {
  document.querySelectorAll(".combo-pick[data-combo-sales]").forEach((box) => {
    const ids = (box.dataset.addons || "").split(",").filter(Boolean);
    const btn = box.querySelector(".cp-btn");
    const checks = () => ids.map((id) => document.getElementById(id + "-check")).filter(Boolean);
    const sync = () => {
      const all = checks().length && checks().every((c) => c.checked);
      box.classList.toggle("is-added", !!all);
      btn.textContent = all ? "✓ Both added · tap Buy below" : "Add both to my order";
    };
    btn.addEventListener("click", () => {
      ids.forEach((id) => { const c = document.getElementById(id + "-check"); const t = document.querySelector("#" + id + " .tick"); if (c && !c.checked && t) t.click(); });
      sync();
      const buy = document.getElementById("buy-btn");
      if (buy) buy.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    checks().forEach((c) => c.addEventListener("change", sync));
    document.addEventListener("click", () => setTimeout(sync, 0));
    // Load the count now, then refresh it every 2 minutes while the page is open (and when the buyer
    // comes back to the tab); a new number pops briefly so people notice others are buying.
    const n = box.querySelector(".cp-n");
    const load = () => fetch("/api/recent-orders?product=" + encodeURIComponent(box.dataset.comboSales) + "&days=2&t=" + Math.floor(Date.now() / 120000))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !(d.last24h >= 3)) return;
        const changed = !box.hidden && n.textContent !== String(d.last24h);
        n.textContent = d.last24h;
        sync();
        box.hidden = false;
        if (changed) { n.classList.remove("cp-pop"); void n.offsetWidth; n.classList.add("cp-pop"); }
      })
      .catch(() => {});
    load();
    setInterval(() => { if (!document.hidden) load(); }, 120000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
  });
})();

// ---------- Product search ----------
// A search button on the homepage (hero bar + the sticky category menu) and on every product page (top bar).
// The product list is read from the homepage cards, so a product added to the homepage is searchable at once.
(function () {
  const SVG = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
  // Extra words people type that aren't in a product's name or description.
  const KEYWORDS = {
    "money-planner": "budget expense expenses spending salary savings save finance planner money coach daily monthly kanakku പണം ബജറ്റ്",
    "debt-free-tracker": "loan loans emi credit card debt gold loan chitty kuri repay interest കടം വായ്പ",
    "student-budget": "student pocket money hostel college budget expenses",
    "college-survival": "attendance cgpa sgpa college bunk 75% marks semester",
    "board-exam-tracker": "board exam sslc plus two 10th 12th cbse study plan revision",
    "neet-tracker": "neet medical entrance biology physics chemistry mock test",
    "psc-exam": "psc kerala psc ssc ibps bank exam government job study plan",
    "study-prompts": "ai chatgpt prompts study notes exam",
    "ats-kit": "resume cv ats job apply template",
    "interview-guide": "interview questions hr job practice",
    "job-hunt-tracker": "job applications follow up hunt career",
    "offer-check": "salary ctc in hand offer letter compare tax",
    "medicine-tracker": "medicine tablets dose health bp sugar diabetes doctor parents amma achan മരുന്ന്",
    "family-docs": "documents aadhaar pan insurance policy certificates renewal family",
    "house-tracker": "house home construction build building contractor materials veedu വീട്",
    "wedding-planner": "wedding marriage kalyanam guests budget vendors kerala wedding കല്യാണം",
    "meal-planner": "meal food recipes grocery cooking diet menu",
    "gym-tracker": "gym workout fitness exercise weights strength",
    "digital-detox": "phone addiction screen time social media detox habit",
    "year-reset-2027": "new year 2027 goals habits vision board resolution",
    "order-book": "business orders customers home business baking tailoring small business",
    "abroad-file": "abroad file study abroad studying abroad overseas education foreign university admission application deadline uk germany canada ireland usa australia new zealand ielts sop lor documents checklist passport education loan emi moratorium interest student visa nursing abroad parents അബ്രോഡ് വിദേശ പഠനം വിദ്യാഭ്യാസ വായ്പ",
    "bridal-date-book": "bridal date book makeup artist mua bridal makeup mehendi mehndi henna artist booking diary bookings calendar date free enquiry hold date wedding engagement reception kalyanam nischayam time plan leave home clash advance balance payment reminder whatsapp beautician salon ബ്രൈഡൽ മേക്കപ്പ് മെഹന്തി കല്യാണം ബുക്കിംഗ് ഡേറ്റ് അഡ്വാൻസ്",
    "free-days": "free days quit counter quit tracker quit smoking stop smoking quit drinking stop drinking alcohol sober sobriety sober days days without smoking cigarette beedi vape chewing tobacco tobacco quit date streak cravings craving timer wait it out slip relapse money saved money kept treat jar habit tracker bad habit betting gaming de-addiction milestones pin lock discreet private helpline tele-manas ini venda ഇനി വേണ്ട പുകവലി പുകവലി നിർത്താൻ മദ്യം കുടി നിർത്താൻ പുകയില ലഹരി കൊതി ശീലം ഫ്രീ ദിവസങ്ങൾ",
    "office-claim-book": "office claim book office claims expense claim expense tracker work expenses reimbursement reimbursement tracker office expenses travel allowance ta da conveyance local conveyance fuel claim petrol km per km bike car auto fare bus train food allowance lunch hotel courier phone bill recharge parking toll client gift bills receipts bill photo missing bill over limit claim sheet month sheet a4 print pdf csv excel submitted paid pending short paid part paid rejected advance trip advance company owes salary sales executive field staff medical rep marketing employee claim deadline reminder ഓഫീസ് ക്ലെയിം ക്ലെയിം ചെലവ് ഓഫീസ് ചെലവ് യാത്രാ ചെലവ് യാത്രാബത്ത ബിൽ ഫ്യുവൽ പെട്രോൾ കമ്പനി അഡ്വാൻസ് റീഇംബേഴ്സ്മെന്റ് മലയാളം malayalam",
    "cab-driver-book": "cab driver earnings book taxi driver cab driver auto driver auto rickshaw bike taxi ride app driver gig worker driver income earnings tracker take home take-home daily earnings shift log trip log fares commission pass subscription platform fee payout check fuel cng diesel petrol ev electric mileage running cost per km per hour emi car loan toll fastag challan permit insurance puc rc fitness psv badge renewal reminder outstation duty bata night halt quote rate card invoice upi qr cash in hand expense tracker profit and loss month close income summary ca owner driver settlement e-shram kerala malayalam hindi ടാക്സി ഡ്രൈവർ ഓട്ടോ ഡ്രൈവർ കാബ് ഡ്രൈവർ വരുമാനം കമ്മീഷൻ ഇന്ധനം ടാക്സി വരുമാനം टैक्सी ड्राइवर ऑटो ड्राइवर कमाई",
    "savings-challenge": "2027 savings challenge saving challenge 52 week challenge 52-week money challenge 100 envelope challenge envelope savings daily savings money challenge save money new year resolution goal savings goal piggy bank cash box kudukka no spend no-spend january no spend challenge 24 hour rule impulse buying streak mini challenge budget weekly savings tracker സേവിംഗ്സ് ചലഞ്ച് സമ്പാദ്യം പണം സേവ് നോ സ്പെൻഡ് കുടുക്ക",
    "current-bill-kaaval": "current bill kaaval kseb electricity bill calculator power bill meter reading units 500 units slab tariff kerala estimate projected bill two month bimonthly single phase three phase ac fan fridge water heater save electricity fuel surcharge kserc കറന്റ് ബിൽ കാവൽ വൈദ്യുതി ബിൽ മീറ്റർ റീഡിംഗ് യൂണിറ്റ്",
    "vehicle-book": "vehicle book bike car scooter motorcycle two wheeler expense tracker fuel petrol diesel cng ev electric mileage km per litre cost per km service reminder insurance puc pollution certificate rc road tax emi vehicle loan tyres battery kerala വണ്ടി ബുക്ക് വാഹനം പെട്രോൾ സർവീസ് ഇൻഷുറൻസ് മൈലേജ്",
    "small-stay-book": "small stay book homestay guesthouse guest house hotel rooms booking calendar double booking airbnb booking.com vrbo host channel manager availability block dates ics calendar import cleaning checklist guest register whatsapp messages deposit balance occupancy income kerala tourism ഹോംസ്റ്റേ ബുക്കിംഗ്",
    "subscription-check": "subscription check subscription tracker free trial trials autopay upi autopay mandate e-mandate auto debit recurring payments netflix spotify youtube premium prime hotstar ott cancel subscription play store app store renewal reminder money saving സബ്സ്ക്രിപ്ഷൻ ഓട്ടോപേ",
    "trade-diary": "trade diary trading journal trading diary trade log f&o options futures intraday nifty banknifty zerodha tradebook daily loss limit stop loss discipline revenge trading checklist p&l charges brokerage ട്രേഡ് ഡയറി ട്രേഡിങ്",
    "debt-free-kit": "debt free kit 2027 bundle combo pack debt-free tracker panayam book loan emi credit card gold loan gold pledge chitty kuri pay later bnpl lent borrowed due dates what to clear first interest ksfe co-op bank kerala gulf malayalam",
    "panayam-book": "panayam gold loan gold pledge pawn jewel loan gold rate interest renewal due date ksfe co-op bank muthoot manappuram ltv loan to value sovereign pavan gold locker ornaments പണയം സ്വർണപ്പണയം സ്വർണം പവൻ",
    "period-diary": "period tracker period diary menstrual cycle menstruation periods calendar next period date pms cramps pain mood women health pads iron tablet irregular periods teen first period doctor gynaecologist പീരിയഡ് ആർത്തവം മാസമുറ",
    "challenge-tracker": "75 day challenge 75 hard 75 soft habit tracker daily habits streak routine fitness workout water reading self improvement discipline new year resolution 30 day 21 day ചലഞ്ച് ശീലം",
    "gulf-family-money": "gulf nri pravasi expat abroad dubai uae saudi qatar kuwait oman bahrain remittance money sent home family budget emi chitty ksfe gold savings aed sar dirham riyal dinar പ്രവാസി ഗൾഫ് പണം",
    "baby-day-log": "baby newborn infant feed feeding breastfeeding bottle nappy diaper sleep tracker log parents mother amma kunju vavu കുഞ്ഞ് first year milestones vaccine",
    "my-day": "daily planner to do todo tasks schedule habits habit tracker calendar routine productivity organiser shopping list diary dinacharya ദിവസം",
    "solo-travel": "travel trip tour solo backpacking itinerary packing holiday yathra യാത്ര",
    "affirmation-cards": "affirmations mindset printable cards",
    "zero-to-trader": "stock market trading beginner shares nse bse invest",
    "screener-guide": "stock screener nse stocks swing trading",
    "chart-setups-bible": "chart patterns technical analysis trading",
    "price-action-strategies": "price action trading strategies candlestick",
  };
  const SUGGEST = ["Budget", "Loan / EMI", "Exam", "Resume", "Medicine", "Travel", "Wedding", "Trading"];
  const norm = (t) => String(t || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&amp;/g, "&");
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let index = null, loading = null;

  function readCards(doc) {
    const seen = {}, out = [];
    doc.querySelectorAll(".gcard").forEach((card) => {
      const a = card.querySelector("a.g-img[href]"); if (!a) return;
      const url = a.getAttribute("href"); if (seen[url]) return; seen[url] = 1;
      const img = card.querySelector("img"), name = card.querySelector("h3");
      const now = card.querySelector(".g-price .now");
      let shown = now ? now.textContent : "";
      if (now && doc !== document) {   // the homepage read from the network: its scripts haven't set today's prices
        const later = now.querySelector("[data-later]"), feb = now.closest("[data-feb]") || now.querySelector("[data-feb]");
        if (later && plannerPriceLive()) shown = later.dataset.later;
        if (newPricesLive() && !card.closest("[data-price-fixed]")) shown = newPriceText(shown);
        if (febPriceLive()) shown = feb ? feb.dataset.feb : febText(shown);
      }
      const m = /₹\s*[\d,]+/.exec(shown);
      const slug = url.replace(/^\//, "").replace(/\.html$/, "");
      const item = {
        url, slug, name: name ? name.textContent.trim() : slug,
        desc: (card.querySelector(".g-desc") || {}).textContent || "",
        meta: (card.querySelector(".g-meta") || {}).textContent || "",
        img: img ? img.getAttribute("src") : "", price: m ? m[0].replace(/\s/g, "") : "",
      };
      item.hay = norm([item.name, item.desc, item.meta, KEYWORDS[slug] || ""].join(" "));
      item.nameN = norm(item.name);
      const split = (t) => t.split(/[^\p{L}\p{M}\p{N}%+]+/u).filter(Boolean);
      item.words = split(item.hay); item.nameW = split(item.nameN);
      out.push(item);
    });
    return out;
  }
  function getIndex() {
    if (index) return Promise.resolve(index);
    if (document.querySelector(".gcard a.g-img")) { index = readCards(document); return Promise.resolve(index); }
    if (!loading) loading = fetch("/").then((r) => r.text()).then((html) => {
      index = readCards(new DOMParser().parseFromString(html, "text/html")); return index;
    }).catch(() => { loading = null; return []; });
    return loading;
  }
  function find(q) {
    const words = norm(q).split(/[\s/,]+/).filter(Boolean);
    if (!words.length) return [];
    return index.map((it) => {
      let score = 0;
      for (const w of words) {
        // words match from their start ("exam" finds "exams", not "example"); the name counts most
        const stem = w.length > 3 && /s$/.test(w) ? w.slice(0, -1) : w;   // "loans" → "loan"
        if (it.nameW.some((x) => x.startsWith(w) || x.startsWith(stem))) score += 5;
        else if (it.words.some((x) => (x.startsWith(w) && x.length - w.length <= 2) || x === stem)) score += 1;   // "exam" → "exams", not "example"
        else return null;   // every word has to match somewhere
      }
      return { it, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).map((x) => x.it);
  }

  let box, input, list, lastTracked = "";
  function build() {
    box = document.createElement("div");
    box.className = "srch"; box.id = "site-search"; box.hidden = true;
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Search products");
    box.innerHTML =
      '<div class="srch-panel">' +
        '<div class="srch-bar">' + SVG +
          '<input type="search" id="srch-input" placeholder="Search products: budget, exam, resume…" autocomplete="off" enterkeyhint="go" aria-label="Search products" aria-controls="srch-list" />' +
          '<button type="button" class="srch-x" aria-label="Close search">&times;</button>' +
        "</div>" +
        '<div class="srch-list" id="srch-list" role="listbox"></div>' +
      "</div>";
    document.body.appendChild(box);
    input = box.querySelector("input"); list = box.querySelector(".srch-list");
    box.querySelector(".srch-x").addEventListener("click", close);
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    input.addEventListener("input", show);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { const first = list.querySelector("a.srch-item"); if (first) { e.preventDefault(); first.click(); } }
      if (e.key === "Escape") close();
    });
    list.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-q]");
      if (chip) { input.value = chip.dataset.q; show(); input.focus(); return; }
      const a = e.target.closest("a.srch-item");
      if (a && typeof fbq === "function") fbq("track", "Search", { search_string: input.value.trim(), content_ids: [a.dataset.slug] });
    });
  }
  function row(it) {
    return '<a class="srch-item" role="option" href="' + esc(it.url) + '" data-slug="' + esc(it.slug) + '">' +
      (it.img ? '<img src="' + esc(it.img) + '" alt="" width="64" height="48" loading="lazy" />' : "") +
      '<span class="srch-txt"><b>' + esc(it.name) + "</b><small>" + esc(it.desc) + "</small></span>" +
      (it.price ? '<span class="srch-price">' + esc(it.price) + "</span>" : "") + "</a>";
  }
  function show() {
    const q = input.value.trim();
    if (!index) { list.innerHTML = '<p class="srch-note">Loading products…</p>'; getIndex().then(show); return; }
    if (!q) {
      list.innerHTML = '<p class="srch-k">Popular searches</p><div class="srch-chips">' +
        SUGGEST.map((s) => '<button type="button" data-q="' + esc(s) + '">' + esc(s) + "</button>").join("") + "</div>" +
        '<p class="srch-k">All products (' + index.length + ")</p>" + index.map(row).join("");
      return;
    }
    const hits = find(q);
    if (hits.length) { list.innerHTML = '<p class="srch-k">' + hits.length + " result" + (hits.length > 1 ? "s" : "") + "</p>" + hits.map(row).join(""); }
    else {
      list.innerHTML = '<p class="srch-note">No product matches “' + esc(q) + '”. Try another word, or ask us on WhatsApp.</p>' +
        '<a class="srch-wa" target="_blank" rel="noopener" href="' + esc(waLink("Hi! I searched your site for \"" + q + "\". Do you have something for this?")) + '">Ask on WhatsApp</a>' +
        '<div class="srch-chips">' + SUGGEST.map((s) => '<button type="button" data-q="' + esc(s) + '">' + esc(s) + "</button>").join("") + "</div>";
    }
    clearTimeout(show.t);
    show.t = setTimeout(() => { if (q.length > 2 && q !== lastTracked && typeof fbq === "function") { lastTracked = q; fbq("track", "Search", { search_string: q }); } }, 1500);
  }
  let opener = null;
  function open(e) {
    if (e) e.preventDefault();
    if (!box) build();
    opener = document.activeElement;
    box.hidden = false; document.documentElement.classList.add("srch-open");
    requestAnimationFrame(() => box.classList.add("on"));
    input.focus(); input.select(); show();
  }
  function close() {
    if (!box || box.hidden) return;
    box.classList.remove("on"); box.hidden = true; document.documentElement.classList.remove("srch-open");
    if (opener && opener.focus) opener.focus();
  }
  window.openSiteSearch = open;

  // Buttons: homepage hero + sticky category menu; product pages' top bar.
  function btn(cls, label, text) {
    const b = document.createElement("button");
    b.type = "button"; b.className = cls; b.setAttribute("aria-label", label);
    b.innerHTML = SVG + (text ? "<span>" + text + "</span>" : "");
    b.addEventListener("click", open);
    return b;
  }
  const cta = document.querySelector(".h2-cta");
  if (cta) cta.insertAdjacentElement("afterend", btn("srch-hero", "Search products", "Search products: budget, exam, resume…"));
  const home = document.querySelector(".cat-nav .nav-home");
  if (home) home.insertAdjacentElement("afterend", btn("srch-chip", "Search products", "Search"));
  const brand = document.querySelector(".topbar > .brand");
  if (brand) {
    const wrap = document.createElement("div"); wrap.className = "tb-right";
    brand.parentNode.insertBefore(wrap, brand); wrap.appendChild(btn("srch-icon", "Search products")); wrap.appendChild(brand);
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || "")) && !e.target.isContentEditable) open(e);
    else if (e.key === "Escape") close();
  });
})();

// ---------- Google product details (structured data) ----------
// Tells Google the product's name, pictures and the price shown on the page right now (sale included),
// so search results can show "₹166 · In stock". Built after the sale script has set the price.
(function () {
  const box = document.getElementById("buy-box");
  const btn = document.getElementById("buy-btn");
  if (!btn || document.getElementById("ld-product")) return;
  const build = () => {
    const nowEl = box.querySelector(".price-block .now") || document.querySelector(".sticky-bar .now");
    const price = nowEl && (nowEl.textContent.match(/₹\s*([\d,]+)/) || [])[1];
    if (!price) return;
    const meta = (sel) => { const m = document.querySelector(sel); return m ? m.getAttribute("content") : ""; };
    const images = Array.from(document.querySelectorAll('meta[property="og:image"]')).map((m) => m.getAttribute("content")).filter(Boolean).slice(0, 6);
    const canonical = (document.querySelector('link[rel="canonical"]') || {}).href || location.origin + location.pathname;
    const h1 = document.querySelector("h1");
    const data = {
      "@context": "https://schema.org", "@type": "Product",
      name: (btn.dataset.name || (h1 ? h1.textContent : document.title)).replace(/\s+/g, " ").trim(),
      description: meta('meta[name="description"]'),
      image: images, sku: btn.dataset.product, url: canonical,
      brand: { "@type": "Brand", name: "Wiz Designs" },
      offers: { "@type": "Offer", price: price.replace(/,/g, ""), priceCurrency: "INR", availability: "https://schema.org/InStock", url: canonical,
        seller: { "@type": "Organization", name: "Wiz Designs" } },
    };
    const sc = document.createElement("script");
    sc.type = "application/ld+json"; sc.id = "ld-product"; sc.textContent = JSON.stringify(data);
    document.head.appendChild(sc);
  };
  if (document.readyState === "complete") setTimeout(build, 300);
  else window.addEventListener("load", () => setTimeout(build, 300));
})();
