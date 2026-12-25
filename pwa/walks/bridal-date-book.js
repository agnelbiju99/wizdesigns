/* Bridal Date Book: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wiz_bridaldate_in_v1"],
  mark: "💄",
  nameMl: "ബ്രൈഡൽ ഡേറ്റ് ബുക്ക്",
  // the tab bar only shows once the language and "What do you do?" steps are done (hidden on setup and recovery screens)
  ready: function () { return !!document.querySelector("#page nav.tabs") && !document.querySelector(".main [data-act='setup-next']"); },
  busy: ".scrim",
  end: '.tabs [data-act="go"][data-to="today"]',
  entry: function () { var b = document.querySelector('.main .card.list [data-act="open-page"][data-to="settings"]'); return b && b.closest(".card"); },
  entryClass: "btn",
  steps: [
    { go: '.tabs [data-act="go"][data-to="today"]', el: ".main .hero, .main > section.card.empty, .main .welcome h1, .main .welcome .btn.primary", many: 2,
      en: ["Today: when to leave home", "Your next function and the time to leave home, worked out from when the bride must be ready. Clashes show here too."],
      ml: ["ഇന്ന്: എപ്പോൾ ഇറങ്ങണം", "അടുത്ത ഫങ്ഷനും, ബ്രൈഡ് റെഡിയാകേണ്ട സമയം നോക്കി വീട്ടിൽ നിന്ന് ഇറങ്ങേണ്ട സമയവും ഇവിടെ കാണാം. ക്ലാഷുകളും ഇവിടെ കാണിക്കും."] },
    { el: ".tabs .tab.add",
      en: ["Add a booking", "Tap Add when someone books. A name, the functions, a date and a ready-by time are enough."],
      ml: ["ബുക്കിംഗ് ചേർക്കാം", "ആരെങ്കിലും ബുക്ക് ചെയ്താൽ 'ചേർക്കൂ' അമർത്തൂ. പേര്, ഫങ്ഷൻ, ഡേറ്റ്, റെഡിയാകേണ്ട സമയം. ഇത്രയും മതി."] },
    { go: '.tabs [data-act="go"][data-to="calendar"]', el: ".main section.card.cal",
      en: ["Calendar: your month at a glance", "Confirmed dates, enquiries on hold, clashes and days you blocked, each in its own colour. Tap a day to see it."],
      ml: ["കലണ്ടർ: മാസം ഒറ്റനോട്ടത്തിൽ", "ഉറപ്പിച്ചവ, ഹോൾഡിലുള്ള എൻക്വയറികൾ, ക്ലാഷുകൾ, ബ്ലോക്ക് ചെയ്ത ദിവസങ്ങൾ എല്ലാം വെവ്വേറെ നിറത്തിൽ. ഒരു ദിവസം അമർത്തിയാൽ വിവരം കാണാം."] },
    { go: '.tabs [data-act="go"][data-to="calendar"]', el: ".main .askrow",
      en: ["Is a date free?", "When someone asks for a date, check here. You see Free, Held, Taken or Blocked, and can reply on WhatsApp."],
      ml: ["ഡേറ്റ് ഒഴിവുണ്ടോ?", "ആരെങ്കിലും ഡേറ്റ് ചോദിച്ചാൽ ഇവിടെ നോക്കൂ. ഒഴിവുണ്ടോ, ഹോൾഡിലാണോ, ബ്ലോക്കാണോ എന്ന് കാണാം. വാട്സ്ആപ്പിൽ മറുപടിയും അയയ്ക്കാം."] },
    { go: '.tabs [data-act="go"][data-to="money"]', el: ".main .halves, .main > section.card.empty",
      en: ["Money: advances and balances", "How much is still to collect, what is overdue, and what you received each month."],
      ml: ["പണം: അഡ്വാൻസും ബാക്കിയും", "ഇനി എത്ര കിട്ടാനുണ്ട്, ഏതൊക്കെ വൈകി, ഓരോ മാസവും എത്ര കിട്ടി എന്നെല്ലാം ഇവിടെ കാണാം."] },
    { go: '.tabs [data-act="go"][data-to="more"]', el: ".main #data + .card > :nth-child(1), .main #data + .card > :nth-child(2)", many: 2,
      en: ["Backup and more", "Back up your bookings to a file or restore one. Kit checklists, Messages, Settings and How to use are here too."],
      ml: ["ബാക്കപ്പും മറ്റും", "ബുക്കിംഗുകൾ ബാക്കപ്പ് ഫയലായി സൂക്ഷിക്കാം, തിരിച്ചെടുക്കാം. കിറ്റ് ലിസ്റ്റുകൾ, മെസേജുകൾ, സെറ്റിംഗ്സ്, ഉപയോഗിക്കേണ്ട വിധം എന്നിവയും ഇവിടെ."] }
  ]
};
