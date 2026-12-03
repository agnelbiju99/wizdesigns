/* Storage guard. Copied inline at the very top of each app by pwa/build.py, before the app's own code.
   Some browsers block a site from saving data (in-app browsers, privacy browsers, "block all cookies"),
   and then reading localStorage throws and the app crashes. Here we test it once; if it's blocked we give
   the app a temporary in-memory store so it still opens, and show a message on how to fix it. */
(function () {
  try { var k = "__wiz_t"; window.localStorage.setItem(k, "1"); window.localStorage.removeItem(k); return; } catch (e) {}
  function Mem() {
    var d = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; },
      setItem: function (k, v) { d[k] = String(v); },
      removeItem: function (k) { delete d[k]; },
      clear: function () { d = {}; },
      key: function (i) { return Object.keys(d)[i] || null; },
      get length() { return Object.keys(d).length; }
    };
  }
  try { Object.defineProperty(window, "localStorage", { value: Mem(), configurable: true }); } catch (e) {}
  try { window.sessionStorage.getItem("x"); } catch (e) { try { Object.defineProperty(window, "sessionStorage", { value: Mem(), configurable: true }); } catch (e2) {} }
  window.__wizNoStorage = true;
  function banner() {
    if (!document.body || document.getElementById("wiz-nostore")) return;
    var b = document.createElement("div");
    b.id = "wiz-nostore"; b.setAttribute("role", "alert");
    b.style.cssText = "position:fixed;left:8px;right:8px;top:8px;z-index:2147483600;background:#FFF4D6;color:#4A3500;border:1px solid #E8C46A;border-radius:14px;padding:12px 14px;font:14px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.2)";
    b.innerHTML = "<b>This browser isn't letting the app save.</b> You can look around, but nothing you add will be kept. " +
      "Open this link in <b>Chrome</b> (or <b>Safari</b> on iPhone), not inside Instagram, WhatsApp or another app, and make sure cookies are allowed for this site." +
      "<div style='margin-top:6px;font-size:13px'>ഈ ബ്രൗസർ ആപ്പിനെ ഡാറ്റ സേവ് ചെയ്യാൻ അനുവദിക്കുന്നില്ല. ഈ ലിങ്ക് Chrome-ൽ (iPhone-ൽ Safari-യിൽ) തുറക്കുക.</div>" +
      "<button type='button' style='margin-top:8px;border:0;background:#4A3500;color:#fff;border-radius:10px;padding:8px 14px;font:inherit;font-weight:700'>OK</button>";
    b.querySelector("button").onclick = function () { b.remove(); banner.closed = true; };
    document.body.appendChild(b);
  }
  /* some apps rebuild the page after loading, so keep the message there for the first few seconds */
  var n = 0, t = setInterval(function () { if (!banner.closed) banner(); if (++n > 20) clearInterval(t); }, 500);
  document.addEventListener("DOMContentLoaded", banner);
})();
