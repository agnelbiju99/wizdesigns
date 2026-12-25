/* Attendance & CGPA Tracker (v2): walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  accent: "#2F55D4",   // the app's own blue (build.py has an older green for its install button)
  keys: ["wiz_college_survival_v1*"],
  mark: "🎓",
  // main screen only once the app's own 4-step semester setup is finished (or the example is loaded)
  ready: function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem("wiz_college_survival_v1") || "null"); } catch (e) {}
    return !!(s && s.onboarded) && !document.querySelector("#main .setup") && !!document.querySelector("#tabs a") && !!document.querySelector("#main .top");
  },
  busy: "#overlay:not([hidden]), #toast:not([hidden])",
  end: '#tabs a[href="#today"]',
  entry: "#main nav.menu",
  entryClass: "btn",
  steps: [
    { go: '#tabs a[href="#today"]', el: "#main .urgent",
      en: ["Today: what needs attention", "This card tells you which subject is closest to falling below your attendance rule."],
      ml: ["ഇന്ന്: ശ്രദ്ധിക്കേണ്ടത്", "ഏത് വിഷയമാണ് ഹാജർ നിയമത്തിന് താഴെ പോകാൻ അടുത്തത് എന്ന് ഈ കാർഡ് പറയും."] },
    { el: "#main .date-strip",
      en: ["Mark each day's classes", "Pick a day here, then tap each class below to mark it Present or Absent."],
      ml: ["ഓരോ ദിവസത്തെയും ക്ലാസുകൾ", "ഇവിടെ ഒരു ദിവസം തിരഞ്ഞെടുക്കൂ, എന്നിട്ട് താഴെ ഓരോ ക്ലാസും ടാപ്പ് ചെയ്ത് ഹാജർ അല്ലെങ്കിൽ ആബ്സന്റ് ആക്കാം."] },
    { go: '#tabs a[href="#subjects"]', el: "#main .sub-card .sc-top, #main .sub-card .say, #main .empty", many: 2,
      en: ["Every subject's attendance", "Your % in each subject, and how many more classes you can miss and still meet the rule."],
      ml: ["ഓരോ വിഷയത്തിന്റെയും ഹാജർ", "ഓരോ വിഷയത്തിലും നിങ്ങളുടെ %, നിയമം തെറ്റാതെ ഇനി എത്ര ക്ലാസ് മിസ്സ് ചെയ്യാം എന്നിവ ഇവിടെ കാണാം."] },
    { go: '#tabs a[href="#leave"]', el: "#main section.card",
      en: ["Plan leave before you take it", "Pick the days you might miss and see what happens to each subject's %."],
      ml: ["ലീവ് എടുക്കും മുമ്പ് പ്ലാൻ ചെയ്യാം", "മിസ്സ് ആകാൻ പോകുന്ന ദിവസങ്ങൾ തിരഞ്ഞെടുത്താൽ ഓരോ വിഷയത്തിന്റെയും % എത്രയാകും എന്ന് കാണാം."] },
    { go: '#tabs a[href="#marks"]', el: "#main .notebook",
      en: ["Your SGPA and CGPA", "Pick your university, add each semester's courses and grades, and your CGPA is worked out here."],
      ml: ["നിങ്ങളുടെ SGPA, CGPA", "സർവകലാശാല തിരഞ്ഞെടുത്ത് ഓരോ സെമസ്റ്ററിലെയും കോഴ്സുകളും ഗ്രേഡുകളും ചേർത്താൽ CGPA ഇവിടെ കണക്കാക്കി കാണിക്കും."] },
    { go: '#tabs a[href="#more"]', el: '#main nav.menu a[href="#more/backup"], #main nav.menu a[href="#more/settings"]', many: 2,
      en: ["Backup, settings and help", "Backup & restore saves a copy of your data as a file. Settings is here too, and Help is just below."],
      ml: ["ബാക്കപ്പ്, Settings, സഹായം", "ബാക്കപ്പും റീസ്റ്റോറും വഴി നിങ്ങളുടെ ഡാറ്റയുടെ ഒരു കോപ്പി ഫയലായി സൂക്ഷിക്കാം. Settings-ഉം ഇവിടെയുണ്ട്, സഹായം തൊട്ടു താഴെ."] }
  ]
};
