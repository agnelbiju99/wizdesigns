/* Vehicle Book: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wiz_vehicle_in_v1"],
  mark: "🛵",
  nameMl: "വണ്ടി ബുക്ക്",
  // the tab bar only shows once the language step is done (it is hidden on the setup and recovery screens)
  ready: function () { return !!document.querySelector("#page nav.tabs") && !document.querySelector(".main [data-act='setup-next']"); },
  busy: ".scrim",
  end: '.tabs [data-act="go"][data-to="today"]',
  entry: function () { var b = document.querySelector('.main .card.list [data-act="go"][data-to="howto"]'); return b && b.closest(".card"); },
  entryClass: "btn",
  steps: [
    { go: '.tabs [data-act="go"][data-to="today"]', el: ".main .hero, .main > section.card.empty, .main .welcome h1, .main .welcome .btn.primary", many: 2,
      en: ["Today: the real monthly cost", "Fuel, loan, service and papers added up into one monthly figure, plus what is due next."],
      ml: ["ഇന്ന്: ശരിക്കുള്ള മാസച്ചെലവ്", "ഇന്ധനം, ലോൺ, സർവീസ്, രേഖകൾ എല്ലാം ചേർത്ത് വണ്ടിക്ക് മാസം ശരിക്കും എത്രയാകുമെന്നും അടുത്തത് എന്താണെന്നും ഇവിടെ കാണാം."] },
    { el: ".tabs .tab.add",
      en: ["Log fuel or a bill", "Tap Log each time you fill fuel, pay a bill or get a service. It takes a few seconds."],
      ml: ["ഇന്ധനവും ബില്ലും ചേർക്കാം", "ഇന്ധനം അടിക്കുമ്പോഴും ബില്ല് കൊടുക്കുമ്പോഴും സർവീസ് ചെയ്യുമ്പോഴും 'ചേർക്കൂ' തൊട്ട് എഴുതാം. കുറച്ച് സെക്കൻഡ് മതി."] },
    { go: '.tabs [data-act="go"][data-to="costs"]', el: ".main .mnav, .main > section.card:first-of-type", many: 2,
      en: ["Costs, month by month", "Real cost spreads big bills like insurance over their months. Paid is the cash that left your hand that month."],
      ml: ["ചെലവ്, ഓരോ മാസവും", "ഇൻഷുറൻസ് പോലുള്ള വലിയ ബില്ലുകൾ മാസങ്ങളായി വീതിച്ചതാണ് ശരിക്കുള്ള ചെലവ്. ആ മാസം കൈയിൽ നിന്ന് പോയ പണമാണ് കൊടുത്തത്."] },
    { go: '.tabs [data-act="go"][data-to="service"]', el: ".main > section.card:first-of-type",
      en: ["Service: know when it's due", "Set how often you service and the next date shows here, by date or by km. Your service history is kept below."],
      ml: ["സർവീസ് എപ്പോഴെന്ന് അറിയാം", "എത്ര കൂടുമ്പോൾ സർവീസ് ചെയ്യുമെന്ന് എഴുതിയാൽ അടുത്ത തീയതി ഇവിടെ കാണാം. സർവീസ് ചരിത്രം താഴെയുണ്ട്."] },
    { go: '.tabs [data-act="go"][data-to="more"]', el: ".main #data + .card > :nth-child(1), .main #data + .card > :nth-child(2)", many: 2,
      en: ["Backup and more", "Back up your entries to a file or restore one. Papers, Loan, How to use and Settings are here too."],
      ml: ["ബാക്കപ്പും മറ്റും", "എൻട്രികൾ ബാക്കപ്പ് ഫയലായി സൂക്ഷിക്കാം, തിരികെ എടുക്കാം. രേഖകൾ, ലോൺ, ഉപയോഗിക്കേണ്ട വിധം, സെറ്റിങ്സ് എന്നിവയും ഇവിടെയാണ്."] }
  ]
};
