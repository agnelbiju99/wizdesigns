/* Wedding Planning Dashboard: walkthrough steps (see pwa/walk.js). English only: the app has no Malayalam mode. */
window.WIZ_WALK = {
  // saved only after the couple changes something (until then the app shows its sample layout)
  keys: ["weddingDashboardData_v2"],
  mark: "💍",
  welcome: {
    en: ["Welcome to your wedding planner", "A one-minute look at the main tabs. The names and figures already filled in are a sample for you to change."]
  },
  // no setup screen: ready once the dashboard cards are drawn
  ready: function () { return !!document.querySelector('nav.tabs button[data-tab="dashboard"]') && !!document.querySelector("#dashStats .card"); },
  busy: "#modalOverlay.open",
  end: 'nav.tabs button[data-tab="dashboard"]',
  // under the Backup / Restore / Clear card on the Data tab
  entry: "#tab-data > .card",
  entryClass: "btn secondary",
  steps: [
    { go: 'nav.tabs button[data-tab="dashboard"]', el: "#dashStats",
      en: ["Your wedding at a glance", "Budget left, guests confirmed, checklist progress and vendors booked. Tap Edit details at the top for your names and date."] },
    { el: "nav.tabs",
      en: ["Every part has its own tab", "Swipe this row for Budget, Vendors, Guest List, Seating, Kerala Wedding, Checklist and more."] },
    { go: 'nav.tabs button[data-tab="budget"]', el: "#budgetSummary",
      en: ["Budget: planned and spent", "See your total, what's spent and what's left. Add categories below and fill in planned and actual amounts."] },
    { go: 'nav.tabs button[data-tab="guests"]', el: "#guestStats",
      en: ["Guest List and RSVPs", "Who's invited, who confirmed and who's pending, plus the expected headcount. Search and filter the list below."] },
    { go: 'nav.tabs button[data-tab="checklist"]', el: "#tab-checklist .section-head + .card",
      en: ["Checklist, month by month", "Tasks are grouped by how long before the wedding they're due. Tick them off and watch the progress bar fill."] },
    { go: 'nav.tabs button[data-tab="data"]',
      el: function () { var b = document.getElementById("exportJsonBtn"); return b ? b.closest(".card") : null; },
      en: ["Keep a backup", "Every change saves by itself on this phone. Tap Download Backup now and then to keep a copy safe or move it to another phone."] }
  ]
};
