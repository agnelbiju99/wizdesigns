/* Interview Guide: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  // ig_state_v1 is the app's data (and "ig_state_v1_damaged_…" copies); the wiz_/mr_ names are the ones older
  // versions used, which the app moves to the ig_ names when it starts (this check runs before that move)
  keys: ["ig_state_v1*", "ig_ai_licence", "ig_ai_device", "wiz_interview_v1", "mr_ai_licence", "mr_ai_device"],
  mark: "🎤",
  // only on Home, once the app's own 4-step setup is finished (Malayalam comes from the app's html lang; Hindi
  // is only an explanation language there, so the app and this tour stay in English)
  ready: function () {
    if (document.body.classList.contains("notabs") || !document.querySelector('#tabs [data-act="tab"][data-to="home"]')) return false;
    if (!/^(#\/home)?$/.test(location.hash || "") || !document.querySelector('#app [data-act="quickMock"]')) return false;
    try { var s = JSON.parse(localStorage.getItem("ig_state_v1") || "null"); return !!(s && s.profile && s.profile.setupDone); } catch (e) { return false; }
  },
  busy: "#sheet",
  end: '#tabs [data-act="tab"][data-to="home"]',
  // on More, after the help card (How to open this app, About)
  entry: function () { var b = document.querySelector('#app [data-act="go"][data-to="about"]'); return b && b.closest(".card"); },
  entryClass: "btn block",
  steps: [
    { go: '#tabs [data-act="tab"][data-to="home"]', el: '#app [data-act="quickMock"], #app [data-act="fiveMin"]', many: 2,
      en: ["Practise out loud from Home", "Start a mock interview or a 5-minute practice. The interviewer asks, you answer out loud, and your answer is recorded."],
      ml: ["ഹോമിൽ നിന്ന് ഉറക്കെ പ്രാക്ടീസ്", "മോക്ക് ഇന്റർവ്യൂ, അല്ലെങ്കിൽ 5 മിനിറ്റ് പരിശീലനം തുടങ്ങാം. ഇന്റർവ്യൂവർ ചോദിക്കും, നിങ്ങൾ ഉറക്കെ ഉത്തരം പറയൂ, അത് റെക്കോർഡ് ആകും."] },
    { go: '#tabs [data-act="tab"][data-to="practise"]', el: "#app button.tile", many: 4,
      en: ["More ways in Practise", "Question bank with tips and sample answers, role skills drill, mirror and group discussion. Review your recordings further down."],
      ml: ["പ്രാക്ടീസിൽ കൂടുതൽ വഴികൾ", "ടിപ്പുകളും സാമ്പിളുകളും ഉള്ള ചോദ്യ ബാങ്ക്, റോൾ സ്കിൽ ഡ്രിൽ, കണ്ണാടി, ഗ്രൂപ്പ് ഡിസ്കഷൻ. റെക്കോർഡിങ്ങുകൾ താഴെ റിവ്യൂവിൽ കാണാം."] },
    { go: '#tabs [data-act="tab"][data-to="build"]', el: "#app button.tile", many: 4,
      en: ["Build your answers", "Write your self-introduction, true stories, tough-question answers and project explainer once, then practise them."],
      ml: ["ഉത്തരങ്ങൾ ഒരുക്കാം", "സെൽഫ് ഇൻട്രൊഡക്ഷൻ, സ്റ്റോറികൾ, ടഫ് ചോദ്യങ്ങൾക്കുള്ള ഉത്തരം, പ്രോജക്ട് വിശദീകരണം എന്നിവ ഒരിക്കൽ എഴുതൂ, പിന്നെ പ്രാക്ടീസ് ചെയ്യൂ."] },
    { go: '#tabs [data-act="tab"][data-to="resume"]', el: "#app .card.hero",
      en: ["Defend your own resume", "Add your resume and the app makes questions from your own skills, projects and internships. It is read on this phone."],
      ml: ["റെസ്യൂമെ ഡിഫൻഡ് ചെയ്യാം", "റെസ്യൂമെ ചേർത്താൽ നിങ്ങളുടെ സ്കില്ലുകൾ, പ്രോജക്ടുകൾ, ഇന്റേൺഷിപ്പുകൾ എന്നിവയിൽ നിന്ന് ആപ്പ് ചോദ്യങ്ങൾ ഉണ്ടാക്കും."] },
    { go: '#tabs [data-act="tab"][data-to="coach"]', el: '#app .coach-intro, #app [data-act="ccChip"]', many: 3,
      en: ["Ask the Coach", "Tap a topic, like explaining a backlog or making your intro shorter, and the coach helps you with it."],
      ml: ["കോച്ചിനോട് ചോദിക്കാം", "ബാക്ക്‌ലോഗ് എങ്ങനെ വിശദീകരിക്കാം, ഇൻട്രോ എങ്ങനെ ചുരുക്കാം എന്നിങ്ങനെ ഒരു വിഷയം തൊട്ടാൽ കോച്ച് സഹായിക്കും."] },
    { go: '#tabs [data-act="tab"][data-to="more"]', el: '#app button.row[data-to="backup"]',
      en: ["Backup and settings in More", "Backup saves or moves your data. Settings, interviewer voice and mic test are just above. Tap ? on any screen for How to use."],
      ml: ["ബാക്കപ്പും സെറ്റിംഗ്സും ഇവിടെ", "ബാക്കപ്പിൽ ഡാറ്റ സേവ് ചെയ്യാം, മാറ്റാം. സെറ്റിംഗ്സ്, ശബ്ദം, മൈക്ക് ടെസ്റ്റ് തൊട്ടുമുകളിൽ. എങ്ങനെ ഉപയോഗിക്കാം എന്നറിയാൻ ? തൊടൂ."] }
  ]
};
