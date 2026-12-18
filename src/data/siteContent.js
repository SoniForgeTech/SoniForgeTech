/**
 * siteContent.js
 * ---------------------------------------------------------------------------
 * ALL editable copy lives here so text, services, reviews, and process steps
 * can be changed without touching any JSX. Import and read `siteContent`.
 * ---------------------------------------------------------------------------
 */

export const siteContent = {
  /* ---- Brand (see PROJECT_BIBLE.md §1) ---- */
  brand: {
    name: "SoniTechForge",
    tagline: "Sober Engineering. Fast Execution. Built in Stealth.",
    email: "SoniForgeTech@proton.me",
    headerCta: "Start / Apply",
  },

  /* ---- Section anchor index (used by Header + Footer) ---- */
  nav: [
    { id: "about", label: "About", icon: "about" },
    { id: "process", label: "Process", icon: "process" },
    { id: "services", label: "Services", icon: "services" },
    { id: "developers", label: "Devs", icon: "developers" },
    { id: "reviews", label: "Reviews", icon: "reviews" },
  ],

  /* ---- Hero ---- */
  hero: {
    statusTag: "AVAILABLE FOR Q1 2027 BUILDS & STUDENT COHORTS",
    headline: "We architect software. You ship faster.",
    subhead:
      "SoniTechForge is a boutique engineering studio. We turn a brief into a plan, a plan into a build, and a build into something you can actually run — quietly, and on time.",
    primaryCta: "Start a Project",
    secondaryCta: "Apply as Developer",
    card: {
      title: "studio.blueprint",
      lines: [
        "$ studio --status",
        "bench        6 engineers",
        "availability  Q1 2027",
        "model         stealth · milestone-based",
      ],
      stack: [".NET Core", "Blazor", ".NET MAUI", "React", "AI Workflows"],
    },
  },

  /* ---- About ---- */
  about: {
    index: "01",
    eyebrow: "About",
    icon: "about",
    title: "A studio, not a template farm.",
    lead: "We are a small bench of engineers who design and build like architects: measured, deliberate, and accountable to the result.",
    pillars: [
      {
        icon: "stealth",
        label: "Stealth model",
        body: "We build behind the studio brand. Your name stays on the product; ours stays out of the way.",
      },
      {
        icon: "speed",
        label: "Fast delivery",
        body: "Short, accountable cycles. You see working increments, not slide decks.",
      },
      {
        icon: "quality",
        label: "Quality-first",
        body: "Proven, maintainable stacks. We prove it works before it ships.",
      },
    ],
    body: [
      "Every project starts as a blueprint — scope, architecture, and a written plan — before a single line is written. We favour boring, proven technology over novelty, because software that lasts is software you can maintain.",
      "We work in stealth behind the studio brand, so our clients stay the face of their product. No hype, no stock phrases, no borrowed trends — just software that does its job.",
    ],
    stack: [
      ".NET Core",
      "Blazor",
      ".NET MAUI",
      "React",
      "TypeScript",
      "SQL Server",
      "SQLite",
      "AI-assisted workflows",
    ],
    stackLabel: "Working stack",
    /* Company channels shown in the About identity panel.
       TODO: replace the Fiverr / Upwork hrefs with the studio's real profile URLs.
       `brand` maps to a real logo in ui/icons/brandMarks.jsx; `label` is used for
       the accessible name + tooltip (the badges render the logo only, no text). */
    platforms: [
      {
        id: "email",
        brand: "protonmail",
        label: "Email",
        handle: "SoniForgeTech@proton.me",
        href: "mailto:SoniForgeTech@proton.me",
        external: false,
      },
      {
        id: "fiverr",
        brand: "fiverr",
        label: "Fiverr",
        href: "https://www.fiverr.com/",
        external: true,
      },
      {
        id: "upwork",
        brand: "upwork",
        label: "Upwork",
        href: "https://www.upwork.com/",
        external: true,
      },
    ],
    /* The "Read more" popup — the fuller studio story. */
    modal: {
      kicker: "Company profile",
      title: "Inside the studio",
      intro:
        "SoniTechForge is a boutique engineering studio. We take a brief and turn it into a plan, a plan into a build, and a build into something you can actually run — measured, accountable, and on time.",
      facts: [
        {
          icon: "stealth",
          label: "Operating model",
          body: "We build in stealth behind the studio brand. Your name stays on the product; ours stays out of the way.",
        },
        {
          icon: "speed",
          label: "Delivery",
          body: "Short, accountable cycles with working increments at every checkpoint — not slide decks.",
        },
        {
          icon: "quality",
          label: "Craft",
          body: "Boring, proven stacks chosen for maintainability. We prove it works before it ever ships.",
        },
        {
          icon: "network",
          label: "The bench",
          body: "A small, vetted network of engineers matched to each build — scaled to the job, not the headcount.",
        },
      ],
      closing:
        "Have a brief? We will scope it, architect it, and hand you a written plan before a single line of code.",
    },
  },

  /* ---- How we work (tree nodes) ---- */
  process: {
    index: "02",
    eyebrow: "How We Work",
    icon: "process",
    title: "Four nodes from brief to build.",
    subhead: "A single, auditable path — every stage is a node on the tree.",
    steps: [
      {
        index: "01",
        icon: "scope",
        title: "Scope & NDA",
        body: "We map the problem, agree a written scope, and sign an NDA on request — before any code.",
      },
      {
        index: "02",
        icon: "architect",
        title: "Match & Architect",
        body: "We assign the right engineers and lock the architecture and delivery plan.",
      },
      {
        index: "03",
        icon: "build",
        title: "Build & Checkpoint",
        body: "Engineering runs in short cycles. You review working increments at every checkpoint.",
      },
      {
        index: "04",
        icon: "launch",
        title: "Launch & Promote",
        body: "We deploy, hand over clean documentation, and can promote the launch to grow reach.",
      },
    ],
  },

  /* ---- Offerings ---- */
  services: {
    index: "03",
    eyebrow: "Offerings",
    icon: "services",
    title: "Five tracks, one bench.",
    subhead: "Pick the track that fits — from full builds to student projects and growth.",
    items: [
      {
        tag: "Track A",
        icon: "fullstack",
        title: "Custom Client MVPs & Full-Stack Systems",
        body: "End-to-end web, mobile, and desktop builds — architecture, engineering, and launch, from first commit to production.",
      },
      {
        tag: "Track B",
        icon: "student",
        title: "BCA & MCA Minor / Major Projects",
        body: "Architecture blueprints, a working build, full documentation, and viva preparation — handled end to end.",
      },
    ],
    promos: [
      {
        tag: "Track C",
        icon: "portfolio",
        badge: "Budget-friendly",
        title: "Want a Portfolio?",
        body: "Need a sharp, affordable personal portfolio website? Reach out for fast, budget-friendly creation — clean, quick to ship, and yours to keep.",
        ctaLabel: "Start a Portfolio Inquiry",
        role: "student",
        highlight: true,
      },
      {
        tag: "Track D",
        icon: "promotion",
        badge: "Growth add-on",
        title: "We Promote Your Website",
        body: "SEO baseline, launch showcase, and traffic-ready optimization — included for client sites so the build keeps working after it ships.",
        ctaLabel: "Promote my site",
        role: "client",
      },
    ],
  },

  /* ---- Hire developers / developer registration ---- */
  hireDevelopers: {
    index: "04",
    eyebrow: "Hire Developers",
    icon: "developers",
    title: "Join the bench.",
    lead: "We keep a small, vetted bench of developers and hand out milestone-based work — no full-time commitment required.",
    steps: [
      { index: "01", icon: "apply", title: "Apply", body: "Send your stack, a portfolio link, and what you like building." },
      { index: "02", icon: "vet", title: "Vet", body: "A short technical review. We confirm fit and reliability." },
      { index: "03", icon: "work", title: "Work", body: "Receive milestone-based tasks. Get paid per milestone." },
    ],
    cta: "Register as Developer",
    stacksLabel: "Open stacks",
    stacks: [".NET", "React", ".NET MAUI", "Java", "Mobile", "QA"],
  },

  /* ---- Client reviews ---- */
  reviews: {
    index: "05",
    eyebrow: "Reviews",
    icon: "reviews",
    title: "Quiet work, stated plainly.",
    subhead: "No star widgets. Just what clients said after delivery.",
    items: [
      {
        quote: "They scoped it, built it, and shipped it. No drama, no scope creep — exactly the kind of studio I want on retainer.",
        author: "R. M.",
        role: "Founder — Logistics SaaS",
      },
      {
        quote: "My major project came with real architecture and documentation. The viva was easy because I actually understood the build.",
        author: "A. S.",
        role: "B.Tech Final Year — Bhopal",
      },
      {
        quote: "Portfolio site went live in days, not weeks. Clean design that feels like me, not a template.",
        author: "N. K.",
        role: "Full-Stack Contractor",
      },
      {
        quote: "They set up the SEO baseline and tidied the landing page, and our inbound enquiries finally started moving.",
        author: "V. P.",
        role: "Owner — Local Services Business",
      },
      {
        quote: "Clear checkpoints, honest estimates, no noise. I always knew exactly where the build stood.",
        author: "S. D.",
        role: "MCA Final Year — Pune",
      },
      {
        quote: "Handed over a maintainable codebase with documentation I could actually follow. Rare, and appreciated.",
        author: "T. J.",
        role: "Product Lead — Fintech Startup",
      },
    ],
  },

  /* ---- Contact & registration ---- */
  contact: {
    index: "06",
    eyebrow: "Contact",
    icon: "contact",
    title: "Open a channel.",
    lead: "Tell us what you need. Pick a role and we will route it to the right node.",
    responseTag: "Typical response within 1 business day",
    copyLabel: "Copy",
    copiedLabel: "Copied",
    roles: [
      {
        id: "client",
        icon: "client",
        label: "Client / Business",
        short: "Client",
        blurb: "Hire us for a build, MVP, or growth work.",
      },
      {
        id: "student",
        icon: "student",
        label: "BCA / MCA Student",
        short: "Student",
        blurb: "Minor/Major project or an affordable portfolio site.",
      },
      {
        id: "developer",
        icon: "developer",
        label: "Developer",
        short: "Developer",
        blurb: "Apply to join the talent bench.",
      },
    ],
    /* Dynamic form fields per role — edit freely.
       type: text | email | tel | url | number | date | select | textarea. */
    fields: {
      client: [
        { name: "name", label: "Name / Alias", type: "text", required: true, placeholder: "Acme Systems or J. Rao" },
        { name: "email", label: "Email", type: "email", required: true, placeholder: "you@company.com" },
        {
          name: "serviceType",
          label: "Service Type",
          type: "select",
          required: true,
          options: [
            "Custom MVP",
            "Want a Portfolio (Affordable)",
            "Website Promotion & Growth",
            "Full-Stack System",
            "Something else",
          ],
        },
        {
          name: "budget",
          label: "Budget Tier",
          type: "select",
          required: true,
          options: ["< ₹25k", "₹25k – ₹75k", "₹75k – ₹2L", "₹2L+", "Not sure yet"],
        },
        {
          name: "timeline",
          label: "Timeline",
          type: "select",
          required: false,
          options: ["ASAP (under 2 weeks)", "2 – 4 weeks", "1 – 3 months", "Flexible"],
        },
        {
          name: "brief",
          label: "Project Brief",
          type: "textarea",
          required: true,
          placeholder: "What are you building, and what does done look like?",
        },
      ],
      student: [
        { name: "name", label: "Name", type: "text", required: true, placeholder: "Your full name" },
        { name: "college", label: "College / Degree", type: "text", required: true, placeholder: "e.g. BCA — St. Xavier's" },
        {
          name: "projectType",
          label: "Project Type",
          type: "select",
          required: true,
          options: ["Minor Project", "Major Project"],
        },
        { name: "stack", label: "Tech Stack Preference", type: "text", required: false, placeholder: "e.g. .NET + SQL Server" },
        { name: "deadline", label: "Viva / Submission Deadline", type: "date", required: true },
        { name: "notes", label: "Notes", type: "textarea", required: false, placeholder: "Anything the build should cover." },
      ],
      developer: [
        { name: "name", label: "Name / Alias", type: "text", required: true, placeholder: "How you want to be known" },
        { name: "email", label: "Email", type: "email", required: true, placeholder: "you@mail.com" },
        { name: "stack", label: "Primary Stack", type: "text", required: true, placeholder: ".NET, React, MAUI…" },
        { name: "experience", label: "Real Years of Experience", type: "number", required: true, min: 0, max: 60, placeholder: "3" },
        { name: "portfolio", label: "GitHub / Portfolio URL", type: "url", required: false, placeholder: "https://github.com/you" },
        {
          name: "availability",
          label: "Availability",
          type: "select",
          required: true,
          options: ["Full-time", "Part-time", "Milestone-only", "Weekends"],
        },
        { name: "rate", label: "Expected Rate", type: "text", required: false, placeholder: "Per milestone / per hour" },
      ],
    },
    submitLabel: "Submit",
    successNote: "Received. We will reply from the studio address.",
    successFallback: "Need it faster? Email us directly:",
  },

  /* ---- Footer ---- */
  footer: {
    jumpLabel: "Tree jump",
    sectionsLabel: "Sections",
    tracksLabel: "Tracks",
    emailLabel: "Direct Email",
    backToRoot: "Back to root",
    copyright: "All rights reserved.",
    legalNote:
      "Independent studio operating in stealth. Client work handled under NDA on request. All names and figures shown are illustrative.",
    tracks: [
      { icon: "fullstack", label: "Custom MVPs", href: "#services" },
      { icon: "student", label: "Student Projects", href: "#services" },
      { icon: "portfolio", label: "Portfolios", href: "#services" },
      { icon: "promotion", label: "Site Promotion", href: "#services" },
      { icon: "network", label: "Talent Network", href: "#developers" },
    ],
  },
};

export default siteContent;
