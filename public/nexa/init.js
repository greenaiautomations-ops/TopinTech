// NEXA preview wiring for topintechltd.com — PREVIEW ONLY, not yet reviewed
// or approved for production. Seeds the local (no-Supabase) knowledge base
// and actions once, then boots the widget. Local mode only: nothing here
// talks to Supabase, so no conversation or lead data leaves this browser.
(function () {
  var TENANT = "topintech";
  var PREFIX = "nexa:" + TENANT + ":";

  function seedOnce(key, items) {
    if (localStorage.getItem(PREFIX + key)) return; // never overwrite admin edits
    localStorage.setItem(PREFIX + key, JSON.stringify(items));
  }

  var now = new Date().toISOString();
  function knowledge(id, question, answer, category) {
    return {
      id: id,
      tenantId: TENANT,
      question: question,
      answer: answer,
      keywords: [],
      category: category,
      sourceType: "manual",
      status: "approved",
      version: 1,
      createdAt: now,
      updatedAt: now,
    };
  }

  // Source: https://www.topintechltd.com/ and /services, /contact — read 2026-12-22.
  seedOnce("knowledge", [
    knowledge("overview", "What does Top in Tech do?",
      "We bring IT support, AI automation and digital development together for small businesses, with practical help for households, too \u2014 one partner across three connected disciplines: IT support, AI & automation, and websites & apps.", "faq"),
    knowledge("faq-start", "I'm not sure which service I need. Where do I start?",
      "Tell us what is slowing you down. We will help identify whether you need IT support, an automation, a website or simply a clearer process.", "faq"),
    knowledge("faq-households", "Do you work with small businesses and households?",
      "Yes. Our business services are designed around small teams. Household support covers everyday devices, Wi-Fi, software and backups in and around Marburg, with remote help where suitable.", "faq"),
    knowledge("faq-cost", "How much will my project cost?",
      "We quote after understanding the work. Your proposal separates implementation, external software costs and optional ongoing support. You can review the full cost before deciding.", "faq"),
    knowledge("faq-tools", "Can you work with the tools we already use?",
      "We first check your current setup, available integrations and access requirements. We only recommend replacing a tool when there is a clear reason.", "faq"),
    knowledge("faq-ai-data", "What happens to our data when we use AI?",
      "We agree which data a system may use, who can access it, which providers are involved and where human review is required before implementation. Sensitive use cases need a separate assessment.", "faq"),
    knowledge("svc-home-it", "What is Home IT support?",
      "Computer, software and Wi-Fi setup, backup configuration and recovery assessment, and phone, tablet and smart-home setup.", "it-support"),
    knowledge("svc-business-it", "What is Business IT support?",
      "Workstation deployment and device setup, Microsoft 365 or Google Workspace administration, and access, licensing and device inventory review.", "it-support"),
    knowledge("svc-helpdesk", "What is Helpdesk & remote support?",
      "Remote troubleshooting and ticket handling, employee onboarding and offboarding, and agreed support hours with escalation routes.", "it-support"),
    knowledge("svc-cloud", "What is Cloud migration & management?",
      "An inventory, migration plan and pilot transfer, permissions/backups/recovery checks, and a usage, subscription and running-cost review.", "it-support"),
    knowledge("svc-ai-assistants", "What are AI assistants?",
      "An assistant grounded in your approved business information, drafts for customer replies, marketing and internal knowledge, with access rules, human review and escalation.", "ai-automation"),
    knowledge("svc-ai-voice", "What are AI voice agents?",
      "A clearly identified AI receptionist for common questions, appointment requests and structured enquiry capture, with human handover and agreed data-handling rules.", "ai-automation"),
    knowledge("svc-workflow", "What is workflow automation?",
      "Process mapping and integration with your existing tools, enquiry-to-CRM/reminders/reporting workflows, and error alerts with exception handling and documentation.", "ai-automation"),
    knowledge("svc-ai-media", "What are AI images & video?",
      "A visual brief based on your brand and real product references, campaign images, social content and short videos, with review, revisions and channel-ready formats.", "ai-automation"),
    knowledge("svc-ai-consult", "What is AI consultancy?",
      "A workflow and data-readiness assessment, prioritized opportunities with costs and constraints, and a pilot roadmap with tool selection and team guidance.", "ai-automation"),
    knowledge("svc-web", "Do you build websites and web applications?",
      "Yes — responsive business websites and content management, online stores, customer portals and dashboards, accessible journeys, search foundations and integrations.", "web-app-dev"),
    knowledge("svc-apps", "Do you build mobile apps?",
      "Yes — iOS, Android or progressive web app scoping, task-focused interfaces and backend connections, and release preparation, updates and maintenance planning.", "web-app-dev"),
    knowledge("contact-info", "How do I contact Top in Tech?",
      "Email contact@topintech.com, call +49 152 16164830, or use the contact form at topintechltd.com/contact. Based in Marburg, Germany, working in German and English.", "contact"),
  ]);

  function action(id, name, kind, url) {
    return { id: id, tenantId: TENANT, name: name, kind: kind, requiresConfirmation: false, config: { url: url } };
  }

  seedOnce("actions", [
    action("nav-it", "Show IT support services", "navigate", "/services?category=it-support"),
    action("nav-ai", "Show AI & automation services", "navigate", "/services?category=ai-automation"),
    action("nav-web", "Show websites & apps services", "navigate", "/services?category=web-app-dev"),
    action("nav-services", "Show all services", "navigate", "/services"),
    // Uses the site's real "Book Your Free AI Audit Call" section — not a
    // separate booking flow invented for NEXA.
    action("nav-audit", "Book a free AI audit call", "navigate", "/#audit"),
    action("nav-contact", "Open the contact form", "navigate", "/contact"),
  ]);

  seedOnce("rules", [
    { id: "rule-book", tenantId: TENANT, name: "Book a call", animation: "pointing", actionId: "nav-audit", enabled: true,
      trigger: { kind: "keyword", terms: ["book", "audit call", "schedule", "termin", "anruf"] } },
    { id: "rule-contact", tenantId: TENANT, name: "Talk to a person", animation: "pointing", actionId: "nav-contact", enabled: true,
      trigger: { kind: "keyword", terms: ["talk to a person", "quote", "proposal", "angebot", "kontakt"] } },
  ]);

  function boot() {
    if (!window.NexaWidget) return;
    window.NexaWidget.init({
      tenantId: TENANT,
      character: "echo",
      assistantName: "Nexa",
      languages: ["en", "de"],
      defaultLanguage: document.documentElement.lang === "de" ? "de" : "en",
      theme: "light",
      brandColor: "#1f6fff", // from the site's own email templates; confirm against the real brand token before launch
      position: "bottom-right",
      intelligenceMode: "local",
      greeting: {
        en: "Hi, I'm Nexa. Tell me what's slowing your business down \u2014 IT, automation, or your website \u2014 and I'll point you to the right next step.",
        de: "Hallo, ich bin Nexa. Sagen Sie mir, was in Ihrem Betrieb ausbremst \u2014 IT, Automatisierung oder Ihre Website \u2014 und ich zeige Ihnen den passenden n\u00e4chsten Schritt.",
      },
      suggestedQuestions: {
        en: ["What does Top in Tech do?", "Can you automate my business processes?", "Do you build websites and apps?", "How much will my project cost?"],
        de: ["Was macht Top in Tech?", "K\u00f6nnen Sie meine Gesch\u00e4ftsprozesse automatisieren?", "Bauen Sie Websites und Apps?", "Was kostet mein Projekt?"],
      },
    });
  }

  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot);
})();
