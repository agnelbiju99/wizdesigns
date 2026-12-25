/* Current Bill Kaaval: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wiz_billkaaval_v1", "wiz_billkaaval_v1-broken"],
  mark: "💡",
  nameMl: "കറന്റ് ബിൽ കാവൽ",
  // main screen only: the first-run "last KSEB bill" form (.qs) and the recovery screen have no tab bar
  ready: function () { return !!document.querySelector("#app nav.tabs .tab") && !!document.querySelector("#app header.top") && !document.querySelector("#app .qs"); },
  busy: ".scrim",
  end: 'nav.tabs [data-to="today"]',
  entry: function () { var r = document.querySelector('#main .row[data-to="howto"]'); return r && r.closest("section"); },
  entryClass: "btn ghost block",
  steps: [
    { go: 'nav.tabs [data-to="today"]', el: "#main .card.hero, #main .card.hero-empty",
      en: ["Your bill before it comes", "What this bill is heading for at your pace, and how many units you have used so far."],
      ml: ["ബിൽ വരുംമുമ്പേ അറിയാം", "ഈ പോക്കിൽ ബിൽ ഏകദേശം എത്രയാകും, ഇതുവരെ എത്ര യൂണിറ്റ് ആയി എന്നിവ ഇവിടെ കാണാം."] },
    { el: "nav.tabs .tab.add",
      en: ["Add a meter reading", "Look at the number on your meter and tap + to add it. Once a week is enough."],
      ml: ["മീറ്റർ റീഡിങ് ചേർക്കാം", "മീറ്ററിലെ സംഖ്യ നോക്കി + തൊട്ട് ചേർക്കൂ. ആഴ്ചയിൽ ഒന്ന് മതി."] },
    { go: 'nav.tabs [data-to="readings"]', el: "#main .head, #main .card.stats3, #main .card.empty", many: 2,
      en: ["Readings and units so far", "Every reading this bill period, the units used and the next bill date. Tap a reading to fix it."],
      ml: ["മീറ്റർ റീഡിങ്", "ഈ ബില്ലിലെ എല്ലാ റീഡിങ്ങും, ഇതുവരെ എത്ര യൂണിറ്റ്, അടുത്ത ബിൽ തീയതി. തെറ്റിയാൽ റീഡിങ്ങിൽ തൊട്ട് തിരുത്താം."] },
    { go: 'nav.tabs [data-to="appliances"]', el: "#main .head, #main .card.list .item:first-child, #main .card.empty", many: 2,
      en: ["Which appliance uses the most", "Add your AC, fans and fridge to see roughly how much of the bill each one takes."],
      ml: ["ഏത് ഉപകരണമാണ് കൂടുതൽ എടുക്കുന്നത്", "AC, ഫാൻ, ഫ്രിഡ്ജ് എന്നിവ ചേർത്താൽ ഓരോന്നും ബില്ലിൽ ഏകദേശം എത്ര എടുക്കുന്നു എന്ന് കാണാം."] },
    { go: 'nav.tabs [data-to="more"]', el: function () { var r = document.querySelector('#main .row[data-to="howto"]'); return r && r.closest("section"); },
      en: ["Bills, calculator and help", "Check a bill, work out the amount for any units, see the rates, and How to use with examples."],
      ml: ["ബില്ലുകൾ, കാൽക്കുലേറ്റർ, സഹായം", "ബിൽ ഒത്തുനോക്കാം, യൂണിറ്റിന് എത്ര തുക എന്ന് കണക്കാക്കാം, നിരക്കുകൾ കാണാം. സംശയം വന്നാൽ ‘എങ്ങനെ ഉപയോഗിക്കാം’ നോക്കൂ."] },
    { go: 'nav.tabs [data-to="more"]', el: '#main .row[data-act="backup"], #main label.row.filebtn', many: 2,
      en: ["Keep a backup", "Download backup saves a copy of your readings. Keep the file in Google Drive or your own WhatsApp chat."],
      ml: ["ബാക്കപ്പ് സൂക്ഷിക്കാം", "‘ബാക്കപ്പ് ഡൗൺലോഡ് ചെയ്യുക’ തൊട്ടാൽ റീഡിങ്ങുകളുടെ കോപ്പി കിട്ടും. ഫയൽ Google Drive-ലോ WhatsApp-ലെ സ്വന്തം ചാറ്റിലോ സൂക്ഷിക്കൂ."] }
  ]
};
/* the app's own "Stuck? Help is here" bubble sits over the top card on the first opens: hidden only while the tour is open
   (keyed on the open tour overlay, because the app's render() rewrites the <html> class) */
(function () { var s = document.createElement("style"); s.textContent = "body:has(>.wzw:not([hidden])) #app .top .tip{visibility:hidden}"; document.head.appendChild(s); })();
