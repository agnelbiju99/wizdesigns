/* Wiz walkthrough: a first-open tour over the app's real screens. Copied inline into each app by pwa/walk_build.py,
   after that app's steps (pwa/walks/<key>.js, which sets window.WIZ_WALK).
   It only reads the page and taps the app's own tab buttons. It never writes to, clears or renames the app's saved
   data. Its own one key is "wizWalk.<id>", set by the small head check before the app's code runs:
     "new"  first open (no saved data yet): the tour opens by itself once the app's setup screen is finished,
     "old"  the buyer already had saved data before the tour was added: no tour by itself, "Take the tour" opens it,
     "done" seen or skipped. */
(function () {
  "use strict";
  var C = window.WIZ_WALK;
  if (!C || !C.id || !C.steps || !C.steps.length || window.__wizWalk) return;
  var FLAG = "wizWalk." + C.id;
  var TX = {
    en: {
      title: "Welcome to " + C.name,
      sub: "A one-minute look at the main screens. Nothing you have saved changes.",
      start: "Take the quick tour", self: "I'll look around myself",
      skip: "Skip", back: "Back", next: "Next", done: "Got it", again: "Take the tour"
    },
    ml: {
      title: (C.nameMl || C.name) + "-ലേക്ക് സ്വാഗതം",
      sub: "പ്രധാന സ്ക്രീനുകൾ ഒരു മിനിറ്റിൽ കാണിച്ചുതരാം. നിങ്ങൾ സേവ് ചെയ്തതൊന്നും മാറില്ല.",
      start: "ടൂർ തുടങ്ങാം", self: "ഞാൻ തന്നെ നോക്കിക്കോളാം",
      skip: "ഒഴിവാക്കാം", back: "തിരികെ", next: "അടുത്തത്", done: "മനസ്സിലായി", again: "ടൂർ കാണാം"
    }
  };
  if (C.welcome) { if (C.welcome.en) { TX.en.title = C.welcome.en[0]; TX.en.sub = C.welcome.en[1]; } if (C.welcome.ml) { TX.ml.title = C.welcome.ml[0]; TX.ml.sub = C.welcome.ml[1]; } }

  function q(s, r) { try { return (r || document).querySelector(s); } catch (e) { return null; } }
  function all(s, r) { try { return [].slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function shown(e) {
    if (!e || !e.getBoundingClientRect || e.closest(".wzw")) return false;
    var r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
    for (var x = e; x && x.nodeType === 1; x = x.parentElement) { var s = getComputedStyle(x); if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false; }
    return true;
  }
  function lang() {
    var l = "";
    try { l = C.lang ? C.lang() : ""; } catch (e) {}
    if (!l) l = document.documentElement.getAttribute("lang") || "";
    return /^ml/i.test(l) ? "ml" : "en";
  }
  function words(s) { var l = lang(); return (l === "ml" && s.ml) ? s.ml : s.en; }
  // what a step points at: a selector (every shown match; "first" takes the first only) or a function
  function els(s) {
    var v = s.el, out;
    try { out = typeof v === "function" ? v() : all(v || ""); } catch (e) { out = []; }
    if (!out) out = []; if (!Array.isArray(out)) out = out.length != null && !out.nodeType ? [].slice.call(out) : [out];
    out = out.filter(shown);
    return s.first === false ? out : out.slice(0, s.many || 1);
  }

  var css = document.createElement("style");
  css.textContent =
    ".wzw{position:fixed;inset:0;z-index:2147483000;font-family:inherit;-webkit-tap-highlight-color:transparent}" +
    ".wzw[hidden]{display:none}" +
    ".wzw-block{position:absolute;inset:0;background:rgba(8,12,14,.62)}" +
    ".wzw.touring .wzw-block{background:transparent}" +
    ".wzw-spot{display:none;position:fixed;pointer-events:none;border-radius:16px;box-shadow:0 0 0 2px #fff,0 0 0 6px var(--wzw-a),0 0 0 200vmax rgba(8,12,14,.62);transition:left .35s cubic-bezier(.2,.8,.2,1),top .35s cubic-bezier(.2,.8,.2,1),width .35s cubic-bezier(.2,.8,.2,1),height .35s cubic-bezier(.2,.8,.2,1)}" +
    ".wzw.touring .wzw-spot{display:block}" +
    ".wzw-arrow{display:none;position:fixed;width:16px;height:16px;border-radius:3px;transform:rotate(45deg);background:#fff;transition:left .35s cubic-bezier(.2,.8,.2,1),top .35s cubic-bezier(.2,.8,.2,1)}" +
    ".wzw.touring .wzw-arrow{display:block}" +
    ".wzw-card{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(350px,calc(100vw - 24px));box-sizing:border-box;padding:18px 18px 14px;border-radius:20px;background:#fff;color:#151a1d;" +
    "box-shadow:0 18px 50px rgba(0,0,0,.35);text-align:left;font-size:15px;line-height:1.5;outline:none;animation:wzw-in .28s cubic-bezier(.2,.8,.2,1)}" +
    ".wzw.touring .wzw-card{transform:none;transition:left .35s cubic-bezier(.2,.8,.2,1),top .35s cubic-bezier(.2,.8,.2,1)}" +
    ".wzw.snap .wzw-spot,.wzw.snap .wzw-arrow,.wzw.snap .wzw-card{transition:none}" +
    "@keyframes wzw-in{from{opacity:0;transform:translate(-50%,-46%)}to{opacity:1;transform:translate(-50%,-50%)}}" +
    ".wzw.touring .wzw-card{animation:none}" +
    ".wzw-card h2{margin:0 0 6px;font-size:19px;line-height:1.3;font-weight:800;color:#0f1416;letter-spacing:0}" +
    ".wzw-card p{margin:0;color:#3d474e;font-size:14.5px;line-height:1.55}" +
    ".wzw.ml .wzw-card h2{font-size:18px;line-height:1.45}.wzw.ml .wzw-card p{font-size:14px;line-height:1.7}" +
    ".wzw-mark{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:var(--wzw-a);color:#fff;margin-bottom:12px;font-size:22px;font-weight:800}" +
    ".wzw-acts{display:grid;gap:8px;margin-top:16px}" +
    ".wzw-nav{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}" +
    ".wzw-b{appearance:none;-webkit-appearance:none;border:0;border-radius:12px;padding:11px 16px;font:inherit;font-size:15px;font-weight:700;line-height:1.25;cursor:pointer;min-height:44px}" +
    ".wzw-main{background:var(--wzw-a);color:#fff}" +
    ".wzw-ghost{background:#eef1f2;color:#1d2427}" +
    ".wzw-nav .wzw-b{min-width:88px}" +
    ".wzw-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}" +
    ".wzw-count{font-size:12.5px;font-weight:700;color:#5d6970;letter-spacing:.02em}" +
    ".wzw-segs{display:flex;gap:4px;margin-bottom:6px}.wzw-segs i{display:block;height:4px;width:18px;border-radius:4px;background:#dde3e5}.wzw-segs i.f{background:var(--wzw-a);opacity:.45}.wzw-segs i.now{background:var(--wzw-a)}" +
    ".wzw-skip{appearance:none;border:0;background:none;color:#4f5b61;font:inherit;font-size:14px;font-weight:700;padding:8px 4px;cursor:pointer;min-height:40px}" +
    ".wzw-b:focus-visible,.wzw-skip:focus-visible{outline:3px solid var(--wzw-a);outline-offset:2px}" +
    ".wzw-again{display:block;width:100%;box-sizing:border-box;margin:10px 0;cursor:pointer}" +
    ".wzw-again:not([class*=' ']){appearance:none;border:1px solid currentColor;background:transparent;color:inherit;border-radius:12px;padding:11px 14px;font:inherit;font-weight:700;opacity:.9}" +
    "@media (prefers-reduced-motion:reduce){.wzw-card{animation:none}.wzw-spot,.wzw-arrow,.wzw.touring .wzw-card{transition:none!important}}";
  document.head.appendChild(css);

  var ov = document.createElement("div");
  ov.className = "wzw"; ov.hidden = true;
  ov.style.setProperty("--wzw-a", C.accent || "#1E9E58");
  ov.innerHTML = '<div class="wzw-block"></div><div class="wzw-spot" aria-hidden="true"></div><i class="wzw-arrow" aria-hidden="true"></i>' +
    '<div class="wzw-card" role="dialog" aria-modal="true" aria-labelledby="wzw-h" tabindex="-1"></div>';
  document.body.appendChild(ov);
  var spot = q(".wzw-spot", ov), arrow = q(".wzw-arrow", ov), card = q(".wzw-card", ov);
  var st = null, keyboard = false;
  document.addEventListener("keydown", function () { keyboard = true; }, true);
  document.addEventListener("pointerdown", function () { keyboard = false; }, true);
  function btn(act, label, cls) { return '<button type="button" class="wzw-b ' + cls + '" data-wzw="' + act + '">' + esc(label) + "</button>"; }

  function draw() {
    var t = TX[lang()], html;
    ov.classList.toggle("ml", lang() === "ml");
    if (st.view === "welcome") {
      html = '<div class="wzw-mark" aria-hidden="true">' + esc(C.mark || "✓") + '</div><h2 id="wzw-h">' + esc(t.title) + "</h2><p>" + esc(t.sub) + "</p>" +
        '<div class="wzw-acts">' + btn("tour", t.start, "wzw-main") + btn("close", t.self, "wzw-ghost") + "</div>";
    } else {
      var n = C.steps.length, end = st.i === n - 1, w = words(C.steps[st.i]);
      html = '<div class="wzw-head"><div><div class="wzw-segs" aria-hidden="true">' +
        C.steps.map(function (x, k) { return '<i class="' + (k < st.i ? "f" : k === st.i ? "now" : "") + '"></i>'; }).join("") +
        '</div><div class="wzw-count">' + (st.i + 1) + " / " + n + "</div></div>" +
        (end ? "" : '<button type="button" class="wzw-skip" data-wzw="close">' + esc(t.skip) + "</button>") + "</div>" +
        '<h2 id="wzw-h">' + esc(w[0]) + "</h2><p>" + esc(w[1]) + "</p>" +
        '<div class="wzw-nav">' + (st.i ? btn("back", t.back, "wzw-ghost") : "") + btn(end ? "close" : "next", end ? t.done : t.next, "wzw-main") + "</div>";
    }
    card.innerHTML = html;
    var main = q(".wzw-main", card);
    if (keyboard && main) main.focus({ preventScroll: true }); else card.focus({ preventScroll: true });
  }

  function open(auto) {
    if (st) return;
    st = { view: "welcome", i: 0, auto: !!auto, lastFocus: document.activeElement, y: window.scrollY };
    ov.hidden = false; ov.classList.remove("touring");
    card.style.left = card.style.top = "";
    lock(true);
    draw();
  }

  // the app's own fixed or sticky bars at the top and bottom edge, so the card never sits under them
  function bar(ys) {
    var vw = window.innerWidth, vh = window.innerHeight, best = null, low = ys[0] > 10;
    ys.forEach(function (y) { [0.5, 0.2, 0.8].forEach(function (fx) {
      var stack = document.elementsFromPoint ? document.elementsFromPoint(vw * fx, y) : [];
      for (var i = 0; i < stack.length; i++) {
        if (stack[i].closest(".wzw")) continue;
        for (var x = stack[i]; x && x !== document.body && x !== document.documentElement; x = x.parentElement) {
          var p = getComputedStyle(x).position;
          if (p === "fixed" || p === "sticky") {
            var r = x.getBoundingClientRect();
            // a bar along the edge, or floating just off it (some apps' tab bars sit a few pixels up)
            var edge = low ? r.top > vh * 0.7 && r.bottom >= vh - 44 : r.top <= 30;
            if (edge && r.height > 0 && r.height < 150 && r.width > vw * 0.5 && (!best || (low ? r.top < best.top : r.bottom > best.bottom))) best = r;
            break;
          }
        }
      }
    }); });
    return best;
  }
  var oldOB = null;
  function lock(on) {   // no pull-to-refresh or bounce while the tour is open (inline style: some apps rewrite <html> classes on every redraw)
    var h = document.documentElement.style;
    if (on) { if (oldOB === null) oldOB = h.overscrollBehavior || ""; h.overscrollBehavior = "none"; }
    else if (oldOB !== null) { h.overscrollBehavior = oldOB; oldOB = null; }
  }
  function floorY() { var vh = window.innerHeight, r = bar([vh - 3, vh - 18, vh - 34]); return (r ? r.top : vh) - 8; }
  function ceilY() { var r = bar([3, 18]); return r ? r.bottom : 0; }

  function go(i, back) {
    st.view = "step"; st.i = i;
    var tok = st.tok = (st.tok || 0) + 1, s = C.steps[i];
    draw();
    card.style.visibility = "hidden";
    try {
      if (typeof s.go === "function") s.go(back);
      else if (s.go) { var b = all(s.go).filter(shown)[0] || q(s.go); if (b) b.click(); }
    } catch (e) {}
    var t0 = Date.now();
    (function wait() {
      if (!st || st.tok !== tok) return;
      if (!els(s).length && Date.now() - t0 < (s.wait || 1500)) { setTimeout(wait, 80); return; }
      setTimeout(function () { if (st && st.tok === tok) show(); }, s.after || 60);
    })();
  }

  function show() {
    var list = els(C.steps[st.i]);
    if (list.length && !pinned(list[0])) {
      try { list[0].scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); } catch (e) { list[0].scrollIntoView(); }
      var rs = list.map(function (e) { return e.getBoundingClientRect(); });
      var top = Math.min.apply(null, rs.map(function (r) { return r.top; }));
      var bot = Math.max.apply(null, rs.map(function (r) { return r.bottom; }));
      var room = floorY() - ceilY(), need = (bot - top) + 16 + card.offsetHeight + 28;
      // fits with the card: put the highlight near the top, under any top bar; else at the top
      if (rs[0].height < window.innerHeight * 0.9) {
        var want = ceilY() + Math.max(16, Math.min(90, (room - need) / 2));
        var dy = top - want;
        var sc = scroller(list[0]);
        if (Math.abs(dy) > 2) { if (sc === window) window.scrollBy(0, dy); else sc.scrollTop += dy; }
      }
    }
    place();
    card.style.visibility = "";
    requestAnimationFrame(place);
  }
  function pinned(e) {   // a fixed button or bar stays put: don't scroll the page behind it
    for (var x = e; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).position === "fixed") return true;
    return false;
  }
  function scroller(e) {
    for (var x = e.parentElement; x && x !== document.body && x !== document.documentElement; x = x.parentElement) {
      var s = getComputedStyle(x);
      if (/(auto|scroll)/.test(s.overflowY) && x.scrollHeight > x.clientHeight + 4) return x;
    }
    return window;
  }

  function place() {
    if (!st || st.view !== "step") return;
    var list = els(C.steps[st.i]);
    var vw = document.documentElement.clientWidth, vh = window.innerHeight, m = 12, pad = 7, gap = 16, floor = floorY(), ceil = ceilY();
    var sw = card.offsetWidth, sh = card.offsetHeight;
    if (!list.length) {
      spot.style.cssText = "left:50%;top:45%;width:0;height:0;box-shadow:0 0 0 200vmax rgba(8,12,14,.62)";
      card.style.left = Math.max(m, (vw - sw) / 2) + "px"; card.style.top = Math.max(m, (vh - sh) / 2) + "px"; arrow.style.top = "-100px";
      return;
    }
    var rs = list.map(function (e) { return e.getBoundingClientRect(); });
    var R = {
      left: Math.max(4, Math.min.apply(null, rs.map(function (r) { return r.left; })) - pad),
      top: Math.max(4, Math.min.apply(null, rs.map(function (r) { return r.top; })) - pad),
      right: Math.min(vw - 4, Math.max.apply(null, rs.map(function (r) { return r.right; })) + pad),
      bottom: Math.min(vh - 4, Math.max.apply(null, rs.map(function (r) { return r.bottom; })) + pad)
    };
    var inBar = R.top >= floor - 4;   // the highlight is the bottom tab bar itself
    var side, y;
    if (!inBar && floor - R.bottom - gap - m >= sh) { side = "below"; y = R.bottom + gap; }
    else if (R.top - gap - Math.max(m, inBar ? m : ceil) >= sh) { side = "above"; y = R.top - gap - sh; }
    else { side = "below"; y = (inBar ? vh : floor) - m - sh; R.bottom = Math.max(R.top + 44, Math.min(R.bottom, y - gap)); }
    var cx = (R.left + R.right) / 2;
    var x = Math.max(m, Math.min(vw - sw - m, cx - sw / 2));
    y = Math.max(m, y);
    var rad = list.length === 1 ? Math.min(28, (parseFloat(getComputedStyle(list[0]).borderTopLeftRadius) || 10) + pad) : 18;
    spot.style.cssText = "left:" + R.left + "px;top:" + R.top + "px;width:" + (R.right - R.left) + "px;height:" + Math.max(0, R.bottom - R.top) + "px;border-radius:" + rad + "px";
    card.style.left = x + "px"; card.style.top = y + "px";
    var ax = Math.max(x + 24, Math.min(x + sw - 24, cx));
    arrow.style.left = (ax - 8) + "px";
    arrow.style.top = (side === "below" ? y - 7 : y + sh - 9) + "px";
  }

  function close() {
    if (!st) return;
    set(FLAG, "done");
    var s = st; st = null;
    ov.hidden = true; ov.classList.remove("touring");
    lock(false);
    if (s.view === "step") { try { if (typeof C.end === "function") C.end(); else if (C.end) { var b = all(C.end).filter(shown)[0]; if (b) b.click(); } } catch (e) {} window.scrollTo(0, 0); }
    var back = s.lastFocus;
    if (back && back !== document.body && document.contains(back)) try { back.focus({ preventScroll: true }); } catch (e) {}
  }

  function startTour() {
    ov.classList.add("touring", "snap");
    go(0);
    setTimeout(function () { ov.classList.remove("snap"); }, 400);
  }

  card.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-wzw]"); if (!b || !st) return;
    var a = b.getAttribute("data-wzw");
    if (a === "tour") startTour();
    else if (a === "next") go(st.i + 1);
    else if (a === "back") go(st.i - 1, true);
    else close();
  });
  ov.addEventListener("click", function (ev) { if (ev.target === ov || ev.target.classList.contains("wzw-block")) { ev.preventDefault(); ev.stopPropagation(); } });
  document.addEventListener("keydown", function (ev) {
    if (!st) return;
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); close(); return; }
    if (st.view === "step" && ev.key === "ArrowRight" && st.i < C.steps.length - 1) { ev.preventDefault(); go(st.i + 1); }
    else if (st.view === "step" && ev.key === "ArrowLeft" && st.i > 0) { ev.preventDefault(); go(st.i - 1, true); }
    else if (ev.key === "Tab") {
      var f = all("button", card); if (!f.length) return;
      var a = document.activeElement, first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && (a === first || a === card)) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && a === last) { ev.preventDefault(); first.focus(); }
      else if (!card.contains(a)) { ev.preventDefault(); first.focus(); }
    }
  }, true);
  window.addEventListener("resize", function () { if (st && st.view === "step") place(); });
  window.addEventListener("scroll", function () { if (st && st.view === "step") place(); }, true);

  // "Take the tour" button, kept in the place the app's steps name (Help, Settings or More)
  function addEntry() {
    if (!C.entry || st) return;
    var at = null;
    try { at = typeof C.entry === "function" ? C.entry() : all(C.entry).filter(shown)[0] || q(C.entry); } catch (e) {}
    if (!at || !at.parentNode) return;
    var b = q(".wzw-again");
    if (b && b.isConnected && (b.previousElementSibling === at || b.parentNode === at)) { b.textContent = TX[lang()].again; return; }
    if (b) b.remove();
    b = document.createElement("button");
    b.type = "button"; b.className = "wzw-again" + (C.entryClass ? " " + C.entryClass : "");
    b.textContent = TX[lang()].again;
    if (C.entryInside) at.appendChild(b); else at.parentNode.insertBefore(b, at.nextSibling);
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest(".wzw-again");
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    if (typeof C.beforeAgain === "function") try { C.beforeAgain(); } catch (e) {}
    setTimeout(function () { open(false); }, 60);
  }, true);
  var moT = null;
  if (window.MutationObserver) new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) if (list[i].target.closest && list[i].target.closest(".wzw")) return;
    clearTimeout(moT); moT = setTimeout(addEntry, 120);
  }).observe(document.body, { childList: true, subtree: true });
  addEntry();

  // First open: wait for the install pop-up, the app's own setup screen and any open window, then show it once.
  function installMayShow() { try { var mm = function (x) { return window.matchMedia && window.matchMedia(x).matches; }; if (mm("(display-mode: standalone)") || mm("(display-mode: fullscreen)") || mm("(display-mode: minimal-ui)") || navigator.standalone === true) return false; for (var i = 0; i < sessionStorage.length; i++) if (/^wizInstallLater:/.test(sessionStorage.key(i))) return false; return /Android|iPhone|iPad|iPod|Instagram|FBAN|FBAV|WhatsApp/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); } catch (e) { return false; } }
  function busy() {
    if (document.getElementById("wiz-install") || document.getElementById("wiz-nostore")) return true;
    if (all("dialog[open], [aria-modal='true'], [role='dialog'], [role='alertdialog']").some(function (e) { return shown(e) && !(C.notBusy && e.matches(C.notBusy)); })) return true;
    if (C.busy) { try { if (typeof C.busy === "function" ? C.busy() : all(C.busy).some(shown)) return true; } catch (e) {} }
    return false;
  }
  function isReady() { try { return C.ready ? !!C.ready() : true; } catch (e) { return false; } }
  var t0 = Date.now(), calm = 0;
  if (get(FLAG) === "new" && !window.__wizNoStorage && !/^#print/.test(location.hash || "")) {
    var timer = setInterval(function () {
      if (get(FLAG) !== "new") { clearInterval(timer); return; }
      if (st || document.hidden) return;
      if (!document.getElementById("wiz-install") && installMayShow() && Date.now() - t0 < 4000) return;
      if (busy() || !isReady()) { calm = 0; return; }
      if (++calm < 3) return;   // ready for a moment, not mid-animation
      clearInterval(timer);
      open(true);
    }, 400);
  }

  window.__wizWalk = { open: open, close: close, state: function () { return st; }, flag: function () { return get(FLAG); } };
})();
