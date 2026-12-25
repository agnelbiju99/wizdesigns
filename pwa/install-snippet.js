/* Install pop-up for the web apps. Copied inline into each app page by pwa/build.py (the apps'
   security rules allow inline scripts only), with C = { key, name, start, icon, accent, manifest, appleIcon }.
   - Registers /app-sw.js for this app only (works offline, makes Chrome offer "Install").
   - Every time the app is opened in a browser (not from the home screen), a sheet asks to install it:
     Chrome/Edge/Samsung: one tap "Install" (the browser's own prompt).
     iPhone/iPad: the 3 Share → "Add to Home Screen" steps.
     Instagram/WhatsApp/Facebook browsers: "Open in Chrome/Safari" (they can't install apps).
     Android browsers without a prompt: where to find "Install app" in the menu.
   - "Not now" hides it until the app is opened again. Never shown inside the installed app. */
(function () {
  var C = __CONFIG__;
  var doc = document, win = window, nav = navigator;
  // Keep this app's manifest linked, even if the app rebuilds its page or adds its own manifest.
  function ensureManifest() {
    try {
      var h = doc.head; if (!h) return;
      var l = h.querySelector('link[rel="manifest"]');
      if (!l) { l = doc.createElement("link"); l.rel = "manifest"; h.appendChild(l); }
      if (l.getAttribute("href") !== C.manifest) l.setAttribute("href", C.manifest);
      if (!h.querySelector('link[rel="apple-touch-icon"]')) { var a = doc.createElement("link"); a.rel = "apple-touch-icon"; a.href = C.appleIcon; h.appendChild(a); }
    } catch (e) {}
  }
  ensureManifest();
  var mTries = 0, mTimer = setInterval(function () { ensureManifest(); if (++mTries > 20) clearInterval(mTimer); }, 500);
  try {
    if ("serviceWorker" in nav && location.protocol === "https:") {
      nav.serviceWorker.register("/app-sw.js", { scope: C.start }).catch(function () {});
    }
  } catch (e) {}
  var mq = function (q) { try { return win.matchMedia && win.matchMedia(q).matches; } catch (e) { return false; } };
  if (mq("(display-mode: standalone)") || mq("(display-mode: fullscreen)") || mq("(display-mode: minimal-ui)") || nav.standalone === true) return;
  var ua = nav.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var inApp = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|WhatsApp|Snapchat|LinkedInApp|Line\//.test(ua);
  var store = function (s, k, v) { try { if (v === undefined) return s.getItem(k); s.setItem(k, v); } catch (e) { return null; } };
  var LATER = "wizInstallLater:" + C.key, DONE = "wizInstallDone:" + C.key;
  if (store(win.sessionStorage, LATER)) return;
  if (ios && store(win.localStorage, DONE)) return;

  var deferred = null, sheet = null;
  var ML = "ഹോം സ്ക്രീനിൽ ചേർത്ത് ആപ്പ് പോലെ ഉപയോഗിക്കാം.";
  var shareIcon = '<svg viewBox="0 0 24 24" width="18" height="18" style="vertical-align:-3px" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  var dots = '<b style="font-size:18px;line-height:1">⋮</b>';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function hasData() { try { return win.localStorage && win.localStorage.length > 0; } catch (e) { return false; } }

  function build(kind) {
    var title, body, btns;
    if (kind === "prompt") {
      title = "Install " + esc(C.name);
      body = "<p>Add it to your home screen. It opens full screen like an app and works without internet.</p><p class='wz-ml'>" + ML + "</p>";
      btns = "<button type='button' class='wz-go' data-act='install'>Install</button><button type='button' class='wz-no' data-act='later'>Not now</button>";
    } else if (kind === "ios") {
      title = "Add " + esc(C.name) + " to your Home Screen";
      body = "<ol><li>Tap the <b>Share</b> button " + shareIcon + " in your browser.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Then open it from your home screen.</li></ol><p class='wz-ml'>" + ML + "</p>" +
        (hasData() ? "<p class='wz-warn'><b>Already using it here?</b> Make a backup in the app first, then restore it in the home-screen app. Safari and the home-screen app keep their data separately.</p>" : "");
      btns = "<button type='button' class='wz-go' data-act='done'>I've added it</button><button type='button' class='wz-no' data-act='later'>Not now</button>";
    } else if (kind === "inapp") {
      title = "Open in " + (ios ? "Safari" : "Chrome") + " to install";
      body = "<p>This browser (inside Instagram, WhatsApp or Facebook) can't install apps and can lose your data. Open this link in " + (ios ? "Safari" : "Chrome") + ", then install " + esc(C.name) + " to your home screen.</p>" +
        (ios ? "<p>Tap <b>⋯</b> or the Share button, then <b>Open in Safari</b>. Or copy the link and paste it into Safari.</p>" : "");
      btns = (android ? "<a class='wz-go' href='intent://" + location.host + location.pathname + location.search + "#Intent;scheme=https;package=com.android.chrome;end'>Open in Chrome</a>" : "") +
        "<button type='button' class='" + (android ? "wz-no" : "wz-go") + "' data-act='copy'>Copy link</button><button type='button' class='wz-no' data-act='later'>Not now</button>";
    } else {
      title = "Install " + esc(C.name);
      body = "<p>Tap " + dots + " (the menu) in your browser, then <b>Install app</b> or <b>Add to Home screen</b>. It will open like an app, full screen.</p><p class='wz-ml'>" + ML + "</p>";
      btns = "<button type='button' class='wz-no' data-act='later'>Not now</button>";
    }
    var el = doc.createElement("div");
    el.id = "wiz-install";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", title.replace(/<[^>]+>/g, ""));
    el.innerHTML = "<style>" +
      "#wiz-install{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);font:15px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;opacity:0;transition:opacity .2s}" +
      "#wiz-install.on{opacity:1}#wiz-install .wz-card{width:100%;max-width:440px;margin:0 10px calc(10px + env(safe-area-inset-bottom));background:#fff;color:#1B2420;border-radius:20px;padding:20px 18px 16px;box-shadow:0 20px 60px rgba(0,0,0,.35);transform:translateY(24px);transition:transform .25s}" +
      "#wiz-install.on .wz-card{transform:none}#wiz-install .wz-top{display:flex;gap:14px;align-items:center;margin-bottom:10px}" +
      "#wiz-install .wz-top img{width:56px;height:56px;border-radius:14px;flex-shrink:0;box-shadow:0 4px 12px rgba(0,0,0,.15)}" +
      "#wiz-install h2{margin:0;font-family:inherit;font-size:18px;line-height:1.3;font-weight:700;letter-spacing:0;text-transform:none;color:#1B2420}#wiz-install p,#wiz-install li,#wiz-install button,#wiz-install a{font-family:inherit;letter-spacing:0;text-transform:none}#wiz-install p,#wiz-install ol{margin:0 0 10px;color:#3D4A44}#wiz-install ol{padding-left:20px}#wiz-install li{margin:4px 0}" +
      "#wiz-install .wz-ml{font-size:13.5px;color:#66736D}#wiz-install .wz-warn{font-size:13px;background:#FFF6E0;border-radius:10px;padding:8px 10px;color:#6B4E00}" +
      "#wiz-install .wz-btns{display:flex;flex-direction:column;gap:8px;margin-top:6px}" +
      "#wiz-install .wz-go,#wiz-install .wz-no{display:block;width:100%;box-sizing:border-box;text-align:center;text-decoration:none;border-radius:12px;padding:13px;font:inherit;font-weight:700;cursor:pointer;border:0}" +
      "#wiz-install .wz-go{background:" + C.accent + ";color:#fff}#wiz-install .wz-no{background:#EEF1EF;color:#1B2420}" +
      "</style><div class='wz-card'><div class='wz-top'><img alt='' src='" + C.icon + "'><h2>" + title + "</h2></div>" + body + "<div class='wz-btns'>" + btns + "</div></div>";
    el.addEventListener("click", function (e) {
      if (e.target === el) return later();
      var a = e.target.closest && e.target.closest("[data-act]");
      if (!a) return;
      var act = a.getAttribute("data-act");
      if (act === "later") later();
      else if (act === "done") { store(win.localStorage, DONE, "1"); hide(); }
      else if (act === "copy") {
        var done = function () { a.textContent = "Link copied ✓"; };
        try { nav.clipboard.writeText(location.href).then(done, function () { win.prompt("Copy this link:", location.href); }); }
        catch (err) { win.prompt("Copy this link:", location.href); }
      } else if (act === "install" && deferred) {
        var d = deferred; deferred = null;
        d.prompt();
        (d.userChoice || Promise.resolve({})).then(function (r) { if (r && r.outcome === "accepted") hide(); else later(); });
      }
    });
    return el;
  }
  function show(kind) {
    if (sheet || !doc.body) return;
    if (doc.querySelector(".modal.open")) { clearTimeout(show.t); show.t = setTimeout(function () { show(kind); }, 1500); return; }
    sheet = build(kind);
    doc.body.appendChild(sheet);
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet && sheet.classList.add("on"); }); });
  }
  function hide() { if (!sheet) return; var s = sheet; sheet = null; s.classList.remove("on"); setTimeout(function () { s.remove(); }, 250); }
  function later() { store(win.sessionStorage, LATER, "1"); hide(); }

  win.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    if (sheet) { hide(); setTimeout(function () { show("prompt"); }, 260); } else show("prompt");
  });
  win.addEventListener("appinstalled", function () { deferred = null; hide(); });

  // No browser prompt yet: on iPhone/iPad, in-app browsers and other Android browsers, show the steps.
  setTimeout(function () {
    if (sheet || deferred) return;
    if (inApp) return show("inapp");
    if (ios) return show("ios");
    if (!android) return;   // desktop: only when the browser can install it (prompt above)
    var check = nav.getInstalledRelatedApps ? nav.getInstalledRelatedApps().catch(function () { return []; }) : Promise.resolve([]);
    check.then(function (list) { if (!sheet && !deferred && !(list && list.length)) show("menu"); });
  }, 4000);
})();
