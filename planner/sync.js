/* My Planner: sync between devices. Copied inline into the page by planner/build.py, before the planner's own code.
   - The planner keeps its data under its own "mp:" names in this browser, apart from the other apps on the site.
   - Your key (ADMIN_KEY) is asked once per device. It unlocks /api/failed-payments?sync=1 and also locks the data:
     everything is compressed and encrypted here (AES-GCM, key made from your key with PBKDF2) before it leaves the device.
   - Opening the planner first fetches the latest copy; every change is sent a moment later; coming back to the
     app checks for changes made on another device. Two devices editing at once: both sets of changes are kept
     (lists are merged item by item; if the very same value was changed on both, the device syncing last wins). */
(function () {
  var W = window, real = W.localStorage, P = "mp:";
  var KEY = "wizsync:planner:key", META = "wizsync:planner:meta";
  var API = "/api/failed-payments?sync=1";
  var SALT = "wiz-my-planner-v1";

  function rget(k) { try { return real.getItem(k); } catch (e) { return null; } }
  function rset(k, v) { try { real.setItem(k, v); } catch (e) {} }
  function rdel(k) { try { real.removeItem(k); } catch (e) {} }
  function allKeys() { var out = []; try { for (var i = 0; i < real.length; i++) { var k = real.key(i); if (k && k.indexOf(P) === 0) out.push(k.slice(P.length)); } } catch (e) {} return out; }
  var LOCAL = { dk: 1, ui_tabs: 1, ui_range: 1 }; // stays on this device (light/dark, open tabs, chosen date range)

  var meta = (function () { try { return JSON.parse(rget(META)) || {}; } catch (e) { return {}; } })();
  meta.changed = meta.changed || {};   // name -> 1: edited here, not sent yet
  function saveMeta() { rset(META, JSON.stringify(meta)); }

  var quiet = 0; // > 0 while writing a copy from another device, so it isn't sent back
  function touched(k) { if (quiet || LOCAL[k]) return; meta.changed[k] = 1; saveMeta(); schedule(); }

  // The planner's own storage: same calls as localStorage, kept under "mp:".
  var store = {
    getItem: function (k) { return rget(P + k); },
    setItem: function (k, v) { v = String(v); if (rget(P + k) === v) return; rset(P + k, v); touched(String(k)); },
    removeItem: function (k) { if (rget(P + k) === null) return; rdel(P + k); touched(String(k)); },
    clear: function () { allKeys().forEach(function (k) { if (!LOCAL[k]) store.removeItem(k); }); },
    key: function (i) { return allKeys()[i] || null; },
    get length() { return allKeys().length; }
  };
  try { Object.defineProperty(W, "localStorage", { value: store, configurable: true }); } catch (e) {}

  function snapshot() { var d = {}; allKeys().forEach(function (k) { if (!LOCAL[k]) d[k] = rget(P + k); }); return d; }
  function replaceAll(d) {
    quiet++;
    try {
      allKeys().forEach(function (k) { if (!LOCAL[k] && !(k in d)) rdel(P + k); });
      Object.keys(d).forEach(function (k) { if (!LOCAL[k] && d[k] != null) rset(P + k, d[k]); });
    } finally { quiet--; }
  }

  /* ---------- encryption ---------- */
  var cryptoKey = null, cryptoFor = null;
  function b64(buf) { var s = "", a = new Uint8Array(buf); for (var i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  async function ckey(pass) {
    if (cryptoKey && cryptoFor === pass) return cryptoKey;
    var enc = new TextEncoder();
    var base = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
    cryptoKey = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: enc.encode(SALT), iterations: 210000, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    cryptoFor = pass; return cryptoKey;
  }
  async function pipe(bytes, Stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new Stream("gzip"))).arrayBuffer()); }
  async function lock(obj, pass) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj)), z = 0;
    if (W.CompressionStream) { bytes = await pipe(bytes, CompressionStream); z = 1; }
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, await ckey(pass), bytes);
    return "v1." + z + "." + b64(iv) + "." + b64(ct);
  }
  async function unlock(blob, pass) {
    var p = String(blob).split(".");
    if (p[0] !== "v1" || p.length !== 4) throw new Error("Unknown format");
    var bytes = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(p[2]) }, await ckey(pass), unb64(p[3])));
    if (p[1] === "1") {
      if (!W.DecompressionStream) throw new Error("This browser is too old to open the synced copy");
      bytes = await pipe(bytes, DecompressionStream);
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  /* ---------- talking to the site ---------- */
  function call(method, body) {
    var opt = { method: method, cache: "no-store", headers: { "x-admin-key": rget(KEY) || "" } };
    if (body) { opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(body); }
    return fetch(API, opt).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); });
  }

  var state = "idle", stateMsg = "", listeners = [];
  function setState(s, msg) { state = s; stateMsg = msg || ""; listeners.forEach(function (f) { try { f(state, stateMsg); } catch (e) {} }); }
  function pending() { return Object.keys(meta.changed).length > 0; }

  // The copy as it was at the last sync, so a merge can tell who changed what.
  var BASE = "wizsync:planner:base";
  function base() { try { return JSON.parse(rget(BASE)) || {}; } catch (e) { return {}; } }
  function setBase(d) { rset(BASE, JSON.stringify(d)); }

  // Three-way merge of one saved value (JSON from the planner): b = last synced, l = this device, r = other device.
  function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
  function merge3(b, l, r) {
    if (eq(l, r) || eq(l, b)) return r;
    if (eq(r, b)) return l;
    if (Array.isArray(l) && Array.isArray(r)) {
      // Lists (tasks, spends, bills...): keep the other device's list, drop what was removed here, add what was added here.
      var bb = (Array.isArray(b) ? b : []).map(JSON.stringify), ll = l.map(JSON.stringify), rr = r.map(JSON.stringify);
      var take = function (arr, x) { var i = arr.indexOf(x); if (i < 0) return false; arr.splice(i, 1); return true; };
      var removed = bb.slice(), added = [];
      ll.forEach(function (x) { if (!take(removed, x)) added.push(x); });
      var out = rr.slice();
      removed.forEach(function (x) { take(out, x); });
      var have = out.slice();
      added.forEach(function (x) { if (!take(have, x)) out.push(x); });
      return out.map(function (x) { return JSON.parse(x); });
    }
    if (isObj(l) && isObj(r)) {
      var o = {}, bo = isObj(b) ? b : {};
      Object.keys(Object.assign({}, r, l)).forEach(function (k) {
        if (!(k in l)) { if (k in bo && eq(bo[k], r[k])) return; o[k] = r[k]; return; }   // removed here
        if (!(k in r)) { if (k in bo && eq(bo[k], l[k])) return; o[k] = l[k]; return; }   // removed there
        o[k] = merge3(bo[k], l[k], r[k]);
      });
      return o;
    }
    return l; // both changed the same single value: the edit on this device wins
  }
  function mergeValue(bv, lv, rv) {
    if (rv === bv || rv === lv) return lv;
    if (lv === bv) return rv;
    if (lv == null) return rv;            // deleted here, changed there: keep theirs
    if (rv == null) return lv;            // deleted there, changed here: keep ours
    try { return JSON.stringify(merge3(bv == null ? undefined : JSON.parse(bv), JSON.parse(lv), JSON.parse(rv))); } catch (e) { return lv; }
  }
  // Mix the other device's copy with the edits made here that weren't sent yet.
  function merge(remote) {
    var d = Object.assign({}, remote || {}), b = base();
    Object.keys(meta.changed).forEach(function (k) {
      var v = mergeValue(k in b ? b[k] : null, rget(P + k), k in d ? d[k] : null);
      if (v == null) delete d[k]; else d[k] = v;
    });
    return d;
  }
  function same(a, b) { var ka = Object.keys(a), kb = Object.keys(b); if (ka.length !== kb.length) return false; for (var i = 0; i < ka.length; i++) if (a[ka[i]] !== b[ka[i]]) return false; return true; }

  var busy = null, again = false, timer = null, onChange = null;
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(syncNow, ms == null ? 1200 : ms); }

  // One round: fetch, merge, send. Returns true when this device now shows data from another device.
  function syncNow() {
    if (!rget(KEY)) return Promise.resolve(false);
    if (busy) { again = true; return busy; }
    if (!navigator.onLine) { setState("offline", pending() ? "Changes will sync when you're online" : ""); return Promise.resolve(false); }
    setState("syncing");
    busy = (async function () {
      var pass = rget(KEY), changedOther = false;
      for (var round = 0; round < 4; round++) {
        var got = await call("GET");
        if (got.status === 401) { setState("badkey", "This key was not accepted"); return false; }
        if (got.status === 503) { setState("nostore", got.error || "Sync storage isn't connected yet"); return false; }
        if (got.status !== 200) throw new Error(got.error || "Sync failed");
        var remote = got.blob ? await unlock(got.blob, pass) : {};
        if (got.rev && got.rev === meta.rev && !pending()) { setState("ok"); return changedOther; }
        var before = snapshot();
        var next = got.blob ? merge(remote.data) : snapshot();
        if (!same(before, next)) { replaceAll(next); changedOther = true; }
        var sent = Object.assign({}, meta.changed);
        if (got.blob && !pending() && same(next, remote.data || {})) { meta.rev = got.rev; saveMeta(); setBase(next); setState("ok"); return changedOther; }
        var put = await call("POST", { base: got.rev || "", blob: await lock({ v: 1, at: Date.now(), data: next }, pass) });
        if (put.status === 409) continue;
        if (put.status === 401) { setState("badkey", "This key was not accepted"); return false; }
        if (put.status !== 200) throw new Error(put.error || "Sync failed");
        Object.keys(sent).forEach(function (k) { if (rget(P + k) === next[k] || (rget(P + k) === null && !(k in next))) delete meta.changed[k]; });
        meta.rev = put.rev; meta.at = Date.now(); saveMeta(); setBase(next);
        setState("ok");
        return changedOther;
      }
      throw new Error("Another device kept changing it; will retry");
    })().catch(function (e) {
      setState(navigator.onLine ? "error" : "offline", e && e.name === "OperationError" ? "This key can't open the synced data" : (e && e.message) || "Sync failed");
      return false;
    }).then(function (changed) {
      busy = null;
      if (changed && onChange) onChange();
      if (again) { again = false; schedule(300); }
      return changed;
    });
    return busy;
  }

  /* ---------- first screen: ask for the key, fetch the latest copy ---------- */
  var css = "#wzk{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;font-family:Poppins,system-ui,-apple-system,sans-serif;color:#E8F5E8;" +
    "background:radial-gradient(120% 70% at 0% 0%,rgba(15,92,50,.85),transparent 60%),radial-gradient(90% 60% at 100% 0%,rgba(201,161,90,.16),transparent 60%),linear-gradient(165deg,#0F1A0F,#080F09)}" +
    "#wzk .b{width:100%;max-width:380px;text-align:center}#wzk .m{width:64px;height:64px;border-radius:18px;margin:0 auto 18px;display:grid;place-items:center;background:linear-gradient(145deg,#2DBD6E,#0F5C32);box-shadow:0 14px 30px -12px rgba(45,189,110,.6),inset 0 1px 0 rgba(255,255,255,.35)}" +
    "#wzk h1{font-size:28px;font-weight:600;letter-spacing:-.02em;margin:0 0 6px}#wzk p{color:#A8CCA8;margin:0 0 22px;font-size:14px;line-height:1.5}" +
    "#wzk input{width:100%;box-sizing:border-box;padding:15px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#E8F5E8;font:inherit;font-size:16px;outline:none}" +
    "#wzk input:focus{border-color:#2DBD6E;box-shadow:0 0 0 4px rgba(45,189,110,.18)}" +
    "#wzk button{width:100%;margin-top:12px;padding:15px;border:0;border-radius:14px;background:#2DBD6E;color:#0F1A0F;font:inherit;font-size:16px;font-weight:600;cursor:pointer}" +
    "#wzk button.s{background:rgba(255,255,255,.07);color:#E8F5E8;border:1px solid rgba(255,255,255,.12)}#wzk button:disabled{opacity:.6}" +
    "#wzk .e{min-height:20px;margin-top:12px;color:#FF8A83;font-size:13px}#wzk .n{color:#8BB78A;font-size:12px;margin-top:18px;line-height:1.5}";
  var mark = '<svg width="30" height="30" viewBox="0 0 40 40" fill="none"><path d="M7 11l6 19 7-13 7 13 6-19" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function askKey(note) {
    return new Promise(function (done) {
      var s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
      var d = document.createElement("div"); d.id = "wzk";
      d.innerHTML = '<form class="b" autocomplete="off"><div class="m">' + mark + '</div><h1>My Planner</h1>' +
        '<p>Type your key once on each phone or laptop.<br>The same plan then shows everywhere.</p>' +
        '<input type="password" id="wzkIn" placeholder="Your key (ADMIN_KEY)" autocomplete="current-password">' +
        '<button type="submit" id="wzkGo">Open my planner</button><div class="e" id="wzkErr"></div>' +
        '<div class="n">Your plan is locked with this key on your device before it’s sent, so only your devices can read it.</div></form>';
      document.body.appendChild(d);
      var input = d.querySelector("#wzkIn"), err = d.querySelector("#wzkErr"), go = d.querySelector("#wzkGo");
      if (note) err.textContent = note;
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 50);
      d.querySelector("form").onsubmit = function (ev) {
        ev.preventDefault();
        var k = input.value.trim(); if (!k) { err.textContent = "Type your key"; return; }
        go.disabled = true; err.textContent = ""; go.textContent = "Checking…";
        rset(KEY, k);
        call("GET").then(function (r) {
          if (r.status === 401) throw new Error("That key isn’t right. Check ADMIN_KEY in Vercel.");
          if (r.status === 200 && r.blob) return unlock(r.blob, k).then(function () { return r; }, function () { throw new Error("That key can’t open your saved plan."); });
          return r;
        }).then(function (r) {
          if (r.status === 503 && r.code === "nostore") {
            err.style.color = "#F5A524";
            err.textContent = "Sync storage isn’t connected yet. Your plan is saved on this device for now and syncs once it’s connected.";
            go.textContent = "Continue"; go.disabled = false;
            d.querySelector("form").onsubmit = function (e2) { e2.preventDefault(); finish(); };
            return;
          }
          if (r.status !== 200 && r.status !== 503) throw new Error(r.error || "Couldn’t reach the site. Check your internet.");
          finish();
        }).catch(function (e) { rdel(KEY); err.style.color = ""; err.textContent = e.message; go.disabled = false; go.textContent = "Open my planner"; });
        function finish() { d.remove(); s.remove(); done(); }
      };
    });
  }

  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(r, ms); })]); }

  W.__wizSyncGate = (async function () {
    if (!document.body) await new Promise(function (r) { document.addEventListener("DOMContentLoaded", r, { once: true }); });
    if (!rget(KEY)) await askKey();
    await withTimeout(syncNow(), 8000); // slow internet: open with what's on this device, keep syncing in the background
    if (state === "badkey") { rdel(KEY); await askKey("Your key changed. Type the new one."); await withTimeout(syncNow(), 8000); }
  })();

  W.addEventListener("online", function () { schedule(200); });
  W.addEventListener("focus", function () { schedule(100); });   // switching back from another window
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") schedule(100); else if (pending()) syncNow(); });
  setInterval(function () { if (document.visibilityState === "visible") syncNow(); }, 45000);

  W.WizSync = {
    syncNow: syncNow,
    state: function () { return { state: state, msg: stateMsg, pending: pending(), at: meta.at || 0 }; },
    on: function (f) { listeners.push(f); },
    onChange: function (f) { onChange = f; },
    // Removes the key and this device's copy of the plan (it stays online and on your other devices).
    signOut: function () {
      quiet++;
      allKeys().forEach(function (k) { rdel(P + k); });
      rdel(KEY); rdel(META); rdel(BASE);
      location.reload();
    }
  };
})();
