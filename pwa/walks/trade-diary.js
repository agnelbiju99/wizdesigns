/* Trade Diary: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wiz_tradediary_v1", "wiz_tradediary_v1.lang", "wiz_tradediary_v1.look", "wiz_tradediary_v1-broken"],
  mark: "📈",
  nameMl: "ട്രേഡ് ഡയറി",
  // main screen only: the first run (language, then 3 rule steps) is a .qs page with no tab bar; so is the recovery page
  ready: function () { return !!document.querySelector("#app nav.tabs .tab") && !!document.querySelector("#app header.top") && !document.querySelector("#app .qs"); },
  busy: ".scrim, .stop",
  end: 'nav.tabs [data-to="today"]',
  entry: function () { var r = document.querySelector('#main .item[data-to="howto"]'); return r && r.closest("section"); },
  entryClass: "btn ghost block",
  steps: [
    { go: 'nav.tabs [data-to="today"]', el: "#main .card.hero",
      en: ["Today's P&L and your daily stop", "Today's net, trades taken out of your daily max, and how much of your daily loss limit is used."],
      ml: ["ഇന്നത്തെ P&L, ഡെയ്ലി സ്റ്റോപ്പ്", "ഇന്നത്തെ നെറ്റ്, എത്ര ട്രേഡ് എടുത്തു, ദിവസത്തെ ലോസ് ലിമിറ്റിൽ എത്ര ഉപയോഗിച്ചു എന്നിവ ഇവിടെ കാണാം."] },
    { el: "#main .checkcard",
      en: ["Before a trade", "Tick each one before you take a trade. Tap Edit to make the list your own."],
      ml: ["ട്രേഡിന് മുമ്പ്", "ഓരോന്നും ടിക്ക് ചെയ്ത് മാത്രം ട്രേഡ് എടുക്കൂ. ലിസ്റ്റ് നിങ്ങളുടേതാക്കാൻ ‘മാറ്റൂ’ തൊടൂ."] },
    { el: "nav.tabs .tab.add",
      en: ["Log a trade", "Tap + after a trade: instrument, lots, entry and exit. Net after charges shows as you type."],
      ml: ["ട്രേഡ് ചേർക്കൂ", "ട്രേഡ് കഴിഞ്ഞാൽ + തൊടൂ: ഇൻസ്ട്രുമെന്റ്, ലോട്ട്, എൻട്രി, എക്സിറ്റ്. ചാർജസ് കഴിഞ്ഞുള്ള നെറ്റ് അപ്പോൾ തന്നെ കാണാം."] },
    { go: 'nav.tabs [data-to="calendar"]', el: "#main .head, #main .card.half", many: 2,
      en: ["Calendar", "This month's net and the days you kept your rules. Below, each day is coloured by its net; tap a day to see it."],
      ml: ["കലണ്ടർ", "ഈ മാസത്തെ നെറ്റ്, റൂൾ പാലിച്ച ദിവസങ്ങൾ. താഴെ ഓരോ ദിവസവും നെറ്റ് അനുസരിച്ച് നിറത്തിൽ; ഒരു ദിവസം തൊട്ടാൽ വിവരം കാണാം."] },
    { go: 'nav.tabs [data-to="review"]', el: "#main .head, #main .seg.range", many: 2,
      en: ["Review: what cost you money", "Net, charges, win rate and what each mistake cost, for this week, this month or all time."],
      ml: ["റിവ്യൂ: പണം കളഞ്ഞത് എന്ത്", "നെറ്റ്, ചാർജസ്, വിൻ റേറ്റ്, ഓരോ തെറ്റിനും എത്ര പോയി എന്നിവ: ഈ ആഴ്ച, ഈ മാസം, അല്ലെങ്കിൽ എല്ലാം."] },
    { go: 'nav.tabs [data-to="more"]', el: '#main .item[data-act="backup"], #main label.item', many: 2,
      en: ["Keep a backup", "Download backup every week and keep the file in Drive or on WhatsApp. How to use and Import are at the top of More."],
      ml: ["ബാക്കപ്പ് സൂക്ഷിക്കാം", "എല്ലാ ആഴ്ചയും ബാക്കപ്പ് ഡൗൺലോഡ് ചെയ്ത് Drive-ലോ WhatsApp-ലോ സൂക്ഷിക്കൂ. ‘എങ്ങനെ ഉപയോഗിക്കാം’ ‘കൂടുതൽ’-ന്റെ മുകളിലുണ്ട്."] }
  ]
};
