/* Subscription Check: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wiz_subcheck_v1", "wiz_subcheck_v1-broken"],
  mark: "🔁",
  nameMl: "സബ്സ്ക്രിപ്ഷൻ ചെക്ക്",
  // main screen only: the first-run screens (language, "add your first subscriptions") are a .qs page with no tab bar
  ready: function () { return !!document.querySelector("#app nav.tabs .tab") && !!document.querySelector("#app header.top") && !document.querySelector("#app .qs"); },
  busy: ".scrim",
  end: 'nav.tabs [data-to="today"]',
  entry: function () { var r = document.querySelector('#main .row[data-to="howto"]'); return r && r.closest("section"); },
  entryClass: "btn ghost block",
  steps: [
    { go: 'nav.tabs [data-to="today"]', el: "#main .card.hero, #main .card.hero-empty",
      en: ["What your subscriptions cost", "Everything you pay for, added up for a whole year, and which one charges you next."],
      ml: ["ഒരു വർഷം എത്ര ചെലവ്", "എല്ലാ സബ്സ്ക്രിപ്ഷനും കൂടി ഒരു വർഷം എത്ര ആകുന്നു, അടുത്ത ചാർജ് ഏതിന് എന്നിവ ഇവിടെ കാണാം."] },
    { el: "nav.tabs .tab.add",
      en: ["Add a subscription", "Tap + to add one. A name and a price are enough."],
      ml: ["പുതിയത് ചേർക്കാം", "+ തൊട്ട് ഒരു സബ്സ്ക്രിപ്ഷൻ ചേർക്കൂ. പേരും തുകയും മാത്രം മതി."] },
    { go: 'nav.tabs [data-to="subs"]', el: "#main .head, #main .filters .frow, #main .card.empty", many: 2,
      en: ["Every subscription in one list", "Search, switch between Active and All, and tap one to change it or see how to cancel it."],
      ml: ["എല്ലാം ഒരു ലിസ്റ്റിൽ", "തിരയാം, ‘ആക്ടീവ്’, ‘എല്ലാം’ മാറ്റി നോക്കാം. ഒന്നിൽ തൊട്ടാൽ മാറ്റം വരുത്താം, ക്യാൻസൽ ചെയ്യുന്ന വിധവും കാണാം."] },
    { go: 'nav.tabs [data-to="decide"]', el: "#main .head, #main .card.list .subrow:first-child, #main .head ~ .card.soft, #main .card.empty", many: 2,
      en: ["What to cancel?", "Ranked by how much you use each one. Tap Yes on Today when you use one, so this list stays right."],
      ml: ["എന്ത് നിർത്തണം?", "കുറച്ച് മാത്രം ഉപയോഗിക്കുന്നവ ആദ്യം. ഉപയോഗിച്ച ആഴ്ച ‘ഇന്ന്’ പേജിൽ ‘ഉവ്വ്’ തൊട്ടാൽ ഈ ലിസ്റ്റ് ശരിയായിരിക്കും."] },
    { go: 'nav.tabs [data-to="more"]', el: function () { var r = document.querySelector('#main .row[data-to="howto"]'); return r && r.closest("section"); },
      en: ["Monthly check and cancel help", "People you share with, a 2-minute monthly check, steps to cancel on UPI, card and app stores, and How to use."],
      ml: ["മാസ പരിശോധനയും ക്യാൻസൽ സഹായവും", "ഷെയർ ചെയ്യുന്ന ആളുകൾ, 2 മിനിറ്റിലെ മാസ പരിശോധന, UPI, കാർഡ്, ആപ്പ് സ്റ്റോർ എന്നിവയിൽ ക്യാൻസൽ ചെയ്യുന്ന വിധം, സഹായം."] },
    { go: 'nav.tabs [data-to="more"]', el: '#main .row[data-act="backup"], #main label.row.filebtn', many: 2,
      en: ["Keep a backup", "Download backup saves a copy of your list. Keep the file in Google Drive or your own WhatsApp chat."],
      ml: ["ബാക്കപ്പ് സൂക്ഷിക്കാം", "‘ബാക്കപ്പ് ഡൗൺലോഡ് ചെയ്യുക’ തൊട്ടാൽ ലിസ്റ്റിന്റെ കോപ്പി കിട്ടും. ഫയൽ Google Drive-ലോ WhatsApp-ലെ സ്വന്തം ചാറ്റിലോ സൂക്ഷിക്കൂ."] }
  ]
};
/* the app's own "Stuck? Help is here" bubble sits over the top card on the first opens: hidden only while the tour is open
   (keyed on the open tour overlay, because the app's render() rewrites the <html> class) */
(function () { var s = document.createElement("style"); s.textContent = "body:has(>.wzw:not([hidden])) #app .top .tip{visibility:hidden}"; document.head.appendChild(s); })();
