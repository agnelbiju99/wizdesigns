/* Small Stay Book: walkthrough steps (see pwa/walk.js). The app is English only, so no Malayalam text. */
window.WIZ_WALK = {
  keys: ["wiz_smallstay_v1", "wiz_smallstay_v1-broken"],
  mark: "🔑",
  // the tab bar only shows once the 3-step setup (place name and currency, rooms, ready) is finished
  ready: function () { return !!document.querySelector("nav.tabs") && !document.querySelector(".qs"); },
  busy: ".scrim",
  end: '.tabs [data-act="go"][data-to="today"]',
  entry: function () { var b = document.querySelector('.main .card.list [data-act="go"][data-to="howto"]'); return b && b.closest(".card"); },
  entryClass: "btn",
  steps: [
    { go: '.tabs [data-act="go"][data-to="today"]', el: ".main .hero",
      en: ["Today at a glance", "Who arrives and who leaves today, how many rooms are taken tonight, and dates you still need to block on other sites."] },
    { el: ".tabs .tab.add",
      en: ["Add a booking", "Tap here when a booking comes in: from Airbnb, Booking.com, Vrbo, an agent or direct."] },
    { go: '.tabs [data-act="go"][data-to="calendar"]', el: ".main .grid-card, .main section.card.empty",
      en: ["Calendar: every room, every night", "See which rooms are taken or free each night and where each booking came from. Tap a day to see who is in."] },
    { go: '.tabs [data-act="go"][data-to="money"]', el: ".main .hero, .main section.card.empty",
      en: ["Money: what you keep", "Income, site fees and occupancy for the month, plus what guests still owe and the payouts you expect."] },
    { go: '.tabs [data-act="go"][data-to="more"]', el: '.main .card.list > [data-act="backup"], .main .card.list > [data-act="restore-pick"]', many: 2,
      en: ["Backup and more", "Download a backup or restore one. Rooms, Guest register, Cleaning, Messages and Settings are here too."] }
  ]
};
