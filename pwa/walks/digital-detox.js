/* Digital Detox 30-Day Challenge: walkthrough steps (see pwa/walk.js) */
(function () {   // "Take the tour" as one of the app's own More rows (a flex row, text in line with the rows that have an icon)
  var st = document.createElement("style");
  st.textContent = ".wzw-again.row-link{display:flex;width:100%;margin:0;border:0;border-bottom:1px solid var(--border);background:none;" +
    "text-align:left;font-weight:700;cursor:pointer}.wzw-again.row-link::before{content:'';width:40px;flex:none}";
  document.head.appendChild(st);
})();
window.WIZ_WALK = {
  keys: ["wiz_detox_v1_in*"],
  mark: "🌿",
  // the tabs are showing: the 5-step first run is finished (and it is not the print page)
  ready: function () {
    var nav = document.getElementById("tabs"), b = document.body.classList;
    return !!nav && !nav.hidden && !!nav.querySelector('a[href="#today"]') && !b.contains("first-run-mode") && !b.contains("print-route");
  },
  busy: "#overlay:not([hidden])",
  end: '#tabs a[href="#today"]',
  // "Take the tour" goes right after the Help row in More
  entry: '#main nav.menu a.row-link[href="#more/help"]',
  entryClass: "row-link",
  steps: [
    { go: '#tabs a[href="#today"]', el: "#main section.hero",
      en: ["Today's goal", "Your screen time goal for today and your 30 days at a glance. Tap Log today at night to add your time."],
      ml: ["ഇന്നത്തെ ലക്ഷ്യം", "ഇന്നത്തെ screen time ലക്ഷ്യവും 30 ദിവസവും ഒറ്റനോട്ടത്തിൽ. രാത്രി ‘ഇന്നത്തേത് ചേർക്കുക’ തൊട്ട് സമയം ചേർക്കാം."] },
    { el: function () { return document.querySelector("#main .urge-btn") || document.querySelector("#main section.hero"); },
      en: ["Feel like scrolling?", "When the urge comes, tap here. Wait 2 minutes and try something else meanwhile."],
      ml: ["സ്ക്രോൾ ചെയ്യാൻ തോന്നുന്നോ?", "‘സ്ക്രോൾ ചെയ്യാൻ തോന്നുന്നു’ തൊടൂ. 2 മിനിറ്റ് കാത്തിരിക്കാം, അതിനിടയിൽ വേറൊന്ന് ചെയ്തുനോക്കാം."] },
    { el: function () { return document.querySelector("#main section.task") || document.querySelector("#main section.hero"); },
      en: ["One small task a day", "Each day has one small task. Tap Mark done when you finish it."],
      ml: ["ദിവസവും ഒരു ചെറിയ ടാസ്ക്", "ഓരോ ദിവസവും ഒരു ചെറിയ ടാസ്ക് ഉണ്ട്. ചെയ്തുകഴിഞ്ഞാൽ ‘ടിക്ക് ഇടുക’ തൊടാം."] },
    { go: '#tabs a[href="#progress"]', el: "#main .chart-card",
      en: ["See your progress", "Your screen time for each of the 30 days against your goal, with your streak and days on track."],
      ml: ["പുരോഗതി കാണാം", "30 ദിവസത്തെ ഓരോ ദിവസത്തെയും screen time, ലക്ഷ്യവുമായി ഒത്തുനോക്കി. streak-ഉം കാണാം."] },
    { go: '#tabs a[href="#swaps"]', el: "#main .pick-card, #main .filters .chips", many: 2,
      en: ["Swaps: things to do instead", "Tap Pick one for me, or filter by how long you have and where you are."],
      ml: ["പകരം ചെയ്യാൻ", "‘എനിക്കായി ഒന്ന് എടുക്കൂ’ തൊടാം, അല്ലെങ്കിൽ സമയവും സ്ഥലവും നോക്കി തിരഞ്ഞെടുക്കാം."] },
    { go: '#tabs a[href="#more"]', el: '#main a.row-link[href="#more/backup"], #main a.row-link[href="#more/settings"]', many: 2,
      en: ["Backup and settings", "Save a copy of your days in Backup and export. Change goals, theme and language in Settings."],
      ml: ["ബാക്കപ്പും സെറ്റിംഗ്സും", "‘ബാക്കപ്പും എക്സ്പോർട്ടും’-ൽ ദിവസങ്ങളുടെ കോപ്പി സൂക്ഷിക്കാം. ലക്ഷ്യം, തീം, ഭാഷ ‘സെറ്റിംഗ്സ്’-ൽ മാറ്റാം."] }
  ]
};
