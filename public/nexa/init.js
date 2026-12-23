// NEXA wiring for topintechltd.com — connected to the live Supabase project
// (efntyxewgofsxqouusah), tenant "topintech". Knowledge, actions and
// behaviour rules are now managed through the NEXA admin dashboard
// (https://topintech-nexa-admin.vercel.app/?tenant=topintech) instead of
// being seeded here. Visitors get no token and no table access — only the
// project's publishable key and the two read-only/insert-only functions
// the widget calls (nexa_widget_bootstrap, nexa_log_message).
(function () {
  var TENANT = "topintech";

  function siteLanguage() {
    // The site's own switcher (src/components/LanguageToggle.tsx) stores
    // this key via i18next — it never touches document.documentElement.lang,
    // which stays "de" regardless of the toggle.
    var v = localStorage.getItem("language");
    return v === "de" ? "de" : "en";
  }

  function greeting(lang) {
    return lang === "de"
      ? "Hallo, ich bin Nexa. Sagen Sie mir, was in Ihrem Betrieb ausbremst \u2014 IT, Automatisierung oder Ihre Website \u2014 und ich zeige Ihnen den passenden n\u00e4chsten Schritt."
      : "Hi, I'm Nexa. Tell me what's slowing your business down \u2014 IT, automation, or your website \u2014 and I'll point you to the right next step.";
  }
  function suggested(lang) {
    return lang === "de"
      ? ["Was macht Top in Tech?", "K\u00f6nnen Sie meine Gesch\u00e4ftsprozesse automatisieren?", "Bauen Sie Websites und Apps?", "Was kostet mein Projekt?"]
      : ["What does Top in Tech do?", "Can you automate my business processes?", "Do you build websites and apps?", "How much will my project cost?"];
  }

  var lastLang = null;
  function boot() {
    if (!window.NexaWidget) return;
    var lang = siteLanguage();
    if (lang === lastLang) return; // nothing changed
    lastLang = lang;
    window.NexaWidget.init({
      tenantId: TENANT,
      character: "echo",
      assistantName: "Nexa",
      languages: ["en", "de"],
      defaultLanguage: lang,
      theme: "light",
      brandColor: "#1f6fff", // from the site's own email templates; confirm against the real brand token before launch
      position: "bottom-right",
      supabaseUrl: "https://efntyxewgofsxqouusah.supabase.co",
      supabaseAnonKey: "sb_publishable_XRFLdFoQqLNqsP0JP71Lag_knwj0UAr", // publishable key — safe in public code, not a secret
      intelligenceMode: "local",
      greeting: { en: greeting("en"), de: greeting("de") },
      suggestedQuestions: { en: suggested("en"), de: suggested("de") },
    });
  }

  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot);

  // The site's language toggle (LanguageToggle.tsx) only calls
  // i18n.changeLanguage + localStorage.setItem — no event NEXA can listen
  // for — so poll briefly instead and reboot the widget on a change. A
  // closed widget just gets fresh copy; an open conversation restarts, same
  // as it would on a real page navigation.
  setInterval(boot, 1000);
})();
