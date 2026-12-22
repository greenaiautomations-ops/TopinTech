// NEXA preview wiring for topintechltd.com — PREVIEW ONLY, not yet reviewed
// or approved for production. Seeds the local (no-Supabase) knowledge base
// and actions once, then boots the widget, following the site's own
// language switch. Local mode only: nothing here talks to Supabase, so no
// conversation or lead data leaves this browser.
(function () {
  var TENANT = "topintech";
  var PREFIX = "nexa:" + TENANT + ":";

  function siteLanguage() {
    // The site's own switcher (src/components/LanguageToggle.tsx) stores
    // this key via i18next — it never touches document.documentElement.lang,
    // which stays "de" regardless of the toggle.
    var v = localStorage.getItem("language");
    return v === "de" ? "de" : "en";
  }

  function seedOnce(key, items) {
    if (localStorage.getItem(PREFIX + key)) return; // never overwrite admin edits
    localStorage.setItem(PREFIX + key, JSON.stringify(items));
  }

  var now = new Date().toISOString();
  function knowledge(id, question, answer, category) {
    return {
      id: id, tenantId: TENANT, question: question, answer: answer, keywords: [],
      category: category, sourceType: "manual", status: "approved", version: 1,
      createdAt: now, updatedAt: now,
    };
  }

  // Source: https://www.topintechltd.com/ and /services, /contact — read 2026-12-22.
  // English and German pairs kept separate (NEXA's KnowledgeItem has no
  // per-locale field yet) so a question asked in one language is answered
  // in that language.
  seedOnce("knowledge", [
    knowledge("overview-en", "What does Top in Tech do?",
      "We bring IT support, AI automation and digital development together for small businesses, with practical help for households, too — one partner across three connected disciplines: IT support, AI & automation, and websites & apps.", "faq"),
    knowledge("overview-de", "Was macht Top in Tech?",
      "Wir bringen IT-Support, KI-Automatisierung und digitale Entwicklung für kleine Unternehmen zusammen — mit praktischer Hilfe auch für Privathaushalte. Ein Partner, drei miteinander verbundene Bereiche: IT-Support, KI & Automatisierung sowie Websites & Apps.", "faq"),

    knowledge("faq-start-en", "I'm not sure which service I need. Where do I start?",
      "Tell us what is slowing you down. We will help identify whether you need IT support, an automation, a website or simply a clearer process.", "faq"),
    knowledge("faq-start-de", "Ich bin nicht sicher, welchen Service ich brauche. Wo fange ich an?",
      "Sagen Sie uns, was Sie ausbremst. Wir helfen herauszufinden, ob Sie IT-Support, eine Automatisierung, eine Website oder einfach einen klareren Prozess benötigen.", "faq"),

    knowledge("faq-households-en", "Do you work with small businesses and households?",
      "Yes. Our business services are designed around small teams. Household support covers everyday devices, Wi-Fi, software and backups in and around Marburg, with remote help where suitable.", "faq"),
    knowledge("faq-households-de", "Arbeiten Sie auch mit kleinen Unternehmen und Privathaushalten?",
      "Ja. Unsere Business-Services sind auf kleine Teams zugeschnitten. Der Privatkunden-Support umfasst Alltagsgeräte, WLAN, Software und Backups in und um Marburg, bei Bedarf auch per Fernzugriff.", "faq"),

    knowledge("faq-cost-en", "How much will my project cost?",
      "We quote after understanding the work. Your proposal separates implementation, external software costs and optional ongoing support. You can review the full cost before deciding.", "faq"),
    knowledge("faq-cost-de", "Was kostet mein Projekt?",
      "Wir erstellen ein Angebot, nachdem wir die Aufgabe verstanden haben. Ihr Angebot trennt Umsetzung, externe Softwarekosten und optionalen laufenden Support. Sie sehen die vollen Kosten, bevor Sie entscheiden.", "faq"),

    knowledge("faq-tools-en", "Can you work with the tools we already use?",
      "We first check your current setup, available integrations and access requirements. We only recommend replacing a tool when there is a clear reason.", "faq"),
    knowledge("faq-tools-de", "Können Sie mit den Tools arbeiten, die wir bereits nutzen?",
      "Wir prüfen zunächst Ihr aktuelles Setup, verfügbare Integrationen und Zugriffsanforderungen. Einen Tool-Wechsel empfehlen wir nur, wenn es dafür einen klaren Grund gibt.", "faq"),

    knowledge("faq-ai-data-en", "What happens to our data when we use AI?",
      "We agree which data a system may use, who can access it, which providers are involved and where human review is required before implementation. Sensitive use cases need a separate assessment.", "faq"),
    knowledge("faq-ai-data-de", "Was passiert mit unseren Daten, wenn wir KI einsetzen?",
      "Wir legen gemeinsam fest, welche Daten ein System nutzen darf, wer Zugriff hat, welche Anbieter beteiligt sind und wo vor der Umsetzung eine menschliche Prüfung nötig ist. Sensible Anwendungsfälle benötigen eine gesonderte Bewertung.", "faq"),

    knowledge("svc-home-it-en", "What is Home IT support?",
      "Computer, software and Wi-Fi setup, backup configuration and recovery assessment, and phone, tablet and smart-home setup.", "it-support"),
    knowledge("svc-home-it-de", "Was ist der Privatkunden-IT-Support?",
      "Einrichtung von Computer, Software und WLAN, Backup-Konfiguration und Wiederherstellungs-Check sowie Einrichtung von Smartphone, Tablet und Smart Home.", "it-support"),

    knowledge("svc-business-it-en", "What is Business IT support?",
      "Workstation deployment and device setup, Microsoft 365 or Google Workspace administration, and access, licensing and device inventory review.", "it-support"),
    knowledge("svc-business-it-de", "Was ist der Business-IT-Support?",
      "Einrichtung von Arbeitsplätzen und Geräten, Verwaltung von Microsoft 365 oder Google Workspace sowie Prüfung von Zugriffsrechten, Lizenzen und Geräte-Inventar.", "it-support"),

    knowledge("svc-helpdesk-en", "What is Helpdesk & remote support?",
      "Remote troubleshooting and ticket handling, employee onboarding and offboarding, and agreed support hours with escalation routes.", "it-support"),
    knowledge("svc-helpdesk-de", "Was ist Helpdesk & Fernsupport?",
      "Fehlerbehebung per Fernzugriff und Ticket-Bearbeitung, Onboarding und Offboarding von Mitarbeitenden sowie vereinbarte Support-Zeiten mit Eskalationswegen.", "it-support"),

    knowledge("svc-cloud-en", "What is Cloud migration & management?",
      "An inventory, migration plan and pilot transfer, permissions/backups/recovery checks, and a usage, subscription and running-cost review.", "it-support"),
    knowledge("svc-cloud-de", "Was ist Cloud-Migration & -Verwaltung?",
      "Bestandsaufnahme, Migrationsplan und Pilot-Umzug, Prüfung von Rechten/Backups/Wiederherstellung sowie eine Übersicht zu Nutzung, Abos und laufenden Kosten.", "it-support"),

    knowledge("svc-ai-assistants-en", "What are AI assistants?",
      "An assistant grounded in your approved business information, drafts for customer replies, marketing and internal knowledge, with access rules, human review and escalation.", "ai-automation"),
    knowledge("svc-ai-assistants-de", "Was sind KI-Assistenten?",
      "Ein Assistent, der auf Ihren freigegebenen Unternehmensinformationen basiert, mit Entwürfen für Kundenantworten, Marketing und internes Wissen, inklusive Zugriffsregeln, menschlicher Prüfung und Eskalation.", "ai-automation"),

    knowledge("svc-ai-voice-en", "What are AI voice agents?",
      "A clearly identified AI receptionist for common questions, appointment requests and structured enquiry capture, with human handover and agreed data-handling rules.", "ai-automation"),
    knowledge("svc-ai-voice-de", "Was sind KI-Sprachassistenten?",
      "Eine klar gekennzeichnete KI-Rezeption für häufige Fragen, Terminwünsche und strukturierte Anfragenerfassung, mit Übergabe an Menschen und vereinbarten Regeln zum Datenumgang.", "ai-automation"),

    knowledge("svc-workflow-en", "What is workflow automation?",
      "Process mapping and integration with your existing tools, enquiry-to-CRM/reminders/reporting workflows, and error alerts with exception handling and documentation.", "ai-automation"),
    knowledge("svc-workflow-de", "Was ist Workflow-Automatisierung?",
      "Prozessaufnahme und Integration mit Ihren bestehenden Tools, Workflows von Anfrage bis CRM/Erinnerungen/Reporting sowie Fehlermeldungen mit Ausnahmebehandlung und Dokumentation.", "ai-automation"),

    knowledge("svc-ai-media-en", "What are AI images & video?",
      "A visual brief based on your brand and real product references, campaign images, social content and short videos, with review, revisions and channel-ready formats.", "ai-automation"),
    knowledge("svc-ai-media-de", "Was sind KI-Bilder & -Videos?",
      "Ein visuelles Briefing auf Basis Ihrer Marke und echter Produktreferenzen, Kampagnenbilder, Social-Content und kurze Videos, mit Review, Überarbeitungen und kanalfertigen Formaten.", "ai-automation"),

    knowledge("svc-ai-consult-en", "What is AI consultancy?",
      "A workflow and data-readiness assessment, prioritized opportunities with costs and constraints, and a pilot roadmap with tool selection and team guidance.", "ai-automation"),
    knowledge("svc-ai-consult-de", "Was ist KI-Beratung?",
      "Eine Bewertung von Workflow und Datenreife, priorisierte Chancen mit Kosten und Rahmenbedingungen sowie eine Pilot-Roadmap mit Tool-Auswahl und Team-Begleitung.", "ai-automation"),

    knowledge("svc-web-en", "Do you build websites and web applications?",
      "Yes — responsive business websites and content management, online stores, customer portals and dashboards, accessible journeys, search foundations and integrations.", "web-app-dev"),
    knowledge("svc-web-de", "Bauen Sie Websites und Web-Anwendungen?",
      "Ja — responsive Business-Websites mit Content-Management, Onlineshops, Kundenportale und Dashboards, barrierearme Nutzerführung, Such-Grundlagen und Integrationen.", "web-app-dev"),

    knowledge("svc-apps-en", "Do you build mobile apps?",
      "Yes — iOS, Android or progressive web app scoping, task-focused interfaces and backend connections, and release preparation, updates and maintenance planning.", "web-app-dev"),
    knowledge("svc-apps-de", "Bauen Sie mobile Apps?",
      "Ja — Konzeption für iOS, Android oder Progressive Web Apps, aufgabenorientierte Oberflächen und Backend-Anbindungen sowie Release-Vorbereitung, Updates und Wartungsplanung.", "web-app-dev"),

    knowledge("contact-info-en", "How do I contact Top in Tech?",
      "Email contact@topintech.com, call +49 152 16164830, or use the contact form at topintechltd.com/contact. Based in Marburg, Germany, working in German and English.", "contact"),
    knowledge("contact-info-de", "Wie erreiche ich Top in Tech?",
      "Per E-Mail an contact@topintech.com, telefonisch unter +49 152 16164830, oder über das Kontaktformular auf topintechltd.com/contact. Sitz in Marburg, auf Deutsch und Englisch erreichbar.", "contact"),
  ]);

  function action(id, name, kind, url) {
    return { id: id, tenantId: TENANT, name: name, kind: kind, requiresConfirmation: false, config: { url: url } };
  }

  // Re-seeded (overwritten) on every boot/language change rather than
  // seedOnce: this preview has no real admin edits yet to protect, and the
  // action chip labels (ActionDefinition.name has no per-locale field in
  // core) need to match the site's current language — flagged to the core
  // thread to fix properly; this is the config-side mitigation until then.
  function seedActions(lang) {
    var L = lang === "de"
      ? {
          it: "IT-Support anzeigen", ai: "KI & Automatisierung anzeigen", web: "Websites & Apps anzeigen",
          all: "Alle Leistungen anzeigen", audit: "Kostenloses KI-Audit buchen", contact: "Kontaktformular öffnen",
        }
      : {
          it: "Show IT support services", ai: "Show AI & automation services", web: "Show websites & apps services",
          all: "Show all services", audit: "Book a free AI audit call", contact: "Open the contact form",
        };
    localStorage.setItem(PREFIX + "actions", JSON.stringify([
      action("nav-it", L.it, "navigate", "/services?category=it-support"),
      action("nav-ai", L.ai, "navigate", "/services?category=ai-automation"),
      action("nav-web", L.web, "navigate", "/services?category=web-app-dev"),
      action("nav-services", L.all, "navigate", "/services"),
      // Uses the site's real "Book Your Free AI Audit Call" section — not a
      // separate booking flow invented for NEXA.
      action("nav-audit", L.audit, "navigate", "/#audit"),
      action("nav-contact", L.contact, "navigate", "/contact"),
    ]));
  }

  seedOnce("rules", [
    { id: "rule-book", tenantId: TENANT, name: "Book a call", animation: "pointing", actionId: "nav-audit", enabled: true,
      trigger: { kind: "keyword", terms: ["book", "audit call", "schedule", "termin", "anruf", "buchen"] } },
    { id: "rule-contact", tenantId: TENANT, name: "Talk to a person", animation: "pointing", actionId: "nav-contact", enabled: true,
      trigger: { kind: "keyword", terms: ["talk to a person", "quote", "proposal", "angebot", "kontakt"] } },
  ]);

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
    seedActions(lang);
    window.NexaWidget.init({
      tenantId: TENANT,
      character: "echo",
      assistantName: "Nexa",
      languages: ["en", "de"],
      defaultLanguage: lang,
      theme: "light",
      brandColor: "#1f6fff", // from the site's own email templates; confirm against the real brand token before launch
      position: "bottom-right",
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
