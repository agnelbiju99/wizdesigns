/* NEET Study Tracker: walkthrough steps (see pwa/walk.js) */
(function () {
  // "Take the tour" as one of the app's own More rows (a flex row, text in line with the rows that have an icon),
  // and the app's small "New here? Tap ?" bubble tucked away only while the tour is open (it sat over the highlights)
  var st = document.createElement("style");
  st.textContent = ".wzw-again.more-item{display:flex;margin:0}.wzw-again.more-item::before{content:'';width:22px;flex:none}" +
    "body:has(> .wzw:not([hidden])) #app header .hint{display:none}";
  document.head.appendChild(st);
})();
window.WIZ_WALK = {
  // wiz_neet_v1 (+ -own, -broken) now; v1.0.0 kept its data under wiz_neet27_v1 (copied across, never deleted)
  keys: ["wiz_neet_v1*", "wiz_neet27_v1*"],
  mark: "🩺",
  // the tab screens are showing (the setup steps and the "unreadable data" screen are not)
  ready: function () { return !!document.querySelector("#app .shell") && !document.querySelector("#app .ob"); },
  busy: "#sheet-root .overlay",
  end: 'a.tab[href="#today"]',
  // "Take the tour" goes right after the "How to use" row in More
  entry: '#app main a.more-item[href="#help"]',
  entryClass: "more-item",
  steps: [
    { go: 'a.tab[href="#today"]', el: ".view-today section.hero",
      en: ["Days left to NEET", "Today opens with how many days are left to your exam, so you always know where you stand."],
      ml: ["NEET-ന് ഇനി എത്ര ദിവസം", "പരീക്ഷയ്ക്ക് ഇനി എത്ര ദിവസം കൂടി എന്ന് ‘ഇന്ന്’ തുറക്കുമ്പോൾ തന്നെ കാണാം."] },
    { el: ".view-today .o5, .view-today .o7", many: 2,
      en: ["Today's plan", "Up to 4 tasks for today: new chapters and revisions. Tick each one when done, or start the focus timer."],
      ml: ["ഇന്നത്തെ പ്ലാൻ", "ഇന്ന് ചെയ്യേണ്ട പുതിയ ചാപ്റ്ററുകളും റിവിഷനും. കഴിയുമ്പോൾ ടിക്ക് ചെയ്യാം, അല്ലെങ്കിൽ ഫോക്കസ് തുടങ്ങാം."] },
    { go: 'a.tab[href="#syllabus"]', el: ".view-syllabus .seg, .view-syllabus .scroll-x", many: 2,
      en: ["All 82 chapters", "Physics, Chemistry and Biology. Tap a chapter's status to move it from To do to Done, or flag weak ones."],
      ml: ["82 ചാപ്റ്ററുകളും ഇവിടെ", "ഫിസിക്സ്, കെമിസ്ട്രി, ബയോളജി. ചാപ്റ്ററിന്റെ നില മാറ്റാം, ദുർബല ചാപ്റ്ററുകൾ അടയാളപ്പെടുത്താം."] },
    { go: 'a.tab[href="#mocks"]', el: ".view-mocks section.card",
      en: ["Mock test scores", "Log every mock to see your score trend and why you lost marks."],
      ml: ["മോക്ക് ടെസ്റ്റ് മാർക്ക്", "ഓരോ മോക്കും ചേർത്താൽ മാർക്കിന്റെ പോക്കും മാർക്ക് പോയത് എന്തുകൊണ്ടെന്നും കാണാം."] },
    { go: 'a.tab[href="#revise"]', el: ".view-revise section.card",
      en: ["Revision rounds", "Every finished chapter gets three revision rounds. What's due today shows here."],
      ml: ["റിവിഷൻ റൗണ്ടുകൾ", "തീർന്ന ഓരോ ചാപ്റ്ററിനും മൂന്ന് റിവിഷൻ റൗണ്ട്. ഇന്ന് ചെയ്യേണ്ടവ ഇവിടെ കാണാം."] },
    { go: '[data-a="go"][data-to="more"], a.tab[href="#more"]',
      el: function () { var b = document.querySelector('#app main [data-a="backup"]'); return b && b.closest(".card"); },
      en: ["Backup and settings", "Your data stays on this phone. Download a backup here. Settings, reminders and How to use are in More too."],
      ml: ["ബാക്കപ്പും ക്രമീകരണങ്ങളും", "വിവരങ്ങൾ ഈ ഫോണിൽ മാത്രമാണ്. ബാക്കപ്പ് ഇവിടെ ഡൗൺലോഡ് ചെയ്യാം. ക്രമീകരണങ്ങളും സഹായവും ‘കൂടുതൽ’-ൽ ഉണ്ട്."] }
  ]
};
