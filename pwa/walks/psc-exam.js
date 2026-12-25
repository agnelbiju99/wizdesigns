/* PSC Exam Prep Tracker: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wiz_exam_prep_tracker_v1"],
  mark: "📚",
  nameMl: "പരീക്ഷാ തയ്യാറെടുപ്പ് ട്രാക്കർ",
  // the main screen shows only after the buyer has picked an exam (the first screen is the exam picker)
  ready: function () {
    if (!document.querySelector("#nav button[data-tab]") || document.querySelector("#view .tplpick")) return false;
    try { var s = JSON.parse(localStorage.getItem("wiz_exam_prep_tracker_v1") || "null"); return !!(s && s.exams && s.exams.length); } catch (e) { return false; }
  },
  busy: ".wz-modal.on",
  end: '#nav button[data-tab="today"]',
  // after the last block (sample exam, erase) of the Exam & data screen
  entry: function () { var w = document.querySelector('#view [data-a="wipe"]'); return w && w.closest(".g2"); },
  entryClass: "wz-btn ghost",
  steps: [
    { go: '#nav button[data-tab="today"]', el: "#view .nextup",
      en: ["Your plan for today", "What to learn, what to revise and how long to study today. Set your exam date to get a daily plan."],
      ml: ["ഇന്നത്തെ പ്ലാൻ", "ഇന്ന് എന്ത് പഠിക്കണം, എന്ത് റിവിഷൻ ചെയ്യണം, എത്ര സമയം പഠിക്കണം എന്നിവ ഇവിടെ. ദിവസേനയുള്ള പ്ലാനിന് പരീക്ഷാ തീയതി നൽകുക."] },
    { go: '#nav button[data-tab="syl"]', el: "#view .leg, #view .sec-h", many: 2,
      en: ["Mark your topics in Syllabus", "Open a subject and tap 1, 2 or 3 on each topic: Learning, Revised or Mastered. Revision reminders follow from it."],
      ml: ["സിലബസിൽ ടോപ്പിക്കുകൾ മാർക്ക് ചെയ്യാം", "ഒരു വിഷയം തുറന്ന് ഓരോ ടോപ്പിക്കിലും 1, 2, 3 തൊടുക: പഠിക്കുന്നു, റിവിഷൻ കഴിഞ്ഞു, പൂർണ്ണമായി പഠിച്ചു. റിവിഷൻ ഓർമ്മപ്പെടുത്തൽ അതനുസരിച്ച് വരും."] },
    { go: '#nav button[data-tab="mock"]', el: "#view .pagehead",
      en: ["Log every mock test", "Add each mock's marks to see your score trend, your weakest section and the marks lost to wrong answers."],
      ml: ["ഓരോ മോക്ക് ടെസ്റ്റും ചേർക്കുക", "ഓരോ മോക്കിന്റെയും മാർക്ക് ചേർത്താൽ സ്കോർ ട്രെൻഡ്, ദുർബലമായ ഭാഗം, തെറ്റുത്തരം കൊണ്ട് പോയ മാർക്ക് എന്നിവ കാണാം."] },
    { go: '#nav button[data-tab="prog"]', el: "#view section.wz-card",
      en: ["See your Progress", "How much of the syllabus you've covered and the pace you need. Study charts and a weekly report are further down."],
      ml: ["പുരോഗതി കാണാം", "സിലബസ് എത്ര പൂർത്തിയായി, പരീക്ഷയ്ക്കു മുമ്പ് വേണ്ട വേഗം എന്നിവ. താഴെ പഠന ചാർട്ടുകളും ആഴ്ചയിലെ റിപ്പോർട്ടും ഉണ്ട്."] },
    { el: '#nav button[data-tab="study"], #nav button[data-tab="mist"], #nav button[data-tab="rank"]', many: 3,
      en: ["Study timer, Mistakes, Rank lists", "Time your study, note the mistakes from each mock, and keep past rank lists. They're in the bar at the bottom."],
      ml: ["പഠന ടൈമർ, തെറ്റുകൾ, റാങ്ക് ലിസ്റ്റ്", "പഠനസമയം അളക്കാം, ഓരോ മോക്കിലെയും തെറ്റുകൾ എഴുതാം, മുൻ റാങ്ക് ലിസ്റ്റുകൾ സൂക്ഷിക്കാം. എല്ലാം താഴെയുള്ള ബാറിൽ."] },
    { go: '#nav button[data-tab="exam"]', el: function () { var b = document.querySelector('#view [data-a="backup"]'); return b && b.closest("section"); },
      en: ["Exam & data: keep a backup", "Download a backup now and then so your exams stay safe. Your exam date and settings are on this screen too."],
      ml: ["പരീക്ഷ & ഡാറ്റ: ബാക്കപ്പ്", "ഡാറ്റ സുരക്ഷിതമാക്കാൻ ഇടയ്ക്കിടെ ബാക്കപ്പ് ഡൗൺലോഡ് ചെയ്യുക. പരീക്ഷാ തീയതിയും ക്രമീകരണവും ഇതേ സ്ക്രീനിലുണ്ട്."] }
  ]
};
