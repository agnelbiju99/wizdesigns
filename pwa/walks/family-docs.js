/* Family Docs Tracker: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wiz_familydocs_v1*"],
  mark: "🗂️",
  // the main app (not the 5-step setup, the lock screen or the recovery screen, which all use "app solo")
  ready: function () { return !!document.querySelector('#app.app:not(.solo) [data-act="tab"][data-tab="home"]'); },
  busy: "#overlay",
  end: '[data-act="tab"][data-tab="home"]',
  // under the Help list (How to use, If you lose your phone …) on the More tab
  entry: function () { var h = document.querySelector('#main [data-act="openView"][data-v="howto"]'); return h ? h.closest(".card") || h : null; },
  entryClass: "btn secondary block",
  steps: [
    { go: '[data-act="tab"][data-tab="home"]', el: "#main section.dash .card.hero, #main .card.empty",
      en: ["Your family at a glance", "Home shows how many documents are all clear, and which ones expire soon or need you now."],
      ml: ["കുടുംബം ഒറ്റനോട്ടത്തിൽ", "എത്ര രേഖകൾ ശരിയാണ്, ഏതൊക്കെ ഉടൻ തീരുന്നു, ഏതൊക്കെ ഇപ്പോൾ ശ്രദ്ധിക്കണം എന്ന് ഹോമിൽ കാണാം."] },
    { el: 'nav.tabbar [data-act="addDoc"]',
      en: ["Add a document", "Tap + to add a passport, licence, policy or any other paper with its expiry date."],
      ml: ["രേഖ ചേർക്കുക", "+ തൊട്ട് പാസ്‌പോർട്ട്, ലൈസൻസ്, പോളിസി പോലുള്ള ഏത് രേഖയും കാലാവധി തീയതിയോടെ ചേർക്കാം."] },
    { go: '[data-act="tab"][data-tab="family"]', el: function () { return document.querySelector("#main .card-grid > .wcard") || document.querySelector("#main header.sh"); },
      en: ["Every person's cards", "Each family member has their own document cards. Tap a card to flip it and see its dates."],
      ml: ["ഓരോരുത്തരുടെയും കാർഡുകൾ", "കുടുംബത്തിലെ ഓരോരുത്തർക്കും സ്വന്തം രേഖാ കാർഡുകൾ. കാർഡ് ടാപ്പ് ചെയ്ത് മറിച്ചാൽ തീയതികൾ കാണാം."] },
    { go: '[data-act="tab"][data-tab="plan"]', el: '#main .seg[role="tablist"]',
      en: ["Plan: costs, calendar, checks", "What renewals will cost this year, what expires month by month, and checks for trips and life events."],
      ml: ["പ്ലാൻ: ചെലവ്, കലണ്ടർ, പരിശോധന", "ഈ വർഷം പുതുക്കലിന് എത്ര ചെലവ്, ഓരോ മാസവും തീരുന്നവ, യാത്രയ്ക്കും മറ്റും വേണ്ട പരിശോധനകൾ."] },
    { go: '[data-act="tab"][data-tab="more"]',
      el: function () { var b = document.querySelector('#main [data-act="backup"]'); return b ? b.closest(".group") || b : null; },
      en: ["Your data and backup", "Tap Download backup now and then to keep a copy of everything. Language and How to use are on this page too."],
      ml: ["നിങ്ങളുടെ വിവരങ്ങളും ബാക്കപ്പും", "ഇടയ്ക്ക് ബാക്കപ്പ് ഡൗൺലോഡ് ചെയ്ത് എല്ലാറ്റിന്റെയും കോപ്പി സൂക്ഷിക്കൂ. ഭാഷയും എങ്ങനെ ഉപയോഗിക്കാം എന്നതും ഇതേ പേജിലുണ്ട്."] }
  ]
};
