/* Board Exam Tracker: walkthrough steps (see pwa/walk.js) */
(function () {   // the app's .btn is a flex box; keep it one (the tour button's own style makes it a block)
  var st = document.createElement("style");
  st.textContent = ".wzw-again.btn{display:flex;margin:12px 0 0}";
  document.head.appendChild(st);
})();
window.WIZ_WALK = {
  keys: ["wiz_boardexam_v1*"],
  mark: "📚",
  // main screen: tabs are showing, the board/class setup is finished, and no inner page (focus, badges, guide) is open
  ready: function () {
    var app = document.getElementById("app");
    return !!app && !app.classList.contains("no-nav") && !app.classList.contains("preview") &&
      !!document.querySelector('[data-act="tab"][data-tab="home"]') && !document.querySelector("#main .sub-top");
  },
  busy: "#overlay",
  end: '[data-act="tab"][data-tab="home"]',
  // "Take the tour" goes under the Help card (How to use), as one of the app's own outlined buttons
  entry: function () { var g = document.querySelector('#main [data-act="openView"][data-view="guide"]'); return g && g.closest(".card"); },
  entryClass: "btn secondary block",
  steps: [
    { go: '[data-act="tab"][data-tab="home"]', el: function () { return document.querySelector("#main section.hero") || document.querySelector("#main .home-head"); },
      en: ["Countdown to your next paper", "Home shows how many days are left for your next paper, with its date and time."],
      ml: ["അടുത്ത പരീക്ഷയിലേക്കുള്ള കൗണ്ട്ഡൗൺ", "അടുത്ത പരീക്ഷയ്ക്ക് ഇനി എത്ര ദിവസം കൂടി, അതിന്റെ തീയതിയും സമയവും ഹോമിൽ കാണാം."] },
    { el: function () { return document.querySelector("#todayFocus") || document.querySelector("#main section.hero"); },
      en: ["Today's plan", "The chapters to study today. Tick each one when you finish it, or start a focus session."],
      ml: ["ഇന്നത്തെ പ്ലാൻ", "ഇന്ന് പഠിക്കേണ്ട പാഠങ്ങൾ. ഓരോന്നും കഴിയുമ്പോൾ ടിക്ക് ചെയ്യാം, അല്ലെങ്കിൽ ഫോക്കസ് സെഷൻ തുടങ്ങാം."] },
    { go: '[data-act="tab"][data-tab="plan"]', el: "#main header.sh, #main .seg.full", many: 2,
      en: ["Your whole plan, day by day", "See every day until your exams, or each subject's chapters. Tap Edit to move chapters around."],
      ml: ["നിന്റെ മുഴുവൻ പ്ലാൻ, ദിവസം തിരിച്ച്", "പരീക്ഷ വരെയുള്ള ഓരോ ദിവസവും, ഓരോ വിഷയത്തിന്റെ പാഠങ്ങളും കാണാം. പാഠങ്ങൾ മാറ്റാൻ എഡിറ്റ് തൊടൂ."] },
    { go: '[data-act="tab"][data-tab="timetable"]', el: "#main section.tt-hero, #main .seg.full", many: 2,
      en: ["Your exam timetable", "Dates of your papers with days left. Switch to the full board timetable, or share it on WhatsApp."],
      ml: ["നിന്റെ പരീക്ഷാ ടൈംടേബിൾ", "നിന്റെ പരീക്ഷകളുടെ തീയതിയും ബാക്കി ദിവസങ്ങളും. ബോർഡിന്റെ മുഴുവൻ ടൈംടേബിളും കാണാം, WhatsApp-ൽ അയയ്ക്കാം."] },
    { go: '[data-act="tab"][data-tab="insights"]', el: "#main .tiles, #main .card.empty",
      en: ["See your week", "Chapters done, revisions, focus minutes and your streak, from what you tick. Parents can see it too."],
      ml: ["നിന്റെ ആഴ്ച ഒറ്റനോട്ടത്തിൽ", "കഴിഞ്ഞ പാഠങ്ങൾ, റിവിഷൻ, ഫോക്കസ് മിനിറ്റ്, തുടർച്ചയായ ദിവസങ്ങൾ. രക്ഷിതാക്കളെയും കാണിക്കാം."] },
    { go: '[data-act="tab"][data-tab="more"]',
      el: function () { var b = document.querySelector('#main [data-act="backup"]'); return b && b.closest(".card"); },
      en: ["Backup and settings", "Download a backup of your plan here. Change subjects, language and theme, or open How to use."],
      ml: ["Backup, സെറ്റിംഗ്സ്", "നിന്റെ പ്ലാനിന്റെ Backup ഇവിടെ ഡൗൺലോഡ് ചെയ്യാം. വിഷയങ്ങൾ, ഭാഷ, തീം മാറ്റാം, ഉപയോഗിക്കേണ്ട വിധവും കാണാം."] }
  ]
};
