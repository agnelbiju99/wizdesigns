/* Christmas Sale, until 31 Dec 2026, 11:59 PM IST. (Ran as the Winter Sale until 15 Dec, then the Christmas Sale until
   25 Dec; it ended then and came back on 29 Dec for the rest of the year.)
   Prices don't change: this only shows a struck-out "was" price next to every price (the price that makes today's
   price 45% off, rounded to the rupee), a "45% off" tag, and a countdown in each buy box and on the homepage.
   Loaded after assets/wiz.js (so it reads the final prices). After the deadline it does nothing, and an open page
   reloads at that moment so the sale look goes away everywhere at once. To end it early, change END. */
(function () {
  const END = Date.parse("2026-12-31T18:30:00Z");   // 1 Jan 2027, 12:00 AM IST
  const OFF = 0.45;
  const PLANNER_OFF = 0.65;   // the AI Money Coach Planner shows 65% off (₹166 now, ₹474 struck out)
  if (Date.now() >= END) return;

  const css = `
  .ws-cd{margin:0 0 14px;padding:12px 12px 13px;border-radius:14px;text-align:center;position:relative;overflow:hidden;
    background:linear-gradient(135deg,rgba(120,190,255,.14),rgba(232,196,106,.10));border:1px solid rgba(150,205,255,.38)}
  .ws-cd .ws-t{font-size:13.5px;line-height:1.5;color:var(--text-2,#cfd6df);margin:0 0 10px}
  .ws-cd .ws-t b{color:var(--text,#fff)}
  .ws-cd .ws-name{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#9FD3FF;margin-bottom:4px}
  .ws-timer{display:flex;justify-content:center;gap:8px}
  .ws-timer span{min-width:56px;padding:7px 4px;border-radius:10px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.12);
    display:flex;flex-direction:column;align-items:center;font-size:10.5px;color:var(--muted,#9aa4ae);text-transform:uppercase;letter-spacing:.8px}
  .ws-timer b{font-family:var(--font-display,inherit);font-size:21px;color:var(--text,#fff);letter-spacing:0;font-variant-numeric:tabular-nums}
  .ws-bar{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0 8px;padding:8px 14px;border-radius:999px;
    background:linear-gradient(135deg,rgba(120,190,255,.16),rgba(232,196,106,.12));border:1px solid rgba(150,205,255,.4);font-size:13.5px;color:var(--text,#fff)}
  .ws-bar b{color:#9FD3FF}
  .ws-bar .ws-left{font-variant-numeric:tabular-nums;color:var(--text-2,#cfd6df)}
  @media (max-width:480px){.ws-bar{font-size:12.5px;padding:7px 12px;gap:6px;flex-wrap:nowrap;white-space:nowrap}}
  @media (max-width:374px){.ws-bar{flex-wrap:wrap;white-space:normal;max-width:calc(100vw - 24px)}}
  .ws-strike{color:var(--muted,#9aa4ae);text-decoration:line-through;font-weight:600}
  .price-block .ws-strike{font-size:20px;margin-right:2px}
  .g-price .ws-strike{font-size:14px}
  .sp .ws-strike{font-size:12px;display:block}
  .op-price .ws-strike{font-size:11.5px}
  .title-price .ws-strike{font-size:.85em;margin-right:4px}
  .ws-off{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9FD3FF;border:1px solid rgba(150,205,255,.5);
    padding:3px 8px;border-radius:999px;align-self:center;white-space:nowrap}
  .title-price .ws-off{margin-left:6px;vertical-align:2px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const num = (t) => { const m = /₹\s*([\d,]+)/.exec(t || ""); return m ? Number(m[1].replace(/,/g, "")) : 0; };
  const rs = (n) => "₹" + n.toLocaleString("en-IN");
  const was = (p, off) => Math.round(p / (1 - off));
  const pct = (off) => Math.round(off * 100) + "%";
  // which "% off" a price box gets: the planner's own boxes get PLANNER_OFF, everything else OFF
  const onPlannerPage = /^\/money-planner(\.html)?$/.test(location.pathname);
  function offFor(box) {
    if (onPlannerPage && box.closest(".title-price, .sticky-bar, .buy-box")) return PLANNER_OFF;
    for (let el = box, i = 0; el && el !== document.body && i < 5; el = el.parentElement, i++) {
      const prod = el.querySelector("[data-product]"), name = el.querySelector(".op-name"), link = el.querySelector("a.g-img[href]");
      if (prod || name || link) {
        const isPlanner = (prod && /^money-planner/.test(prod.dataset.product)) || (name && /Money Coach Planner/.test(name.textContent)) ||
          (link && /money-planner/.test(link.getAttribute("href")));
        return isPlanner ? PLANNER_OFF : OFF;
      }
    }
    return OFF;
  }
  // the Debt-Free Kit shows its real saving (₹213 for both apps bought separately), not the sale look
  function isKit(box) {
    for (let el = box, i = 0; el && el !== document.body && i < 5; el = el.parentElement, i++) {
      const prod = el.querySelector("[data-product]"), link = el.querySelector("a[href]");
      if (prod) return prod.dataset.product === "debt-free-kit";
      if (link) return /debt-free-kit/.test(link.getAttribute("href"));
    }
    return /^\/debt-free-kit(\.html)?$/.test(location.pathname);
  }
  const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };

  function mark(now, box, opts) {
    if (now.dataset.ws) return;
    const p = num(now.textContent); if (!(p > 0)) return;
    if (isKit(box)) { now.dataset.ws = "kit"; return; }
    now.dataset.ws = "1";
    const off = offFor(box);
    const w = was(p, off);
    const old = box.querySelector(".strike:not(.ws-strike)");
    if (old && num(old.textContent) >= w) return;          // a bigger real "was" price is already there
    if (old) old.remove();
    now.before(make(opts.tag || "span", "ws-strike", rs(w)));
    if (opts.badge) {
      const b = box.querySelector(".save-badge");
      if (b) { b.dataset.wsWas = b.textContent; b.textContent = pct(off) + " OFF"; }
      else now.after(make("span", "save-badge", pct(off) + " OFF"));
    } else if (opts.tag_off) {
      if (!box.querySelector(".g-off, .ws-off")) now.after(make("span", "ws-off", pct(off) + " off"));
    }
  }
  function apply() {
    // a struck-out price never shows next to a bigger price (e.g. the sticky bar after add-ons are ticked)
    document.querySelectorAll(".ws-strike").forEach((x) => {
      const n = x.nextElementSibling; if (!n) return;
      const hide = num(n.textContent) >= num(x.textContent);
      if ((x.style.display === "none") !== hide) x.style.display = hide ? "none" : "";
    });
    document.querySelectorAll(".price-block .now").forEach((n) => mark(n, n.closest(".price-block"), { badge: true }));
    document.querySelectorAll(".g-price .now").forEach((n) => {
      const box = n.closest(".g-price"); box.querySelectorAll(".g-off").forEach((x) => x.remove());
      mark(n, box, { tag_off: true });
    });
    document.querySelectorAll(".sticky-bar .sp .now").forEach((n) => mark(n, n.closest(".sp"), {}));
    document.querySelectorAll(".op-price .now").forEach((n) => mark(n, n.closest(".op-price"), {}));
    document.querySelectorAll(".title-price > b").forEach((n) => {
      const box = n.parentElement; box.querySelectorAll(".off-tag").forEach((x) => x.remove());
      mark(n, box, { tag: "s", tag_off: true });
    });
  }

  // countdowns: one in each buy box, a slim bar on the homepage
  const D = '<span><b class="ws-d">0</b>days</span><span><b class="ws-h">00</b>hrs</span><span><b class="ws-m">00</b>min</span><span><b class="ws-s">00</b>sec</span>';
  document.querySelectorAll(".buy-box").forEach((bb) => {
    if (bb.querySelector(".ws-cd") || bb.querySelector('[data-product="debt-free-kit"]')) return;
    const c = document.createElement("div"); c.className = "ws-cd";
    c.innerHTML = '<span class="ws-name">🎄 Christmas Sale</span><p class="ws-t"><b>' + (bb.querySelector('[data-product^="money-planner"]') ? pct(PLANNER_OFF) : pct(OFF)) + ' off</b> until <b>31 Dec, 11:59 PM IST</b>.</p><div class="ws-timer" aria-live="off">' + D + "</div>";
    const after = bb.querySelector(".sales-badge");
    if (after) after.after(c); else bb.prepend(c);
  });
  const pill = document.getElementById("orders-pill");
  if (pill && !document.querySelector(".ws-bar")) {
    const bar = document.createElement("div"); bar.className = "ws-bar";
    bar.innerHTML = '🎄 <b>Christmas Sale</b> · 45% off <span class="ws-left">· ends in <span class="ws-d">0</span>d <span class="ws-h">00</span>h <span class="ws-m">00</span>m <span class="ws-s">00</span>s</span>';
    pill.after(bar);
    if (getComputedStyle(pill.parentElement).display !== "flex") bar.style.display = "flex", bar.style.width = "fit-content";
  }
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const ms = END - Date.now();
    if (ms <= 0) { location.reload(); return; }
    const s = Math.floor(ms / 1000);
    const v = { d: Math.floor(s / 86400), h: pad(Math.floor((s % 86400) / 3600)), m: pad(Math.floor((s % 3600) / 60)), s: pad(s % 60) };
    for (const k in v) document.querySelectorAll(".ws-" + k).forEach((e) => { e.textContent = v[k]; });
  }
  apply(); tick(); setInterval(tick, 1000);
  // prices drawn later by the page's script (finder results, new releases, product pickers)
  let t = null;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(apply, 60); }).observe(document.body, { childList: true, subtree: true });
})();
