/* Budget Meal Planner: walkthrough steps (see pwa/walk.js).
   The app has two sets of tabs: "I cook" (This week, Recipes, Grocery, Budget, More) and "No kitchen, I buy my food"
   (This week, Places, Budget, More). `steps` picks the right list from the tab bar the buyer sees. */
window.WIZ_WALK = (function () {
  var WEEK = [
    { go: '#tabs a[href="#week"]', el: "#main .hero",
      en: ["This week's food budget", "What your planned meals cost against your weekly budget, and how much is left to spend."],
      ml: ["ഈ ആഴ്ചത്തെ ഭക്ഷണ ബജറ്റ്", "പ്ലാൻ ചെയ്ത ഭക്ഷണത്തിന് എത്ര ആകും, ആഴ്ചയിലെ ബജറ്റിൽ ഇനി എത്ര ബാക്കി എന്നിവ ഇവിടെ കാണാം."] },
    { el: "#main .day-list",
      en: ["Plan each meal", "Tap Breakfast, Lunch or Dinner to plan that meal. Change the day from the dates above."],
      ml: ["ഓരോ നേരത്തെയും ഭക്ഷണം", "ബ്രേക്ക്ഫാസ്റ്റ്, ഉച്ചയ്ക്ക്, രാത്രി എന്നിവയിൽ ടാപ്പ് ചെയ്ത് ആ നേരത്തെ ഭക്ഷണം പ്ലാൻ ചെയ്യാം. മുകളിലെ തീയതികളിൽ നിന്ന് ദിവസം മാറ്റാം."] }
  ];
  var COOK = [
    { go: '#tabs a[href="#recipes"]', el: "#main .recipe-card, #main .recipes-empty",
      en: ["Your recipes", "The dishes you cook, each with what one plate costs at your prices."],
      ml: ["നിങ്ങളുടെ റെസിപ്പികൾ", "നിങ്ങൾ ഉണ്ടാക്കുന്ന വിഭവങ്ങൾ, ഓരോ പ്ലേറ്റിനും എത്ര ചെലവാകും എന്നതോടൊപ്പം."] },
    { go: '#tabs a[href="#grocery"]', el: "#main .grocery-sum, #main .quiet-card",
      en: ["A grocery list from your plan", "It builds itself from the meals you plan. Share it on WhatsApp and tick items off in the shop."],
      ml: ["പ്ലാനിൽ നിന്ന് പലചരക്ക് ലിസ്റ്റ്", "പ്ലാൻ ചെയ്ത ഭക്ഷണത്തിൽ നിന്ന് ലിസ്റ്റ് തനിയെ ഉണ്ടാകും. WhatsApp-ൽ ഷെയർ ചെയ്യാം, കടയിൽ വെച്ച് ടിക്ക് ചെയ്യാം."] }
  ];
  var BUY = [
    { go: '#tabs a[href="#places"]', el: "#main > p.muted, #main [data-act='addPlace']", many: 2,
      en: ["Places you buy food from", "Add your canteen, mess, hotel or delivery app with what you pay there."],
      ml: ["ഭക്ഷണം വാങ്ങുന്ന സ്ഥലങ്ങൾ", "കാന്റീൻ, മെസ്, ഹോട്ടൽ, ഡെലിവറി ആപ്പ് എന്നിവ അവിടെ കൊടുക്കുന്ന വിലയോടെ ചേർക്കാം."] }
  ];
  var END = [
    { go: '#tabs a[href="#budget"]', el: "#main .budget-hero",
      en: ["What you really spent", "Add what you paid and see how much of this week's budget is left."],
      ml: ["ശരിക്കും ചെലവായത്", "കൊടുത്ത തുക ചേർത്താൽ ഈ ആഴ്ചയിലെ ബജറ്റിൽ ഇനി എത്ര ബാക്കി എന്ന് കാണാം."] },
    { go: '#tabs a[href="#more"]', el: '#main nav.menu a[href="#more/backup"], #main nav.menu a[href="#more/howto"]', many: 2,
      en: ["Backup and how to use", "Backup & restore saves a copy of your plans as a file. How to use explains every screen."],
      ml: ["ബാക്കപ്പ്, ഉപയോഗിക്കുന്ന വിധം", "ബാക്കപ്പും റീസ്റ്റോറും വഴി പ്ലാനുകളുടെ കോപ്പി ഫയലായി സൂക്ഷിക്കാം. ഓരോ സ്ക്രീനും ഉപയോഗിക്കുന്ന വിധത്തിൽ വിശദമായി ഉണ്ട്."] }
  ];
  var COOK_STEPS = WEEK.concat(COOK, END), BUY_STEPS = WEEK.concat(BUY, END);
  return {
    keys: ["wiz_mealplanner_v1_in*"],
    mark: "🍛",
    // main screen only once the app's own 4-question welcome is finished
    ready: function () {
      var s = null;
      try { s = JSON.parse(localStorage.getItem("wiz_mealplanner_v1_in") || "null"); } catch (e) {}
      return !!(s && s.onboarded) && !document.querySelector("#main .first-run") && !!document.querySelector("#tabs a");
    },
    busy: "#overlay:not([hidden]), #toast:not([hidden])",
    end: '#tabs a[href="#week"]',
    entry: "#main nav.menu",
    entryClass: "btn",
    get steps() { return document.querySelector('#tabs a[href="#places"]') ? BUY_STEPS : COOK_STEPS; }
  };
})();
