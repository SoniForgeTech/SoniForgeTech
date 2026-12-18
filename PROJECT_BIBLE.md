# SoniTechForge — Project Bible

> Single source of truth for brand, design language, architecture, and page structure.
> Reference this file in every future prompt. Edit freely.

---

## 1. Brand Identity

- **Studio Name:** SoniTechForge
- **Contact Email:** SoniForgeTech@proton.me
- **Tagline:** Sober Engineering. Fast Execution. Built in Stealth.
- **Core Positioning:** A boutique software engineering studio specializing in .NET Core, Blazor, .NET MAUI, React, and AI-assisted workflows. We stay anonymous behind the studio brand.

---

## 2. Core Offerings (4 Tracks)

- **Track A: Custom Client Software & MVPs** — End-to-end web/mobile/desktop builds.
- **Track B: BCA & MCA Minor/Major Projects** — Architecture blueprints, working builds, documentation, and viva prep.
- **Track C: "Want a Portfolio?"** — Affordable, fast, sober custom portfolio websites for students, devs, and freelancers.
- **Track D: Client Website Promotion & Growth** — Basic SEO setup, landing optimization, and launch promotion to help clients grow their business.
- **Track E: Developer Talent Network** — Vetted developers apply to join our bench and receive milestone-based work.

---

## 3. Design Language (Strictly Anti-AI Aesthetic)

- **Feel:** Sober, editorial, architectural, engineered by humans.
- **Forbidden:** NO purple/neon gradients, NO floating glassmorphism blobs, NO generic SaaS templates, NO cheesy stock phrases ("Unleash", "Revolutionize", "Supercharge").
- **Palette:** Matte Carbon (`#0E0F11`) or Warm Paper (`#F4F3EF`) primary canvas (define both as CSS variables, default to Matte Carbon dark mode with crisp `#E8E6E1` text, subtle `#23252A` 1px hairline borders, and a single muted industrial accent like `#C89B5E` warm brass or `#3B82F6` slate blue—no neon).
- **Typography:** Clean geometric grotesk for headings (Plus Jakarta Sans or Space Grotesk), readable sans for body (Inter), and monospace (JetBrains Mono) strictly for technical tags, node indices (`01`, `02`, `03`), and metadata.

---

## 4. Signature Interaction: Scroll-Linked Connected Tree Structure

A vertical SVG spine/branch system connects every section down the page. As the user scrolls, the main trunk path draws smoothly (`stroke-dashoffset` tied to scroll progress), and secondary horizontal branches animate outward to unlock each section node with subtle hover transitions.

---

## 5. Tech Stack & Deployment Architecture

- **Frontend:** React + Vite (deployed on Vercel).
- **Future Backend:** ASP.NET Core Web API (.NET 8+) + SQLite/SQL Server (deployed on Render).
- **API Contract Strategy:** All submissions go through `src/services/api.js` using `VITE_API_BASE_URL` and a `USE_MOCK_API` flag. Currently runs cleanly on mock/localStorage so the frontend can ship immediately without backend rewrites later.

---

## 6. Page Sections (Single-Page Flow)

1. **Innovative Header** — sticky minimal bar, custom geometric monogram logo, brand title, section anchor index, single CTA.
2. **Hero** — sober headline, 2 sharp CTAs: "Start a Project" / "Join as Dev", subtle live status tag.
3. **About** — studio philosophy & technical stack.
4. **How We Work** — step-by-step tree nodes.
5. **Offerings** including "Want a Portfolio?" (budget-friendly promo card) & "We Promote Your Website".
6. **Hire Developers / Developer Registration**.
7. **Client Reviews** — clean typographic cards, no cheesy 5-star widget spam.
8. **Contact & Registration Modal/Drawer** — 3 selectable roles: Client / Student / Developer.
9. **Innovative Footer** — giant subtle watermark typography, direct Proton mail link, quick tree-jump links, clean legal/stealth note.
