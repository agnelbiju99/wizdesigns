/* 2027 Year Reset: walkthrough steps (see pwa/walk.js). No setup screen: the app opens on its Dashboard. */
window.WIZ_WALK = {
  // one key for everything (answers, goals, habits, check-ins, language); written on the first change or language tap
  keys: ["yearReset2027"],
  mark: "🎯",
  ready: function () { return !!document.querySelector('#nav button[data-t="dash"]') && !!document.querySelector("#dash .stats"); },
  end: '#nav button[data-t="dash"]',
  // right under the "Your reset, step by step" how-to card on the Dashboard
  entry: function () { var s = document.getElementById("steps"); return s ? s.closest(".card") : null; },
  entryClass: "btn ghost",
  steps: [
    { go: '#nav button[data-t="dash"]', el: "#dash .stats",
      en: ["Your reset at a glance", "Prompts answered, goals set, average goal progress and your best habit streak. The step-by-step plan is just below."],
      ml: ["നിങ്ങളുടെ reset ഒറ്റനോട്ടത്തിൽ", "ഉത്തരം എഴുതിയ ചോദ്യങ്ങൾ, goals, ശരാശരി പുരോഗതി, മികച്ച streak എന്നിവ. പടിപടിയായുള്ള പ്ലാൻ തൊട്ടുതാഴെയുണ്ട്."] },
    { el: "#nav",
      en: ["One tab for each step", "Reflect 2026, 2027 Goals, Vision Board, Habits and Monthly Check-in. Swipe the row to see them all."],
      ml: ["ഓരോ step-നും ഓരോ ടാബ്", "2026 തിരിഞ്ഞുനോട്ടം, 2027 Goals, Vision Board, Habits, മാസ check-in. എല്ലാം കാണാൻ ഈ നിര നീക്കൂ."] },
    { go: '#nav button[data-t="goals"]', el: "#goals .card > .row", many: 2,
      en: ["Set your 2027 goals", "Write a goal, pick its life area and add the very first small step, then tap Add goal."],
      ml: ["2027 Goals സെറ്റ് ചെയ്യൂ", "ഒരു goal എഴുതി, മേഖല തിരഞ്ഞെടുത്ത്, ആദ്യത്തെ ചെറിയ step-ഉം എഴുതൂ. എന്നിട്ട് \"Goal ചേർക്കൂ\" തൊടൂ."] },
    { go: '#nav button[data-t="habits"]', el: "#habits .card > h2, #habits .card > p.hint", many: 2,
      en: ["Tick your habits each day", "Add 3–5 small habits and tap a square on each day you do them. Your streak counts the days in a row."],
      ml: ["ദിവസവും habits tick ചെയ്യൂ", "3–5 ചെറിയ habits ചേർത്ത്, ചെയ്യുന്ന ഓരോ ദിവസവും കള്ളിയിൽ തൊടൂ. തുടർച്ചയായ ദിവസങ്ങളാണ് streak."] },
    { go: '#nav button[data-t="checkin"]', el: "#mb",
      en: ["Monthly Check-in", "At the end of each month, pick it here and answer three short questions. About five minutes."],
      ml: ["മാസ check-in", "ഓരോ മാസത്തിന്റെയും അവസാനം ആ മാസം ഇവിടെ തിരഞ്ഞെടുത്ത് മൂന്ന് ചോദ്യങ്ങൾക്ക് ഉത്തരം എഴുതൂ. 5 മിനിറ്റ് മതി."] },
    { go: '#nav button[data-t="data"]', el: "#data .card",
      en: ["Back up your reset", "Everything stays in this browser only. Tap Download backup now and then to keep a copy or move to a new phone."],
      ml: ["Backup എടുക്കൂ", "എല്ലാം ഈ browser-ൽ മാത്രമാണ്. ഇടയ്ക്കിടെ Backup ഡൗൺലോഡ് ചെയ്ത് കോപ്പി സൂക്ഷിക്കൂ, ഫോൺ മാറുമ്പോഴും ഇത് വേണം."] }
  ]
};
