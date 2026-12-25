/* Solo Travel Planner: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wizSolo.v1*"],
  mark: "🎒",
  // the tab bar only exists once the 3-step setup (language, "I'm safe" contact, first trip) is finished
  ready: function () { return !!document.querySelector('#app .shell nav.tabs a[href="#today"]'); },
  // the New trip sheet that setup opens, the driver card and the photo viewer all lock the page
  busy: "body.locked, #sheet-root .sheet",
  end: 'a.nav-i[href="#today"]',
  // under the Settings list (Language, Dark mode) on More
  entry: function () { var b = document.querySelector('#main .mrow[data-a="themeFlip"]'); return b ? b.closest(".card") : null; },
  entryClass: "btn ghost block",
  // with no trip yet, Plan, Money and Bookings all show the same "No trip yet" card: those steps point at the tab instead
  steps: [
    { go: 'a.nav-i[href="#today"]',
      el: function () { return document.querySelector("#main .card.hero, #main button.safe, #main .card.empty"); },
      en: ["Today: your trip day", "Before you leave it counts down the days. On the trip it shows today's plan, money and your \"I'm safe\" button."],
      ml: ["ഇന്ന്: യാത്രയിലെ ഓരോ ദിവസവും", "യാത്രയ്ക്ക് മുമ്പ് എത്ര ദിവസം ബാക്കി എന്ന് കാണാം. യാത്രയിൽ ഇന്നത്തെ പ്ലാൻ, പണം, \"ഞാൻ സേഫ് ആണ്\" ബട്ടൺ ഇവിടെയുണ്ട്."] },
    { go: 'a.nav-i[href="#plan"]',
      el: function () { return document.querySelector("#main .daychips") || document.querySelectorAll('a.nav-i[href="#plan"]'); },
      en: ["Plan each day", "Pick a day and list what you'll do, with times. That night's stay shows on top."],
      ml: ["ഓരോ ദിവസവും പ്ലാൻ ചെയ്യാം", "ഒരു ദിവസം തിരഞ്ഞെടുത്ത് എന്തൊക്കെ ചെയ്യണം എന്ന് സമയത്തോടെ ചേർക്കാം. അന്നത്തെ താമസം മുകളിൽ കാണാം."] },
    { go: 'a.nav-i[href="#money"]',
      el: function () { return document.querySelector("#main .card.money") || document.querySelectorAll('a.nav-i[href="#money"]'); },
      en: ["Money: spent and balance", "Add each expense as you go. See what you've spent, what's left of your budget, and spends by day."],
      ml: ["പണം: ചെലവും ബാക്കിയും", "ഓരോ ചെലവും അപ്പോൾ തന്നെ ചേർക്കൂ. എത്ര ചെലവായി, ബജറ്റിൽ എത്ര ബാക്കി, ദിവസേനയുള്ള ചെലവ് എന്നിവ കാണാം."] },
    { go: 'a.nav-i[href="#bookings"]',
      el: function () { return document.querySelector('#main [data-a="addBooking"]') || document.querySelectorAll('a.nav-i[href="#bookings"]'); },
      en: ["All your bookings", "Train, bus, flight and stay bookings with their PNR or booking number, ready to copy or show."],
      ml: ["എല്ലാ ബുക്കിംഗുകളും ഒരിടത്ത്", "ട്രെയിൻ, ബസ്, ഫ്ലൈറ്റ്, താമസം: PNR അല്ലെങ്കിൽ ബുക്കിംഗ് നമ്പർ സഹിതം, കോപ്പി ചെയ്യാനോ കാണിക്കാനോ റെഡി."] },
    { go: 'a.nav-i[href="#more"]',
      el: function () { var b = document.querySelector('#main [data-a="backup"]'); return b ? b.closest(".card") : null; },
      en: ["Back up your trips", "Tap Back up now and then to save a copy of your trips. Safety, Packing, Journal and Language are on More too."],
      ml: ["ട്രിപ്പുകളുടെ ബാക്കപ്പ്", "ഇടയ്ക്കിടെ \"ബാക്കപ്പ് എടുക്കുക\" തൊട്ട് ട്രിപ്പുകളുടെ കോപ്പി സേവ് ചെയ്യൂ. സുരക്ഷ, പാക്കിംഗ്, ഡയറി, ഭാഷ എന്നിവയും ഇവിടെയുണ്ട്."] }
  ]
};
