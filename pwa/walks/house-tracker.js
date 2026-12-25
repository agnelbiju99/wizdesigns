/* House Construction Tracker: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wizHouseTracker.v1", "wizHouseTracker.v1-broken"],
  mark: "🏠",
  // the tab bar only shows once the 4-step setup (name, budget, abroad, start) is finished
  ready: function () { return !!document.querySelector("nav.tabs") && !document.querySelector("main.ob"); },
  busy: ".scrim, .dialog",
  end: 'nav.tabs a[href="#home"]',
  // inside the More card, right under its last row, How to use
  entry: function () { var a = document.querySelector('#main .list a.row.item[href="#help"]'); return a && a.closest("section.card"); },
  entryInside: true,
  entryClass: "btn ghost",
  steps: [
    { go: 'nav.tabs a[href="#home"]', el: "#main .ringcard, #main .tiles", many: 2,
      en: ["Home: your budget at a glance", "How much of your budget is used, what you have spent, money in hand and what is still to arrange."],
      ml: ["ഹോം: ബജറ്റ് ഒറ്റനോട്ടത്തിൽ", "ബജറ്റ് എത്ര ചെലവായി, ഇതുവരെ ചെലവായത്, കൈയിലുള്ളത്, ഇനി കണ്ടെത്തേണ്ടത് എന്നിവ ഇവിടെ കാണാം."] },
    { el: ".fab",
      en: ["Add a payment or bill", "Tap + Add for a payment, a material bill, a labour day, money received, a photo or a note."],
      ml: ["പണമോ ബില്ലോ ചേർക്കാം", "പണം കൊടുത്തത്, സാധനം, പണിക്കാർ, കിട്ടിയ പണം, ഫോട്ടോ, കുറിപ്പ്: എല്ലാം + തൊട്ട് ചേർക്കാം."] },
    { go: 'nav.tabs a[href="#stages"]', el: "#main a.card.stage", many: 3,
      en: ["Stages: each part of the build", "Foundation, walls, roof and the rest: what each stage cost against its budget, and whether it is done."],
      ml: ["ഘട്ടങ്ങൾ: പണിയുടെ ഓരോ ഭാഗവും", "അടിത്തറ, ഭിത്തി, വാർപ്പ് തുടങ്ങി ഓരോ ഘട്ടത്തിനും ബജറ്റിൽ എത്ര ചെലവായി, പണി കഴിഞ്ഞോ എന്ന് ഇവിടെ കാണാം."] },
    { go: 'nav.tabs a[href="#people"]', el: "#main a.card.person, #main .card.empty", many: 2,
      en: ["People: who you pay", "Contractor, mestri and workers: what was agreed, what you paid and the balance left."],
      ml: ["ആളുകൾ: ആർക്കൊക്കെ കൊടുക്കണം", "കോൺട്രാക്ടർ, മേസ്തിരി, പണിക്കാർ: പറഞ്ഞുറപ്പിച്ചതും കൊടുത്തതും ബാക്കിയും ഇവിടെ കാണാം."] },
    { go: 'nav.tabs a[href="#materials"]', el: '#main a.card[href^="#material/"], #main section.card .chips', many: 2,
      en: ["Materials: what you bought", "Cement, steel, sand and more: how much you bought, the average rate, and when the price went up."],
      ml: ["സാധനങ്ങൾ: വാങ്ങിയവ", "സിമന്റ്, കമ്പി, മണൽ തുടങ്ങിയവ എത്ര വാങ്ങി, ശരാശരി നിരക്ക്, വില കൂടിയോ എന്നെല്ലാം ഇവിടെ കാണാം."] },
    { go: 'nav.tabs a[href="#more"]', el: "#main #backup .stack",
      en: ["Backup, settings and help", "Back up your house records to a file, or restore one. House details, language and How to use are here too."],
      ml: ["ബാക്കപ്പും സെറ്റിങ്സും സഹായവും", "വീടിന്റെ കണക്കുകൾ ബാക്കപ്പ് ഫയലായി സൂക്ഷിക്കാം, തിരിച്ചെടുക്കാം. വീടിന്റെ വിവരങ്ങൾ, ഭാഷ, എങ്ങനെ ഉപയോഗിക്കാം എന്നിവയും ഇവിടെ."] }
  ]
};
