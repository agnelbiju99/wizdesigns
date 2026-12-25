/* Job Hunt Tracker: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wiz_jobtracker_v1_in"],
  mark: "💼",
  ready: function () { return !!document.querySelector("#tabs a") && !!document.querySelector("#main .top"); },
  busy: "#overlay:not([hidden])",
  end: '#tabs a[href="#today"]',
  entry: "#main nav.menu",
  steps: [
    { go: '#tabs a[href="#today"]', el: "#main section.hero",
      en: ["Your week at a glance", "How many jobs you applied to this week against your goal, and how many replied."],
      ml: ["ഈ ആഴ്ച ഒറ്റനോട്ടത്തിൽ", "ഈ ആഴ്ച എത്ര ജോലികൾക്ക് അപേക്ഷിച്ചു, ലക്ഷ്യം എത്ര, എത്ര പേർ മറുപടി തന്നു എന്നിവ ഇവിടെ കാണാം."] },
    { el: "#main .welcome .actions, #fab",
      en: ["Add a job in seconds", "Tap here to add a job in about 15 seconds. Want to look first? Try it with sample data."],
      ml: ["നിമിഷങ്ങൾക്കുള്ളിൽ ഒരു ജോലി ചേർക്കാം", "ഇവിടെ തൊട്ട് 15 സെക്കൻഡിൽ ഒരു ജോലി ചേർക്കാം. ആദ്യം ഒന്നു നോക്കണോ? സാമ്പിൾ ഡാറ്റ വെച്ച് പരീക്ഷിക്കാം."] },
    { go: '#tabs a[href="#jobs"]', el: "#main .search, #main .toolbar", many: 2,
      en: ["Every job in one list", "Search by company or role and sort the list. Tap a job to change its stage when something happens."],
      ml: ["എല്ലാ ജോലികളും ഒരു പട്ടികയിൽ", "കമ്പനിയോ ജോലിയോ തിരയാം, ക്രമം മാറ്റാം. എന്തെങ്കിലും നടന്നാൽ ജോലിയിൽ തൊട്ട് അതിന്റെ ഘട്ടം മാറ്റാം."] },
    { go: '#tabs a[href="#stats"]', el: "#main .stats-grid",
      en: ["See what's working", "Reply rate, interviews and offers, and which job sites reply the most."],
      ml: ["എന്താണ് ഫലം തരുന്നത്", "മറുപടി നിരക്ക്, ഇന്റർവ്യൂകൾ, ഓഫറുകൾ, ഏത് സൈറ്റിൽ നിന്നാണ് കൂടുതൽ മറുപടി എന്നിവ."] },
    { go: '#tabs a[href="#more"]', el: "#main nav.menu",
      en: ["Messages, backup and settings", "Ready-to-send follow-up messages, referrals, your weekly goal, and Backup & restore to keep a copy of your jobs."],
      ml: ["മെസേജുകൾ, ബാക്കപ്പ്, സെറ്റിങ്സ്", "അയയ്ക്കാൻ തയ്യാറായ ഫോളോ-അപ്പ് മെസേജുകൾ, റെഫറലുകൾ, ആഴ്ചയിലെ ലക്ഷ്യം, ജോലികളുടെ കോപ്പി സൂക്ഷിക്കാൻ ബാക്കപ്പ്."] }
  ]
};
