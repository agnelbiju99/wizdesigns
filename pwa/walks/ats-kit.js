/* ATS Resume Kit: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["wizAtsResumeKit_IN_v1", "ats_theme"],
  mark: "📄",
  // the app's own welcome (pick an example or start blank) must be finished first
  ready: function () {
    if (!document.querySelector("#nav button[data-tab]") || document.querySelector("#welcome.on")) return false;
    try { var s = JSON.parse(localStorage.getItem("wizAtsResumeKit_IN_v1") || "null"); return !!(s && s.welcomed); } catch (e) { return false; }
  },
  busy: ".wz-modal.on",
  end: '#nav button[data-tab="edit"]',
  // at the end of My Resumes, under Backup & restore
  entry: "#mine",
  entryInside: true,
  entryClass: "wz-btn ghost",
  steps: [
    { go: '#nav button[data-tab="edit"]', el: "#nextUp",
      en: ["Write your resume here", "Fill in each section below. The Next step card shows the most useful thing to fix, out of 20 checks."],
      ml: ["ഇവിടെ resume എഴുതാം", "താഴെ ഓരോ section-ഉം പൂരിപ്പിക്കൂ. 20 checks-ൽ അടുത്തതായി ശരിയാക്കേണ്ടത് 'അടുത്ത പടി' card കാണിക്കും."] },
    { go: '#nav button[data-tab="preview"]', el: "#preview .wz-card",
      en: ["Preview & PDF", "This is exactly what prints. Tap Print / Save as PDF and attach that file when you apply."],
      ml: ["Preview & PDF", "Print ചെയ്യുന്നത് ഇതേപോലെ ആയിരിക്കും. 'Print / PDF ആയി സേവ്' അമർത്തി, apply ചെയ്യുമ്പോൾ ആ file attach ചെയ്യൂ."] },
    { go: '#nav button[data-tab="match"]', el: "#match .wz-card",
      en: ["Job Match", "Paste a job post here. See which of its words your resume already uses, and which are missing."],
      ml: ["Job Match", "ഒരു job post ഇവിടെ paste ചെയ്യൂ. അതിലെ ഏതൊക്കെ വാക്കുകൾ നിങ്ങളുടെ resume-ൽ ഉണ്ട്, ഏതൊക്കെ ഇല്ല എന്ന് കാണാം."] },
    { go: '#nav button[data-tab="check"]', el: "#check .wz-card > .row",
      en: ["20-point checklist", "Green items are checked for you as you write. Tick the rest yourself before you send your resume."],
      ml: ["20-point checklist", "പച്ച items എഴുതുമ്പോൾ തനിയെ check ആകും. Resume അയയ്ക്കുന്നതിനു മുമ്പ് ബാക്കി നിങ്ങൾ tick ചെയ്യൂ."] },
    { el: '#nav button[data-tab="design"], #nav button[data-tab="help"], #nav button[data-tab="ai"]', many: 3,
      en: ["Template, Writing Help, AI Prompts", "Change the template and style, get bullet formulas and action verbs, and copy AI prompts with your resume filled in."],
      ml: ["Template, എഴുതാൻ സഹായം, AI Prompts", "Template-ഉം style-ഉം മാറ്റാം, bullet formula-യും action verbs-ഉം കാണാം, നിങ്ങളുടെ resume ചേർത്ത AI prompts copy ചെയ്യാം."] },
    { go: '#nav button[data-tab="mine"]', el: function () { var b = document.getElementById("bExp"); return b && b.closest(".wz-card"); },
      en: ["My Resumes and backup", "Make a tailored copy of your resume for each job, and download a backup now and then to keep them safe."],
      ml: ["എന്റെ Resumes, backup", "ഓരോ ജോലിക്കും resume-ന്റെ ഒരുക്കിയ copy ഉണ്ടാക്കാം. Resumes സുരക്ഷിതമാക്കാൻ ഇടയ്ക്ക് backup download ചെയ്യൂ."] }
  ]
};
