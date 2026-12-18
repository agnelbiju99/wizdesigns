/* My Planner: the sync button in the header. Added at the end of the planner's page by planner/build.py;
   planner/sync.js (earlier in the page) does the syncing. */
(function () {
  var S = window.WizSync; if (!S) return;
  var right = document.querySelector(".header-right") || document.querySelector(".util"); if (!right) return;
  var b = document.createElement("button");
  b.id = "wzSync"; b.type = "button"; b.title = "Sync";
  b.innerHTML = '<span class="d"></span><span class="t">Synced</span>';
  var th = document.getElementById("themeSw"); right.insertBefore(b, th && th.parentNode === right ? th : right.firstChild);

  var sheet = document.createElement("div"); sheet.id = "wzSheet";
  sheet.innerHTML = '<div class="in"><h3 id="wzT"></h3><p id="wzM"></p>' +
    '<button class="p" id="wzNow">Sync now</button><button id="wzOut">Sign out on this device</button><button class="x" id="wzClose">Close</button></div>';
  document.body.appendChild(sheet);

  function ago(t) {
    if (!t) return "";
    var s = Math.round((Date.now() - t) / 1000);
    if (s < 60) return "just now"; if (s < 3600) return Math.round(s / 60) + " min ago";
    if (s < 86400) return Math.round(s / 3600) + " h ago"; return new Date(t).toLocaleDateString();
  }
  var LABEL = { ok: "Synced", syncing: "Syncing…", offline: "Offline", nostore: "On this device", error: "Not synced", badkey: "Key needed", idle: "Synced" };
  function text(st) {
    switch (st.state) {
      case "ok": case "idle": return ["All devices up to date", "Last synced " + (ago(st.at) || "just now") + ". Changes you make here show on your other devices within a minute."];
      case "syncing": return ["Syncing…", "Sending and fetching your latest changes."];
      case "offline": return ["You’re offline", "Keep using it. Your changes are saved here and sync when you’re back online."];
      case "nostore": return ["Saved on this device only", "Sync storage isn’t connected yet. Once it is, everything you added here syncs by itself."];
      case "badkey": return ["Key not accepted", "Your key was changed in Vercel. Sign out here and type the new key."];
      default: return ["Couldn’t sync", (st.msg || "Something went wrong") + ". Your changes are safe on this device; it will try again."];
    }
  }
  function paint() {
    var st = S.state();
    b.dataset.s = st.state;
    b.querySelector(".t").textContent = st.state === "ok" && st.pending ? "Syncing…" : (LABEL[st.state] || "Sync");
    var t = text(st); document.getElementById("wzT").textContent = t[0]; document.getElementById("wzM").textContent = t[1];
  }
  S.on(paint); paint();
  b.onclick = function () { paint(); sheet.classList.add("on"); };
  sheet.onclick = function (e) { if (e.target === sheet) sheet.classList.remove("on"); };
  document.getElementById("wzClose").onclick = function () { sheet.classList.remove("on"); };
  document.getElementById("wzNow").onclick = function () { S.syncNow().then(paint); paint(); };
  document.getElementById("wzOut").onclick = function () {
    var st = S.state();
    var warn = st.pending ? "\n\nSome changes on this device haven\u2019t synced yet and will be lost." : "";
    if (confirm("Sign out on this device? Your plan is removed from this device but stays saved online and on your other devices." + warn)) S.signOut();
  };

  // A change came in from another device while this one is open: redraw with it.
  // If you're typing in a box, wait until you leave it, so your typing isn't wiped.
  var waiting = false;
  function redraw() { try { if (typeof init === "function") { init(); return; } } catch (e) {} location.reload(); }
  function typing() { var a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
  S.onChange(function () {
    if (!typing()) return redraw();
    if (waiting) return; waiting = true;
    document.addEventListener("focusout", function f() {
      setTimeout(function () { if (typing()) return; document.removeEventListener("focusout", f); waiting = false; redraw(); }, 50);
    });
  });
})();
