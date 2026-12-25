/* Offer Check: walkthrough steps (see pwa/walk.js) */
window.WIZ_WALK = {
  keys: ["offercheck.v1", "offercheck.theme"],
  mark: "💰",
  nameMl: "ഓഫർ ചെക്ക്",
  // no setup screen: the app opens straight on Your Offer
  ready: function () { return !!document.querySelector('#nav button[data-tab="offer"]') && !!document.querySelector("section.scr.on"); },
  busy: ".wz-modal.on",
  end: '#nav button[data-tab="offer"]',
  // no Help or Settings screen: under the footer note, on every tab (hidden when printing, like the app's buttons)
  entry: "footer.gf",
  entryClass: "wz-btn ghost",
  steps: [
    { go: '#nav button[data-tab="offer"]', el: "#fld_ctc, #fld_city, #fld_rent", many: 3,
      en: ["Type your offer here", "Enter the yearly CTC from your offer letter, your city and monthly rent. That's enough to start."],
      ml: ["ഇവിടെ ഓഫർ ടൈപ്പ് ചെയ്യൂ", "ഓഫർ ലെറ്ററിലെ വർഷത്തെ CTC, നഗരം, മാസവാടക എന്നിവ നൽകൂ. തുടങ്ങാൻ ഇത്ര മതി."] },
    { go: '#nav button[data-tab="offer"]', el: "#offer > .row, #sampleBox", many: 2,
      en: ["Up to 3 offers", "Got more than one offer? Tap + Add offer to add up to 3. To look around first, try the sample offers."],
      ml: ["3 ഓഫറുകൾ വരെ", "ഒന്നിൽ കൂടുതൽ ഓഫർ ഉണ്ടോ? '+ ഓഫർ ചേർക്കൂ' തൊട്ട് 3 എണ്ണം വരെ ചേർക്കാം. ആദ്യം ഒന്നു നോക്കാൻ സാമ്പിൾ ഓഫറുകൾ ഉണ്ട്."] },
    { go: '#nav button[data-tab="salary"]', el: "#salBody .wz-card",
      en: ["Your Real Salary", "What reaches your bank each month after tax, PF and professional tax, with the old and new regime side by side."],
      ml: ["ശരിക്കുള്ള സാലറി", "tax, PF, പ്രൊഫഷണൽ tax എല്ലാം കഴിഞ്ഞ് ഓരോ മാസവും ബാങ്കിൽ എത്തുന്നത്. പഴയതും പുതിയതുമായ റെജീം ഒന്നിച്ച് കാണാം."] },
    { go: '#nav button[data-tab="compare"]', el: "#cmpBody .wz-card",
      en: ["Compare offers", "Your offers side by side. The money left after rent and travel is what really counts."],
      ml: ["ഓഫറുകൾ താരതമ്യം ചെയ്യൂ", "നിങ്ങളുടെ ഓഫറുകൾ അടുത്തടുത്ത്. വാടകയും യാത്രയും കഴിഞ്ഞ് ബാക്കിയാകുന്ന തുകയാണ് ശരിക്കും പ്രധാനം."] },
    { go: '#nav button[data-tab="sheet"]', el: "#bPrint, #bShare", many: 2,
      en: ["Decision Sheet", "A one-page summary of your offers to print, save as PDF or share with family."],
      ml: ["തീരുമാന ഷീറ്റ്", "നിങ്ങളുടെ ഓഫറുകളുടെ ഒരു പേജ് സംഗ്രഹം: പ്രിന്റ് ചെയ്യാം, PDF ആക്കാം, വീട്ടുകാരുമായി ഷെയർ ചെയ്യാം."] }
  ]
};
