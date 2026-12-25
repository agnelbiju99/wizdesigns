/* Gym Progress Tracker: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wiz-gym-progress-v1*"],
  mark: "🏋️",
  // main tabs only, once the app's own 3-step setup (.onb) is finished or skipped; not on the live workout screen
  ready: function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem("wiz-gym-progress-v1") || "null"); } catch (e) {}
    return !!(s && s.settings && s.settings.onboarded) && !document.querySelector(".onb") &&
      /^(#?$|#(today|workout|progress|body|more)$)/.test(location.hash) && !!document.querySelector("nav.tabs a");
  },
  busy: "#dlg:not([hidden]), #toast:not([hidden]), .onb",
  end: 'nav.tabs a[href="#today"]',
  entry: '#main a.big-tool[href="#help"]',
  entryClass: "btn wide",
  steps: [
    { go: 'nav.tabs a[href="#today"]', el: "#main .plan-card .card-head, #main .plan-card .plan-row, #main .rest-card, #main .done-sum, #main .empty", many: 3,
      en: ["Today's plan", "What to train today, with what you lifted last time and today's target for each exercise."],
      ml: ["ഇന്നത്തെ പ്ലാൻ", "ഇന്ന് എന്ത് ചെയ്യണം, ഓരോ എക്സർസൈസിനും കഴിഞ്ഞ തവണ എടുത്ത ഭാരം, ഇന്നത്തെ ലക്ഷ്യം എന്നിവ ഇവിടെ കാണാം."] },
    { go: 'nav.tabs a[href="#workout"]', el: "#main .live-cta, #main .day-grid, #main .tool-list",
      en: ["Workouts and routines", "Start a workout here and log each set as you go. Your schedule, ready routines and exercises are here too."],
      ml: ["വർക്കൗട്ടും റൂട്ടീനുകളും", "ഇവിടെ നിന്ന് വർക്കൗട്ട് തുടങ്ങി ഓരോ സെറ്റും രേഖപ്പെടുത്താം. ഷെഡ്യൂൾ, തയ്യാറായ റൂട്ടീനുകൾ, എക്സർസൈസുകൾ എന്നിവയും ഇവിടെയുണ്ട്."] },
    { go: 'nav.tabs a[href="#progress"]', el: "#main .segtabs",
      en: ["See your progress", "Charts for each exercise, your PRs (best lifts), past workouts and which muscles you trained."],
      ml: ["നിങ്ങളുടെ പുരോഗതി", "ഓരോ എക്സർസൈസിന്റെയും ചാർട്ട്, പിആർ (ഏറ്റവും മികച്ച ലിഫ്റ്റ്), പഴയ വർക്കൗട്ടുകൾ, ഏത് മസിലുകൾ ചെയ്തു എന്നിവ."] },
    { go: 'nav.tabs a[href="#body"]', el: '#main a.btn[href="#checkin"], #main .segtabs', many: 2,
      en: ["Weekly check-in", "Once a week: weight, measurements and photos, all optional. See them change over time."],
      ml: ["ആഴ്ചതോറും ചെക്ക്-ഇൻ", "ആഴ്ചയിൽ ഒരിക്കൽ ഭാരം, അളവുകൾ, ഫോട്ടോ. ഒന്നും നിർബന്ധമില്ല. കാലക്രമേണ മാറ്റം കാണാം."] },
    { go: 'nav.tabs a[href="#more"]', el: '#main a.big-tool[href="#help"]',
      en: ["How to use", "Short guides for every screen, if you get stuck. The help button at the top opens them too."],
      ml: ["എങ്ങനെ ഉപയോഗിക്കാം", "ഓരോ സ്ക്രീനിനും ചെറിയ ഗൈഡുകൾ. മുകളിലെ ? ബട്ടൺ തൊട്ടാലും ഇവ തുറക്കാം."] },
    { el: function () { var b = document.querySelector('#main [data-act="backup"]'), row = b && b.closest(".row-actions"); return row ? [row.previousElementSibling, row] : []; }, many: 2,
      en: ["Back up your data", "Your data lives only in this browser. Save a backup file now and then, with or without photos."],
      ml: ["ഡാറ്റ ബാക്കപ്പ് ചെയ്യൂ", "നിങ്ങളുടെ ഡാറ്റ ഈ ബ്രൗസറിൽ മാത്രം. ഇടയ്ക്ക് ഒരു ബാക്കപ്പ് ഫയൽ സേവ് ചെയ്യൂ, ഫോട്ടോ സഹിതമോ ഇല്ലാതെയോ."] }
  ]
};
