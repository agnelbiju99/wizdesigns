/* Student Budget Planner: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  // v2 key, plus the v1 key it moves data from on first open (an old Pocket Kaasu buyer is not a new buyer)
  keys: ["kaasuMeter.in.v2*", "pocketKaasu.kerala.v1"],
  mark: "💰",
  // main tabs only, once the app's own 5-step setup is finished or skipped (never on top of the Add form)
  ready: function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem("kaasuMeter.in.v2") || "null"); } catch (e) {}
    return !!(s && s.setupDone) && !document.querySelector("main.setup") &&
      /^(#?$|#(home|friends|goals|more)$)/.test(location.hash) && !!document.querySelector("nav.nav a");
  },
  busy: "#sheetWrap:not([hidden]), #toast.show",
  end: 'nav.nav a[href="#home"]',
  entry: function () { var a = document.querySelector('#main a.item[href="#help"]'); return a && a.closest(".card"); },
  entryClass: "btn block",
  steps: [
    { go: 'nav.nav a[href="#home"]', el: "#main #hero",
      en: ["Left till money day", "What you can still spend until your next money comes, and about how much a day."],
      ml: ["പൈസ വരുന്നതുവരെ ബാക്കി", "അടുത്ത പൈസ വരുന്നതുവരെ ഇനി എത്ര ചെലവാക്കാം, ദിവസം ഏകദേശം എത്ര എന്നിവ ഇവിടെ കാണാം."] },
    { el: "#main .quick",
      en: ["Spend, money in, can I afford?", "Log a spend or money that came in. Can I afford? checks a buy before you pay."],
      ml: ["ചെലവ്, പൈസ വന്നു, വാങ്ങാമോ?", "ചെലവോ വന്ന പൈസയോ ഇവിടെ ചേർക്കാം. വാങ്ങും മുമ്പ് പൈസ തികയുമോ എന്ന് 'വാങ്ങാമോ?' നോക്കി പറയും."] },
    { go: 'nav.nav a[href="#friends"]', el: "#main .two-stats, #main .quick", many: 2,
      en: ["Lend, borrow, split a bill", "Keep track of who owes you and whom you owe, and split a bill with friends."],
      ml: ["കൊടുത്തത്, വാങ്ങിയത്, ബിൽ", "ആര് നിങ്ങൾക്ക് തരാനുണ്ട്, നിങ്ങൾ ആർക്ക് കൊടുക്കാനുണ്ട് എന്ന് ഓർത്തുവെക്കാം. കൂട്ടുകാരുമായി ബിൽ പങ്കിടാം."] },
    { go: 'nav.nav a[href="#goals"]', el: "#main .goal-top",
      en: ["Savings goals", "Set aside a small slice each money cycle and save towards the things you want."],
      ml: ["സമ്പാദ്യ ലക്ഷ്യങ്ങൾ", "ഓരോ തവണ പൈസ വരുമ്പോഴും ചെറിയൊരു തുക മാറ്റിവെച്ച് ആഗ്രഹിക്കുന്നതിനായി സമ്പാദിക്കാം."] },
    { go: 'nav.nav a[href="#more"]', el: "#main #backup h2, #main #backup p.small, #main #backup [data-act='export']", many: 3,
      en: ["Backup & data", "Save a backup file now and then to keep a copy of your entries. How to use is further down this page."],
      ml: ["ബാക്കപ്പും ഡാറ്റയും", "ഇടയ്ക്ക് ബാക്കപ്പ് ഫയൽ സേവ് ചെയ്ത് എൻട്രികളുടെ കോപ്പി സൂക്ഷിക്കാം. 'എങ്ങനെ ഉപയോഗിക്കാം' ഈ പേജിന്റെ താഴെയുണ്ട്."] }
  ]
};
