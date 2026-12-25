/* Medicine & Health Tracker: walkthrough steps (see pwa/walk.js) */
(function () {
  // "Take the tour" as one of the app's own More rows (a flex row, text in line with the rows that have an icon),
  // and the app's small "Tap Taken…" tip bubble tucked away only while the tour is open (it sits over the + Add button)
  var st = document.createElement("style");
  st.textContent = ".wzw-again.item{display:flex;margin:0;font-weight:700}.wzw-again.item::before{content:'';width:40px;flex:none}" +
    "body:has(> .wzw:not([hidden])) #app .hint{display:none}";
  document.head.appendChild(st);
})();
window.WIZ_WALK = {
  // localStorage: wizMedHealth.v1 (and wizMedHealth.v1-broken); photos live in IndexedDB (wizMedHealthPhotos), not here
  keys: ["wizMedHealth.v1*"],
  mark: "💊",
  // the tab screens are showing: the "who is it for / name / start" setup and the recovery screen are done
  ready: function () { return !!document.querySelector("#app .shell nav.tabs a.nav-i") && !document.querySelector("#app main.ob"); },
  busy: "#sheet-root .sheet, #dialog-root .dialog",
  end: 'nav.tabs a.nav-i[href="#today"]',
  // "Take the tour" goes right after the "How to use" row in More
  entry: '#main a.item[href="#help"]',
  entryClass: "item",
  steps: [
    { go: 'nav.tabs a.nav-i[href="#today"]',
      el: function () {
        var s = document.querySelector("#main section.slot");
        if (s) return [s.querySelector(".slothead"), s.querySelector(".dose")].filter(Boolean);
        return document.querySelector("#main section.card.empty") || document.querySelector("#main .top");
      }, many: 2,
      en: ["Today's doses", "Every dose for today, by time of day. Tap Taken when a dose is taken."],
      ml: ["ഇന്നത്തെ മരുന്നുകൾ", "ഇന്ന് കഴിക്കേണ്ട ഓരോ മരുന്നും സമയം തിരിച്ച്. മരുന്ന് കഴിച്ചാൽ ‘കഴിച്ചു’ അമർത്താം."] },
    { el: "#app .side .take, #app .fab",
      en: ["Add anything here", "Tap + Add for a medicine from the prescription, a BP or sugar reading, or a doctor visit."],
      ml: ["ഇവിടെ എന്തും ചേർക്കാം", "മരുന്നും BP, ഷുഗർ റീഡിങ്ങും ഡോക്ടറെ കണ്ടതും ചേർക്കാൻ + ചേർക്കുക തൊടാം."] },
    { go: 'nav.tabs a.nav-i[href="#people"]', el: "#main .list.cards",
      en: ["Each person, one place", "Tap a person for their medicines, allergies, health card and calendar reminders."],
      ml: ["ഓരോരുത്തർക്കും ഓരോ പേജ്", "ഒരാളെ തൊട്ടാൽ അവരുടെ മരുന്നുകൾ, അലർജി, ഹെൽത്ത് കാർഡ്, കലണ്ടർ ഓർമ്മപ്പെടുത്തൽ എന്നിവ കാണാം."] },
    { go: 'nav.tabs a.nav-i[href="#meds"]', el: "#main a.card.pharm, #main section.card.empty, #main section.card .list > a.item", many: 2,
      en: ["Medicines and refills", "Every medicine with tablets left and when it runs out. The Pharmacy list shows what to buy."],
      ml: ["മരുന്നുകളും വാങ്ങാനുള്ളതും", "ഓരോ മരുന്നും എത്ര ബാക്കിയുണ്ട്, എന്ന് തീരും എന്നിവ. വാങ്ങേണ്ടവ മെഡിക്കൽ ഷോപ്പ് ലിസ്റ്റിൽ കാണാം."] },
    { go: 'nav.tabs a.nav-i[href="#health"]', el: "#main .rtiles",
      en: ["Readings and visits", "BP, sugar, weight, temperature and SpO₂ at a glance. Doctor visits and notes are just below."],
      ml: ["റീഡിങ്ങും ഡോക്ടർ സന്ദർശനവും", "BP, ഷുഗർ, ഭാരം, പനി, SpO₂ ഒറ്റനോട്ടത്തിൽ. ഡോക്ടറെ കണ്ടതും കുറിപ്പുകളും തൊട്ടുതാഴെ."] },
    { go: 'nav.tabs a.nav-i[href="#more"]',
      el: function () { var b = document.querySelector('#main [data-a="backup"]'); return b && b.closest(".card"); },
      en: ["Backup and settings", "Everything stays on this phone. Save a backup file here. Language, theme and How to use are in More too."],
      ml: ["ബാക്കപ്പും ക്രമീകരണങ്ങളും", "എല്ലാം ഈ ഫോണിൽ മാത്രം. ബാക്കപ്പ് ഫയൽ ഇവിടെ എടുക്കാം. ഭാഷ, തീം, ഉപയോഗിക്കേണ്ട വിധം ‘കൂടുതൽ’-ൽ ഉണ്ട്."] }
  ]
};
