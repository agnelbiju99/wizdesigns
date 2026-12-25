/* Business Order Book: walkthrough steps (see pwa/walk.js) */
// The app's own "New here? … Show me" bubble (first 3 opens) floats over the Today cards: keep it out of sight only
// while the tour is on screen (its overlay .wzw is not hidden). Nothing is saved; the bubble shows again after.
(function () { var s = document.createElement("style"); s.textContent = "body:has(> .wzw:not([hidden])) .hintwrap .hint{visibility:hidden}"; document.head.appendChild(s); })();
window.WIZ_WALK = {
  keys: ["wiz_orderbook_v1*"],
  mark: "📒",
  // the tab bar only exists once the setup (language, business, what you sell, look, UPI, done) is finished
  ready: function () { return !!document.querySelector('#app .shell nav.tabs [data-r="today"]'); },
  busy: "#sheet-root .sheet",
  end: 'nav.tabs [data-r="today"]',
  // right after "How to use" in the About list on More
  entry: '#main .mrow[data-r="help"]',
  entryClass: "btn ghost",
  steps: [
    { go: 'nav.tabs [data-r="today"]', el: "#main .sum",
      en: ["Today at a glance", "What is due today and how much to collect. Today's orders are listed below, with tomorrow's under them."],
      ml: ["ഇന്ന് ഒറ്റനോട്ടത്തിൽ", "ഇന്ന് കൊടുക്കേണ്ടവയും കിട്ടാനുള്ള തുകയും. ഇന്നത്തെ ഓർഡറുകൾ താഴെയുണ്ട്, അതിനു താഴെ നാളത്തേതും."] },
    { el: function () { var f = document.querySelector('.fab[data-a="newOrder"]'); return f && f.getClientRects().length ? f : document.querySelector('#main [data-a="newOrder"]'); },
      en: ["Add an order", "Tap New order: pick the customer, tap items from your price list, set the due date and type any advance."],
      ml: ["ഓർഡർ ചേർക്കാം", "\"പുതിയ ഓർഡർ\" തൊട്ട് കസ്റ്റമർ, സാധനങ്ങൾ, തീയതി, അഡ്വാൻസ് എന്നിവ ചേർക്കാം. ഏകദേശം 30 സെക്കൻഡ് മതി."] },
    { go: 'nav.tabs [data-r="orders"]', el: "#main label.search, #main .chips.scroll", many: 2,
      en: ["Every order, easy to find", "Search by name, item or order number. Use the chips for Late, Ready or Balance due; Week shows the next 7 days."],
      ml: ["എല്ലാ ഓർഡറുകളും ഒരിടത്ത്", "പേര്, സാധനം, ഓർഡർ നമ്പർ കൊണ്ട് തിരയാം. വൈകിയവ, റെഡി, ബാലൻസ് ബാക്കി എന്നിങ്ങനെ തരം തിരിക്കാം."] },
    { go: 'nav.tabs [data-r="customers"]', el: "#main label.search, #clist .orow, #clist .empty", many: 2,
      en: ["Your customers", "Each customer is saved with their phone, address, orders and what they paid. Order again copies their last order."],
      ml: ["നിങ്ങളുടെ കസ്റ്റമർമാർ", "ഓരോ കസ്റ്റമറും ഫോൺ, വിലാസം, ഓർഡറുകൾ, തന്ന തുക എന്നിവയോടെ സേവ് ആകും. \"വീണ്ടും ഓർഡർ\" അവസാന ഓർഡർ പകർത്തും."] },
    { go: 'nav.tabs [data-r="revenue"]', el: "#main .segwrap",
      en: ["Money received", "See what came in today, this week, month or year, what's still pending, and what sells best."],
      ml: ["കിട്ടിയ പണം", "ഇന്ന്, ഈ ആഴ്ച, ഈ മാസം, ഈ വർഷം കിട്ടിയ പണവും കിട്ടാനുള്ളതും, ഏത് സാധനം കൂടുതൽ വിൽക്കുന്നു എന്നതും കാണാം."] },
    { go: 'nav.tabs [data-r="more"]',
      el: function () { var b = document.querySelector('#backup [data-a="backup"]'); return b ? [document.querySelector("#backup h2"), b.closest(".row") || b] : []; }, many: 2,
      en: ["Back up every week", "Tap Download backup every week and keep the file safe. Your price list, language and How to use are on More too."],
      ml: ["എല്ലാ ആഴ്ചയും ബാക്കപ്പ്", "എല്ലാ ആഴ്ചയും \"ബാക്കപ്പ് ഡൗൺലോഡ്\" തൊട്ട് ഫയൽ സൂക്ഷിക്കൂ. വില ലിസ്റ്റ്, ഭാഷ, ഉപയോഗിക്കുന്ന വിധം എന്നിവയും ഇവിടെയുണ്ട്."] }
  ]
};
