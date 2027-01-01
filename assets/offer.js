/* New Year offer, until 31 Jan 2027, 11:59 PM IST: today's prices stay until then, and from 1 Feb 2027, 12:00 AM IST
   the prices go up. The 1 Feb prices are in assets/wiz.js (WIZ_FEB, FEB_TEXT); the server charges them from that
   moment (api/create-order.js FEB_AMOUNTS), and wiz.js shows them, without this script.
   Until then this shows, next to each price, the 1 Feb price struck out and marked "from 1 Feb", how much less
   today's price is, and a countdown to the rise in each buy box and on the homepage.
   After the deadline it does nothing, and an open page reloads at that moment so the new prices show everywhere.
   Loaded after assets/wiz.js. Replaces assets/winter.js (the Christmas sale, ended 31 Dec 2026). */
(function () {
  const END = window.WIZ_FEB_AT;
  const FEB = window.WIZ_FEB, TXT = window.WIZ_FEB_TEXT;
  if (!END || !FEB || !TXT || Date.now() >= END) return;

  const css = `
  .ws-cd{margin:0 0 14px;padding:12px 12px 13px;border-radius:14px;text-align:center;position:relative;overflow:hidden;
    background:linear-gradient(135deg,rgba(232,196,106,.14),rgba(255,231,163,.06));border:1px solid rgba(232,196,106,.45)}
  .ws-cd .ws-t{font-size:13.5px;line-height:1.5;color:var(--text-2,#cfd6df);margin:0 0 10px}
  .ws-cd .ws-t b{color:var(--text,#fff)}
  .ws-cd .ws-name{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#F3D58A;margin-bottom:4px}
  .ws-timer{display:flex;justify-content:center;gap:8px}
  .ws-timer span{min-width:56px;padding:7px 4px;border-radius:10px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.12);
    display:flex;flex-direction:column;align-items:center;font-size:10.5px;color:var(--muted,#9aa4ae);text-transform:uppercase;letter-spacing:.8px}
  .ws-timer b{font-family:var(--font-display,inherit);font-size:21px;color:var(--text,#fff);letter-spacing:0;font-variant-numeric:tabular-nums}
  .ws-bar{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0 8px;padding:8px 14px;border-radius:999px;
    background:linear-gradient(135deg,rgba(232,196,106,.16),rgba(255,231,163,.07));border:1px solid rgba(232,196,106,.45);font-size:13.5px;color:var(--text,#fff)}
  .ws-bar b{color:#F3D58A}
  .ws-bar .ws-left{font-variant-numeric:tabular-nums;color:var(--text-2,#cfd6df)}
  @media (max-width:480px){.ws-bar{font-size:12.5px;padding:7px 12px;gap:6px;flex-wrap:nowrap;white-space:nowrap}}
  @media (max-width:374px){.ws-bar{flex-wrap:wrap;white-space:normal;max-width:calc(100vw - 24px)}}
  .ny-was{display:inline-flex;flex-direction:column;align-items:flex-start;line-height:1.05;margin-right:6px;vertical-align:middle}
  .ny-was s{color:var(--muted,#9aa4ae);font-weight:600}
  .ny-was small{font-size:10px;font-weight:700;color:#E8C46A;white-space:nowrap;letter-spacing:.01em;margin-top:2px}
  .price-block .ny-was s{font-size:20px}
  .g-price .ny-was s{font-size:14px}
  .sp .ny-was{display:flex;margin:0}
  .sp .ny-was s{font-size:12px}
  .sp .ny-was small{font-size:9px}
  .op-price .ny-was s{font-size:11.5px}
  .op-price .ny-was small{font-size:9px}
  .title-price .ny-was{flex-direction:row;align-items:baseline;gap:4px;vertical-align:baseline}
  .title-price .ny-was s{font-size:.85em}
  .ny-off{font-size:11px;font-weight:800;letter-spacing:.04em;color:#F3D58A;border:1px solid rgba(232,196,106,.55);
    padding:3px 8px;border-radius:999px;align-self:center;white-space:nowrap}
  .title-price .ny-off{margin-left:6px;vertical-align:2px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const num = (t) => { const m = /₹\s*([\d,]+)/.exec(t || ""); return m ? Number(m[1].replace(/,/g, "")) : 0; };
  const rs = (n) => "₹" + n.toLocaleString("en-IN");
  const less = (now, feb) => Math.round(((feb - now) / feb) * 100) + "%";

  // The planner-buyer bundle offer keeps its own comparison (it has its own time limit).
  function skip(box) {
    for (let el = box, i = 0; el && el !== document.body && i < 6; el = el.parentElement, i++) {
      const prod = el.querySelector("[data-product]");
      if (prod) return prod.dataset.product === "combo-all-4-offer";
    }
    return false;
  }
  // the Debt-Free Kit keeps its real "save ₹…" (both apps bought separately) instead of a "save %" tag
  function isKit(box) {
    const area = box.closest(".buy-box, .gcard");
    return area ? !!area.querySelector('[data-product="debt-free-kit"], a[href*="debt-free-kit"]') : /^\/debt-free-kit(\.html)?$/.test(location.pathname);
  }

  // 1 Feb price of what a price box sells
  function febFor(box, p) {
    if (box.closest(".sticky-bar")) {   // follows the ticked add-ons
      const b = document.getElementById("buy-btn"), v = b && FEB[b.dataset.product];
      if (v) return v;
    }
    const card = box.closest(".gcard");
    if (card) {
      const fx = card.querySelector(".g-price [data-feb]"); if (fx) return num(fx.dataset.feb);
      const b = card.querySelector("[data-product]"); if (b && FEB[b.dataset.product]) return FEB[b.dataset.product];
    }
    return TXT[p] || 0;
  }

  const setText = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  function mark(now, box, opts) {
    const p = num(now.textContent);
    if (!(p > 0) || skip(box)) return;
    const feb = febFor(box, p);
    let w = box.querySelector(".ny-was");
    if (!(feb > p)) { if (w) w.remove(); box.querySelectorAll(".ny-off").forEach((x) => x.remove()); return; }
    if (!w) {
      const old = box.querySelector(".strike:not(.pre-strike)");
      if (old && num(old.textContent) >= feb) return;          // a bigger "was" price is already there
      if (old) old.remove();
      w = document.createElement(opts.tag || "span"); w.className = "ny-was";
      w.innerHTML = "<s></s><small>from 1 Feb</small>";
      now.before(w);
    }
    setText(w.querySelector("s"), rs(feb));
    const pct = less(p, feb);
    if (opts.badge && !isKit(box)) {
      const b = box.querySelector(".save-badge");
      if (b) setText(b, "SAVE " + pct + " TILL 31 JAN");
      else now.after(Object.assign(document.createElement("span"), { className: "save-badge", textContent: "SAVE " + pct + " TILL 31 JAN" }));
    } else if (opts.tag_off && !isKit(box)) {
      let t = box.querySelector(".ny-off");
      if (!t) { t = document.createElement("span"); t.className = "ny-off"; now.after(t); }
      setText(t, "Save " + pct);
    }
  }
  function apply() {
    document.querySelectorAll(".price-block .now").forEach((n) => mark(n, n.closest(".price-block"), { badge: true }));
    document.querySelectorAll(".g-price .now").forEach((n) => mark(n, n.closest(".g-price"), { tag_off: true }));
    document.querySelectorAll(".sticky-bar .sp .now").forEach((n) => mark(n, n.closest(".sp"), {}));
    document.querySelectorAll(".op-price .now").forEach((n) => mark(n, n.closest(".op-price"), {}));
    document.querySelectorAll(".title-price > b").forEach((n) => mark(n, n.parentElement, { tag_off: true }));
  }

  // countdowns: one in each buy box, a slim bar on the homepage
  const D = '<span><b class="ws-d">0</b>days</span><span><b class="ws-h">00</b>hrs</span><span><b class="ws-m">00</b>min</span><span><b class="ws-s">00</b>sec</span>';
  document.querySelectorAll(".buy-box").forEach((bb) => {
    if (bb.querySelector(".ws-cd") || skip(bb)) return;
    const nowEl = bb.querySelector(".price-block .now"), p = nowEl ? num(nowEl.textContent) : 0;
    const feb = nowEl ? febFor(nowEl.closest(".price-block"), p) : 0;
    const c = document.createElement("div"); c.className = "ws-cd";
    c.innerHTML = '<span class="ws-name">✨ New Year offer</span><p class="ws-t">' +
      (feb > p ? "<b>" + rs(p) + "</b> until <b>31 Jan, 11:59 PM IST</b>. From 1 Feb it's <b>" + rs(feb) + "</b>."
               : "Today's prices until <b>31 Jan, 11:59 PM IST</b>. They go up on 1 Feb.") +
      '</p><div class="ws-timer" aria-live="off">' + D + "</div>";
    const after = bb.querySelector(".sales-badge");
    if (after) after.after(c); else bb.prepend(c);
  });
  const pill = document.getElementById("orders-pill");
  if (pill && !document.querySelector(".ws-bar")) {
    const bar = document.createElement("div"); bar.className = "ws-bar";
    bar.innerHTML = '✨ <b>New Year offer</b> · prices rise 1 Feb <span class="ws-left">· <span class="ws-d">0</span>d <span class="ws-h">00</span>h <span class="ws-m">00</span>m <span class="ws-s">00</span>s</span>';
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
  // prices drawn or changed later by the page's script (add-ons ticked, finder results, product pickers)
  let t = null;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(apply, 60); }).observe(document.body, { childList: true, subtree: true });
})();
