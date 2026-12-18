# SoniTechForge — Progress Log

> Living status board. Update this file after every task so we always know what is
> done, what is in flight, and what is next. Reference `PROJECT_BIBLE.md` for the spec.

**Last updated:** 2026-12-18
**Overall status:** All page sections built out and styled with mechanical easing; intake drawer + contact + footer complete; private SuperAdmin console live; polish layer (splash, circular emblem, unstuck loading overlay, toast stack) added with strict anti-hang guarantees; About section rebuilt with an identity panel, animated company channels (Email / Fiverr / Upwork) and a centred "Read more" popup; frontend rewired off the abandoned Render/.NET service onto the zero-cost Google Sheets + Apps Script backend; production build passing.

---

## How to use this file

1. When a task starts, move it under **In Progress**.
2. When it ships, tick it under **Completed** and add a line to the **Session Log**.
3. New work goes to **Backlog / Next Up**.
4. Keep **Flagged / Needs Decision** current — these block or affect later work.

Legend: `[x]` complete · `[~]` in progress · `[ ]` not started

---

## Completed

### 1. Project specification
- [x] Created `PROJECT_BIBLE.md` at root with the 6 required sections (Brand Identity, Core Offerings, Design Language, Signature Interaction, Tech Stack & Deployment, Page Sections).
- [x] Brand renamed to **SoniTechForge** throughout.

### 2. React + Vite scaffold
- [x] Vite + React 18 project (`name: sonitechforge`).
- [x] Dependencies installed — `framer-motion ^11.11.17`, `lucide-react ^0.454.0` (plus React/ReactDOM). Dev: `@vitejs/plugin-react ^4.3.4`, `vite ^5.4.11`.
- [x] Exact folder structure created:
  - `src/components/layout/` (Header, Footer, TreeSpine, AmbientBackground)
  - `src/components/sections/` (Hero, About, HowWeWork, Services, HireDevelopers, Reviews, Contact)
  - `src/components/ui/` (Button, NodeCard, RegistrationModal, LogoMark)
  - `src/data/` (`siteContent.js` — all editable copy)
  - `src/services/` (`api.js` — future .NET Core Web API contract)
- [x] `index.html` configured with Google Fonts (Space Grotesk, Inter, JetBrains Mono).
- [x] `src/index.css` seeded with all design tokens from `PROJECT_BIBLE.md` §3 (Matte Carbon + Warm Paper themes, single muted accent).

### 3. API service layer
- [x] `src/services/api.js` reads `import.meta.env.VITE_API_BASE_URL` and `VITE_USE_MOCK_API`.
- [x] Exports `submitClientInquiry`, `submitStudentProject`, `submitDeveloperApplication` mapped to future REST endpoints.
- [x] Mock mode: 500ms delay + localStorage + returns `{ success: true, referenceId: "SFT-XXXX" }`.
- [x] `.env.example` with `VITE_USE_MOCK_API` and `VITE_API_BASE_URL`. (`.env` local, gitignored, mock on.)

### 4. Core layout components
- [x] `src/components/ui/LogoMark.jsx` — custom interlocked S/F geometric monogram, no duplicate letters, monochrome default with single accent stroke on hover; crisp at 24px/40px.
- [x] `src/components/layout/Header.jsx` — sticky minimal header, backdrop blur on scroll, LogoMark + wordmark (left), hairline scroll-progress + compact mono index links `01.About … 05.Reviews` (center), single `Start / Apply` CTA + mobile drawer (right).
- [x] `src/components/layout/TreeSpine.jsx` — signature scroll-linked tree: wraps content, vertical hairline trunk (`useScroll` + `useSpring` draws the accent trunk downward), exported `<TreeNode index label>` branch connector with lit geometric dot on scroll-in.
- [x] `src/index.css` updated for the new markup (header blur/progress/links/drawer, logo hover accent, `.tree-wrap`/`.tree-node` rail + branch + dot, `--rail-x`/`--branch-w` tokens).
- [x] Wired into `src/App.jsx`; nav + CTA updated in `src/data/siteContent.js`.

### 5. Verification
- [x] `npm run build` passes (Vite 5.4.x, exit 0, `dist/` assets emitted, no diagnostics).

### 6. Section build-out (Hero → Reviews)
- [x] `src/data/siteContent.js` expanded: hero status badge + blueprint card (lines + core stack), About `pillars`, Process steps retitled (Scope & NDA / Match & Architect / Build & Checkpoint / Launch & Promote), Services items + two promos (Track C "Want a Portfolio?" highlighted, Track D "We Promote Your Website" growth add-on), Hire stacks list, 6 anonymized reviews.
- [x] `Hero.jsx` — sober typographic lead, monospace live badge, `Start a Project` (Client/Student) + `Apply as Developer` (Developer) CTAs, interactive blueprint card with stack tags that shift on hover.
- [x] `About.jsx` — two-column architectural layout with lead + stack (left) and philosophy + three labelled pillars (right).
- [x] `HowWeWork.jsx` — four connected stepped tree cards with staggered scroll-in, border highlight + horizontal slide on hover.
- [x] `Services.jsx` — track grid, highlighted "Want a Portfolio?" callout strip, and "We Promote Your Website" growth add-on card.
- [x] `HireDevelopers.jsx` — split section with apply path, CTA opening the Developer tab, and hoverable open-stack pills.
- [x] `Reviews.jsx` — three-column typographic testimonial grid, anonymized initials + roles.
- [x] `src/index.css` — added `--ease-mech` (`cubic-bezier(0.22,1,0.36,1)`) and styled all new markup (hero/blueprint, About pillars, process row/cards, services promos, hire steps + stack pills, reviews grid); all transitions use the mechanical easing only (no bounces).
- [x] `src/App.jsx` — `TreeNode` index/label now sourced from `siteContent`.
- [x] Re-ran `npm run build` — passes (exit 0, `dist/` assets emitted).

### 7. Responsive layout overhaul
- [x] Widened the layout (`--maxw` 1120→1680) with fluid `--gutter`/`--section-y` (clamp) so every section matches the footer width and the asymmetric side gaps are gone.
- [x] Made the tree-rail offset viewport-agnostic (`--rail-x` = `max(0px, (100% - var(--maxw))/2) + gutter − branch-w`) so the trunk/branch always sit in the left gutter; removed the desktop-only override.
- [x] Fluid hero padding; `overflow-x: hidden` guard on `body`; `.pillar` stacks below 560px.
- [x] Unified "invert to white" hover (mechanical easing) across all cards/pills/links/chips.

### 8. Bright / dark theme toggle
- [x] Header `.theme-toggle` — 58×30px pill switch with a sliding brass knob + sun/moon icons (mechanical easing).
- [x] Theme synced to `<html data-theme>` and persisted to `localStorage` (`sft-theme`), defaulting to system `prefers-color-scheme`.
- [x] Inline anti-FOUC script in `index.html`; theme-aware hover tokens (`--hover-*`) so bright mode inverts to carbon.

### 9. Intake & closing components
- [x] `src/data/siteContent.js` — rich per-role form schema (`text | email | url | number | date | select | textarea`) for **Client / Business** (service type incl. "Custom MVP" / "Want a Portfolio (Affordable)" / "Website Promotion & Growth", budget tier, timeline, brief), **BCA/MCA Student** (college/degree, minor/major, stack pref, viva deadline, notes), **Developer** (stack, real years, GitHub/portfolio, availability, expected rate); plus `responseTag`, `copy/copied` labels, role `short` names, `successFallback`, and footer `sectionsLabel`/`tracksLabel`/`emailLabel`/`backToRoot`/`copyright`/`tracks`.
- [x] `RegistrationModal.jsx` — accessible slide-over (`role="dialog"`, `aria-modal`, labelled, Escape to close, focus move, body scroll-lock) with 3 tabs, dynamic fields per role, inline per-field validation (required/email/url/number), submitting spinner + disabled state, and a confirmation screen showing `referenceId` + mailto fallback. Wired to `submitClientInquiry` / `submitStudentProject` / `submitDeveloperApplication`.
- [x] `Contact.jsx` — direct contact node with copy-to-clipboard for the Proton email (2s "Copied" feedback), a response-time expectation tag, and quick triggers opening each of the 3 role tabs.
- [x] `Footer.jsx` — giant hover-reactive watermark wordmark, clean 3-column link tree (Sections / Tracks / Direct Email), and a bottom status bar with `© {year} {brand}. All rights reserved.` + a `Back to root ↑` smooth-scroll control.
- [x] `Button.jsx` — added `disabled` support (for the submit spinner).
- [x] `App.jsx` — modal assembled inside `<TreeSpine>` flow + `<AnimatePresence>` (kept mounted so the drawer runs its own enter/exit).
- [x] `index.css` — styled all new markup (modal fields/select caret/invalid/error/spinner/success-mark, contact copy + response tag, footer grid/watermark hover/status bar); tab labels wrap cleanly.
- [x] Re-ran `npm run build` — passes (exit 0); no diagnostics; browser preview clean.

### 10. Status tracking + live unique-visitor counter
- [x] `src/services/api.js` — added `GAS_URL` (`VITE_GAS_WEB_APP_URL`), `getVisitorId()` (stable per-device id in `localStorage` under `sft_visitor_id`), `trackApplication(refId)` (always fresh — `cache: "no-store"` + cache-buster; falls back to local mock buckets when no backend), and `recordUniqueVisit()` (deduped per device, **never throws** — returns `{ totalUniqueVisitors: null }` when unconfigured/offline).
- [x] `src/components/ui/TrackModal.jsx` — centered a11y modal (`role="dialog"`, `aria-modal`, Escape to close, focus move, body scroll-lock); enter an `SFT-XXXX` id → `Check Status`; `Refresh Status` re-runs the lookup; sober horizontal stepper `SUBMITTED → UNDER_REVIEW → APPROVED / DECLINED → IN_PROGRESS → COMPLETED` (vertical ≤560px) with a `declined` branch state; shows `role`, `referenceId` (+ copy), `createdAt`, `updatedAt`, and `adminNotes` when present.
- [x] `RegistrationModal.jsx` — confirmation screen now shows `referenceId` with a copy button + a `Track This Application →` action that closes the drawer and opens `TrackModal` pre-filled.
- [x] Track triggers wired: `Header.jsx` (header button + mobile drawer link), `Contact.jsx` ("Track an application"), and the registration confirmation.
- [x] `Footer.jsx` — on mount calls `recordUniqueVisit()` once; renders a subtle monospace live pill (`● N unique visitor(s)`) with the brass accent dot; footer stays intact on error.
- [x] `App.jsx` — owns `trackState` (`open`/`ref`) with `openTrack`/`closeTrack`/`trackFromModal`; `TrackModal` mounted inside its own `<AnimatePresence>`.
- [x] `index.css` — added `.track-modal`, `.track-stepper`/`.track-step[data-state]` (+ ≤560px vertical flip), `.copy-btn`, `.modal__ref-row`, `.site-header__track`, `.contact__track`, `.site-footer__visitors` + `visitorPulse`; all transitions use `var(--ease-mech)`.
- [x] `.env.example` — documented `VITE_GAS_WEB_APP_URL`.
- [x] Re-ran `npm run build` — passes (exit 0); no diagnostics.

### 11. Private SuperAdmin console (`/#/admin`)
- [x] `src/services/api.js` — added passcode-gated `adminListRegistrations(passcode)` (GET `admin_list`, cache-busted), `adminUpdateRegistration(passcode, ref, updates)` and `adminDeleteRegistration(passcode, ref)` (POST via a shared `gasPost` using `text/plain` to dodge the Apps Script CORS preflight). Mock mode mirrors submissions into the Registrations row shape and stores admin edits in a local override layer (`sft_admin_overrides`) so the console is fully usable without a backend; the tracer reads the same overrides.
- [x] `src/components/admin/AdminDashboard.jsx` — login gate (passcode kept **only** in `sessionStorage` under `sft_admin_passcode`, validated by `adminListRegistrations`, cleared on tab close and on Lock); metrics strip (Total / Pending / Approved / Declined / Active+Completed); search + role chips + status select + cache-busting `Refresh`; sober data table (`referenceId`, `role`, `name`, `email`, `stackOrService`, `status`, `updatedAt`) with one-click `Approve` / `Decline` / `Edit` / `Delete`; accessible slide-over edit drawer (`role="dialog"`, Escape, scroll-lock, focus) that edits `status`, public `adminNotes`, and applicant fields, saving via `adminUpdateRegistration` and mirroring the server row back into local state.
- [x] `src/App.jsx` — `isAdminRoute()` matches `#admin` / `#/admin` (hash routing) and the `/admin` path, re-evaluated on `hashchange`/`popstate`; the console renders in isolation (no header/footer/modals). No admin link exists anywhere in the public UI.
- [x] `src/index.css` — appended the admin block (gate card, sticky top bar, metric cards, filter bar, data table + status pills + row-action buttons, edit drawer); all transitions use `var(--ease-mech)`.
- [x] Re-ran `npm run build` — passes (exit 0); no diagnostics; admin route renders clean in the preview.

### 12. Polish layer — splash, circular emblem, unstuck loading, toasts
- [x] `public/.gitkeep` — created the `public/` folder and documented the emblem asset path. Drop the circular logo at `public/sonitechforge-emblem.png`.
- [x] `src/components/ui/BrandEmblem.jsx` — renders the circular logo inside a strict circular mask (`border-radius: 50%`, `overflow: hidden`, `object-fit: cover`) so the artwork's white outer corners are clipped out; subtle `1px solid var(--border)` ring, brass ring + glow on hover; `onError` falls back to the geometric `LogoMark` (never a broken image).
- [x] `src/components/ui/SplashScreen.jsx` — branded entry shown on every main-app visit (never on `/#/admin` unless `?splash` is present). A glass panel (blurred, translucent, hairline border) houses the circular `BrandEmblem` + `SONITECHFORGE` mono label, ringed by two orbital hairline circles + a conic sweep. Ambient background (drifting brass glows, a slowly panning blueprint grid, and a vertical scan sweep) plus the rings are all **JS-driven via framer-motion**, so the motion is visible even when the OS requests reduced motion (which freezes only CSS animations). **Never sticks:** held for a 3000ms minimum, then dismisses on the earliest of `document.fonts.ready` / 1100ms read-delay, backed by a hard 4200ms force-dismiss; `clearTimeout` on cleanup; `Skip` button + `Escape` + backdrop click dismiss instantly.
- [x] `src/context/FeedbackContext.jsx` — `FeedbackProvider` exposing `runWithLoading(promiseOrFn, { label, timeoutMs = 12000 })`, `showToast(...)`, `dismissToast`, `toasts`, `loading`, `loadingLabel`. In-flight jobs live in a `Set` (active-job counter) released in `finally` (idempotent) so a rejected promise or slow GAS call can never freeze the loader; a per-call `Promise.race` timeout clears the overlay and fires a warning toast.
- [x] `src/components/ui/LoadingOverlay.jsx` — global blocking overlay driven by `loading`; only present while a job runs (`role="status"`, `aria-live`).
- [x] `src/components/ui/ToastStack.jsx` — fixed bottom-right (bottom-center ≤640px) `AnimatePresence` stack; `success`/`info`/`warning`/`error` variants plus status-toggle types (`APPROVED`→success, `DECLINED`→error, `UNDER_REVIEW`→info); auto-dismiss (3800ms) with pause-on-hover/focus, manual close, capped at 3 visible, `aria-live="polite"`; `--ease-mech` throughout.
- [x] Wired `runWithLoading` + toasts everywhere slow work happens — `RegistrationModal` (submit success/error), `TrackModal` (lookup error + refresh toast), `AdminDashboard` (sign-in, refresh, approve/decline, save, delete — status-toggle toasts), `Contact` (copy-email), `Header` (theme toggle) — via `useFeedback()`; every job is wrapped in `try/finally`.
- [x] `src/App.jsx` — wraps the whole tree in `<FeedbackProvider>`; mounts `<SplashScreen />` per visit, `<LoadingOverlay />` + `<ToastStack />` globally.
- [x] `src/index.css` — appended `.brand-emblem*`, `.splash*` (+ glass panel with `backdrop-filter`), the generic `.ambient*` layers (`.ambient__glow--a/b`, `.ambient__grid`, `.ambient__scan`, `.ambient--fixed`, `.ambient--site`), `.loading-overlay*`, `.toast-stack`/`.toast*` (+ `[data-variant]`), all through `var(--ease-mech)` and degrade under reduced-motion.
- [x] `src/components/layout/AmbientBackground.jsx` — the shared soft-motion backdrop (two drifting brass glows, a slowly panning blueprint grid, a vertical scan sweep), reused by the splash **and** the site. Motion is framer-motion (JS), so it survives reduced-motion. Its `ambient--fixed` form is `position: fixed; z-index: -1; pointer-events: none`, so it paints behind all content and never blocks clicks; the `ambient--site` variant dims it so text stays fully legible. Mounted for the public site in `App.jsx` (not on the admin console). Ambient CSS is now generic `.ambient*` classes.
- [x] Re-ran `npm run build` — passes (exit 0); no diagnostics.

### 13. Bespoke topic icon system
- [x] `src/components/ui/icons/index.jsx` — a bespoke hairline SVG set, one `currentColor` stroke glyph per section and topic (no fills/gradients, no third-party dependency, 24px grid) that matches the `LogoMark` architectural grammar. Section markers (about/process/services/developers/reviews/contact), About pillars (stealth/speed/quality), Process steps (scope/architect/build/launch), service tracks (fullstack/student/portfolio/promotion), hire steps (apply/vet/work), contact roles (client/developer), and the footer network glyph. Exposes a `topicIcons` registry + a `TopicGlyph({ name })` renderer (returns `null` for unknown keys).
- [x] `src/components/ui/TopicIcon.jsx` — the single icon slot used everywhere. Renders the bespoke SVG by default; if a topic supplies a Lordicon Lottie JSON path (`src`) it lazily upgrades to an animated `<lord-icon>` (hover trigger), falling back to the static glyph until the player loads or if it fails, so the slot is never empty. The heavy player (`@lordicon/element` + `@lordicon/web`) is **dynamically imported only when a `src` is present**, keeping it out of the main bundle (verified: main chunk 563 kB → 341 kB, with the 223 kB player split into its own chunk).
- [x] `src/data/siteContent.js` — registered an `icon` key on every section (`about`/`process`/`services`/`hireDevelopers`/`reviews`/`contact`), on `nav` items, on About `pillars`, Process `steps`, service `items`/`promos`, hire `steps`, contact `roles`, and footer `tracks`.
- [x] Wired `<TopicIcon>` into the markup — section eyebrows (About/HowWeWork/Services/HireDevelopers/Reviews/Contact), About pillars, process-card heads, service-card heads, promo-card meta, hire-step titles, contact role chips, `RegistrationModal` role tabs, and the footer Sections + Tracks link columns.
- [x] `src/index.css` — added the `.topic-icon` base (accent stroke, `flex: none`) plus per-surface integration (eyebrow/process/service/promo/hire/role/tab/footer alignment) and a hover rule that flips the glyph to `--hover-accent` when its card inverts to white; `.eyebrow` is now `inline-flex` so the label and glyph sit on one line.
- [x] Dependency: `@lordicon/element ^3.0.2` added (React-18 compatible). Free animated icons (Lottie JSON) drop into `public/icons/`; set the path on a topic's content entry to animate it.
- [x] Re-ran `npm run build` — passes (exit 0); no diagnostics; code-splitting confirmed.

### 14. Reviews spotlight carousel
- [x] `src/components/sections/Reviews.jsx` — rebuilt the static 3-column review grid into an auto-advancing spotlight carousel. The active testimonial sits crisp and full-size in the centre; the neighbouring cards wait either side, scaled back (`0.82`) and softly blurred (`blur(4px)`, `opacity 0.5`) with the active card stacked on top (opaque surface) for coverflow depth. Auto-advances every 4200ms and **pauses on hover / focus** over the section; clicking a side card or the prev/next arrows + dot tabs jumps to a testimonial; a mono `01 / 06` counter (`aria-live`) tracks position; `aria-roledescription="carousel"` with non-active cards `aria-hidden`. Shows up to **three in a pane** on wide screens and collapses to the centre card only below 980px (driven by `matchMedia`, not just CSS).
- [x] `src/index.css` — replaced the old `.reviews__grid`/`.review-card*` rules with the carousel block: `.reviews-stage` (grid-stacked overlapping slots with `overflow: hidden` so the blurred side cards are cleanly cut at the edges), `.rv-slot`, `.rv-card` (elevated `color-mix` surface + active accent border), and the `.reviews-controls`/`.reviews-nav`/`.reviews-dot`/`.reviews-counter` controls; dropped `.review-card` from the global hover-inversion group (the cards are no longer hover-invert surfaces). All motion runs through `framer-motion` with `[0.22, 1, 0.36, 1]`, so it plays regardless of `prefers-reduced-motion`.
- [x] Re-ran `npm run build` — passes (exit 0); no diagnostics.

### 15. Backend migration to Google Sheets + console-error fixes
- [x] `src/services/api.js` — dropped the abandoned Render/ASP.NET service from the module entirely (removed `API_BASE_URL`, the `ENDPOINTS` map, and the two `post()` helpers that built `…/api/inquiries/<role>` URLs — the source of the `onrender` CORS error). Submissions now route through the Apps Script Web App: `submit(role, storageKey, payload)` POSTs `action: "submit"` via `gasPost` (which already sends `text/plain;charset=utf-8` + `redirect: "follow"` to dodge the preflight); falls back to the local mock when no GAS URL is configured, else throws a clear "Backend not configured" error. The GAS URL resolves from `VITE_GAS_WEB_APP_URL`, with a fallback that accepts a `script.google.com` URL mistakenly placed in `VITE_API_BASE_URL`. Fixed the module's stale `export { …, API_BASE_URL, ENDPOINTS }` (now-undefined identifiers) to `export { USE_MOCK_API, GAS_URL }`.
- [x] `.env.example` — removed the misleading `VITE_API_BASE_URL=https://your-render-api.onrender.com` (the exact host in the CORS error); `VITE_GAS_WEB_APP_URL` is now documented as the single backend URL that drives submissions, tracking, the visitor counter, and the console.
- [x] `.env` — re-pointed to the live Apps Script `/exec` URL only (`VITE_USE_MOCK_API=false`), and fixed a leading-space typo in the value.
- [x] `src/index.css` — added `position: relative` to `html` to silence framer-motion's `useScroll({ target })` dev warning ("container has a non-static position"): the default scroll container is `documentElement`, which is static otherwise (the target `.tree-wrap` was already relative — the warning is about the scroll container, not the target).
- [x] `index.html` — added `<link rel="icon" type="image/png" href="/sonitechforge-emblem.png" />` so the browser stops requesting the missing `/favicon.ico` (404 cleared; reuses the existing emblem asset).
- [x] Re-ran `npm run build` — passes (exit 0, 1956 modules); fresh `dist/` assets emitted with new content hashes.

### 16. About section rebuild — identity panel + company channels + "Read more" popup
- [x] `src/data/siteContent.js` — extended the `about` object with `stackLabel`, `platforms` (the three **company** channels: Email / Fiverr / Upwork, each `{ id, brand, label, href, external }` — `brand` maps to a real logo), and `modal` (the popup copy: `kicker`, `title`, `intro`, four `facts`, `closing`).
- [x] `src/components/ui/icons/index.jsx` — added an `IconMail` hairline glyph (registered as `mail`); now superseded by the real brand marks, so it is unused but harmless.
- [x] `src/components/ui/icons/brandMarks.jsx` — **authentic brand marks** (Simple Icons path data, CC0 / brand-safe, tinted with each official colour) for Proton Mail / Fiverr / Upwork, rendered by a `BrandMark({ name, size })` component.
- [x] `src/components/ui/PlatformMark.jsx` — resolves a channel's `brand` key to the real logo (via `BrandMark`) so the panel + popup stay consistent with no third-party runtime dependency.
- [x] `src/components/ui/AboutModal.jsx` — the "Read more" popup. A **centred** accessible dialog (`modal-overlay--center`, `role="dialog"`, `aria-modal`, labelled, Escape to close, focus move, body scroll-lock) telling the fuller studio story (intro, operating facts grid, closing line) plus the company channels; entrance/exit via framer-motion.
- [x] `src/components/sections/About.jsx` — rebuilt as two panels: an **identity panel** (circular `BrandEmblem` + wordmark/tagline, the three animated clickable channel badges, and the working stack) beside the lead/body/pillars column with a `Read more` trigger that opens `AboutModal`. Channel badges are `motion.a` with a staggered `whileInView` entrance.
- [x] `src/index.css` — restyled the About grid (`minmax(0, 0.92fr) minmax(0, 1.08fr)`) and added the new blocks: `.about__identity`/`.about__brand*`, `.about__platforms`, `.plat` (**circular 56px brand-logo badge** — a hairline ring that turns brass with a soft glow + glyph scale on hover), `.about__stack*`, `.about__more`, and the full `.about-modal*` popup (head/facts grid/foot channels, single column ≤640px). All motion uses `var(--ease-mech)`.
- [x] Re-ran `npm run build` — passes (exit 0, 1958 modules); CSS grew to 49.35 kB (new About styles included).
- [x] **Fix — popup sat behind the sticky header.** `.tree-node` sets `isolation: isolate` (a stacking context), so the fixed `.modal-overlay` rendered *inside* the About node was trapped below the header (`z-index: 40`). `AboutModal` now renders through `createPortal(…, document.body)`, escaping the trap; redesigned the scrollbar (thin rounded thumb that turns brass on hover) globally via `::-webkit-scrollbar` + `scrollbar-color`.
- [x] **Channels now use real brand logos as circular badges.** Replaced the bespoke glyph/monogram marks with the *actual* Fiverr / Upwork / Proton Mail logos (`brandMarks.jsx`, Simple Icons path data tinted with each official colour). Each channel is a logo-only `56px` circle styled like the splash `BrandEmblem` (hairline ring → brass + glow on hover), with the accessible name kept on `aria-label`/`title`; the popup foot reuses the same badges. Removed the orphaned `.about-modal__link*` CSS. Re-ran the build — passes (exit 0, 1959 modules).

---

## In Progress

- (none)

---

## Flagged / Needs Decision

- [ ] **Brand name mismatch.** `PROJECT_BIBLE.md` + `siteContent.brand.name` say **SoniTechForge**; the build request said "SoniForgeTech". Currently data-driven to **SoniTechForge** — so the footer watermark/copyright render `SONITECHFORGE` / `SoniTechForge` (request used `SONIFORGETECH`). Confirm which spelling is canonical.
- [ ] **"Core Offerings (4 Tracks)"** heading in the Bible lists **5** tracks (A–E). Rename heading to "5 Tracks" or fold a track? (Carried over, not yet actioned.)
- [ ] **`/admin` path needs a host rewrite.** The console is reachable at `/#/admin` (or `#admin`) on any static host out of the box. The bare `/admin` path only works if the host rewrites it to `/index.html` (e.g. a Vercel `rewrites` rule); without it, `/admin` 404s. The hash form is the deploy-safe default.

---

## Backlog / Next Up

- [x] ~~ASP.NET Core Web API on Render~~ — **dropped.** Backend is the zero-cost Google Sheets + Apps Script Web App (`docs/BACKEND_GAS.md`), now wired into `api.js` (submissions, tracking, visitors, admin) via `VITE_GAS_WEB_APP_URL`.
- [ ] Content pass on all sections in `siteContent.js` (final copy, real services/reviews/process steps).
- [~] Responsive QA pass — layout rebuilt (fluid width/gutters, rail), but still needs a device/breakpoint sweep (header drawer, footer grid, modal on small screens).
- [~] Accessibility pass — modal now has dialog role/aria/Escape/focus/scroll-lock and `prefers-reduced-motion` is honoured; still needs a full landmark + focus-visible sweep.
- [ ] Deploy frontend to Vercel.
- [ ] Cross-browser check of `backdrop-filter` and `color-mix` fallbacks.

---

## File Map (source)

| Path | Role |
| --- | --- |
| `PROJECT_BIBLE.md` | Brand, design & architecture spec |
| `PROGRESS.md` | This status board |
| `vercel.json` | SPA catch-all rewrite (serves `index.html` for `/admin` and other paths) |
| `src/App.jsx` | Single-page flow + modal state |
| `src/index.css` | Global tokens + all styles |
| `src/data/siteContent.js` | All editable copy (single source) |
| `src/services/api.js` | Mock/live API contract |
| `src/components/layout/` | Header, Footer, TreeSpine, AmbientBackground |
| `src/components/sections/` | Hero, About, HowWeWork, Services, HireDevelopers, Reviews, Contact |
| `src/components/ui/` | Button, NodeCard, RegistrationModal, TrackModal, AboutModal, PlatformMark, LogoMark, BrandEmblem, SplashScreen, LoadingOverlay, ToastStack |
| `src/components/admin/` | AdminDashboard (private `/#/admin` console) |
| `src/context/` | FeedbackContext (global loading + toast orchestration) |
| `public/` | Static assets — drop `sonitechforge-emblem.png` here |

---

## Session Log

- **2026-12-18** — Created `PROJECT_BIBLE.md` (6 sections) and renamed brand to SoniTechForge.
- **2026-12-18** — Scaffolded React + Vite app: dependencies, folder structure, `api.js`, `.env.example`, fonts, CSS tokens.
- **2026-12-18** — Built core components: `LogoMark.jsx`, `Header.jsx`, `TreeSpine.jsx` (+ `TreeNode`); updated `index.css`, wired `App.jsx`/`siteContent.js`; verified production build.
- **2026-12-18** — Created this `PROGRESS.md` status board.
- **2026-12-18** — Built out all six sections (Hero, About, HowWeWork, Services, HireDevelopers, Reviews) with data-driven content, the `<TreeNode>` wrappers, and mechanical `[0.22,1,0.36,1]` hover/slide transitions; updated `siteContent.js`, `index.css`, and `App.jsx`; re-verified production build.
- **2026-12-18** — Responsive pass: widened the layout (`--maxw` 1120→1680, fluid `--gutter`/`--section-y`), made the tree-rail offset viewport-agnostic so it no longer leaves asymmetric side gaps, reduced hero padding fluidly, added `overflow-x` guard, and applied a unified "transition to white" hover across all cards/pills/links with the mechanical easing.
- **2026-12-18** — Added a bright/dark theme toggle: animated sliding sun/moon switch in the header, persisted to `localStorage` (`sft-theme`) with system-preference default, an inline no-flash script in `index.html`, and theme-aware hover tokens (inverts to white in dark, to carbon in bright).
- **2026-12-18** — Built the interactive intake & closing components: rebuilt `RegistrationModal.jsx` (3 role tabs, rich dynamic fields, inline validation, submitting spinner, referenceId confirmation + mailto fallback, a11y + scroll-lock), rebuilt `Contact.jsx` (copy-to-clipboard email, response-time tag, 3 role triggers), rebuilt `Footer.jsx` (hover watermark, 3-column link tree, status bar + Back to root), extended `siteContent.js`, added `disabled` to `Button.jsx`, assembled in `App.jsx` with `<AnimatePresence>`, and styled everything in `index.css`. Build passes; browser preview clean.
- **2026-12-18** — Authored `docs/BACKEND_GAS.md`: full zero-cost Google Sheets + Apps Script backend spec (3 tabs + exact headers, complete copy-pasteable `Code.gs` with `doGet`/`doPost`, `LockService`, passcode gating via Script Properties, public track whitelist, admin update/delete), plus deployment steps and a security model ensuring visitors cannot reach the admin side.
- **2026-12-18** — Added status tracking + live unique-visitor counter: created `TrackModal.jsx` (fresh `SFT-XXXX` lookup, `Refresh Status`, sober stepper with a declined branch, meta + `adminNotes`) and `trackApplication`/`recordUniqueVisit`/`getVisitorId` in `api.js` (mock fallback, never throws); wired Track triggers into the header, contact section, and the registration confirmation (now shows `referenceId` + copy + `Track This Application →` pre-fill); added the footer live visitor pill; documented `VITE_GAS_WEB_APP_URL`. Build passes (exit 0).
- **2026-12-18** — Built the private SuperAdmin console: `AdminDashboard.jsx` reachable only at `/#/admin` (hash routing) with a `sessionStorage` passcode gate, metrics strip, search/role/status filters + cache-busting Refresh, a sober data table with one-click Approve/Decline/Edit/Delete, and an accessible slide-over edit drawer (status + public `adminNotes` + applicant fields). Added `adminListRegistrations`/`adminUpdateRegistration`/`adminDeleteRegistration` (`gasPost`, `text/plain`) to `api.js` with a local override layer for backend-free demo; wired route detection in `App.jsx` (no admin link anywhere public); styled the console in `index.css`. Build passes (exit 0).
- **2026-12-18** — Added the polish layer: `FeedbackContext.jsx` (`runWithLoading` with an active-job `Set` + `Promise.race` timeout, released in `finally`), `LoadingOverlay.jsx`, `ToastStack.jsx` (4 variants + status toggles, pause-on-hover, cap 3, `aria-live`), `BrandEmblem.jsx` (strict circular mask + `LogoMark` fallback), and `SplashScreen.jsx` (branded entry with orbital rings + sweep, `document.fonts.ready`/1100ms race, hard 2200ms force-dismiss, Skip/Escape/backdrop, reduced-motion). Wired `runWithLoading` + toasts into `RegistrationModal`, `TrackModal`, `AdminDashboard`, `Contact`, and `Header`; wrapped `App.jsx` in `<FeedbackProvider>` and mounted the overlay/stack globally; created `public/` for the emblem; styled everything in `index.css` via `var(--ease-mech)`. Build passes (exit 0). Drop the circular logo at `public/sonitechforge-emblem.png`.
- **2026-12-18** — Made the splash actually animate (root cause: the OS had `prefers-reduced-motion` on, which froze the CSS rings). Hold time is now an unconditional 3000ms (force-dismiss 4200ms) and the splash was upgraded: a glass panel (`backdrop-filter`) housing the circular emblem + mono label, plus an ambient backdrop of drifting brass glows, a slowly panning blueprint grid, and a vertical scan sweep — all JS-driven (framer-motion) so they run even under reduced-motion. Extracted that backdrop into a shared `AmbientBackground.jsx` (generic `.ambient*` CSS) and mounted it full-viewport for the public site (`ambient--fixed`, `z-index: -1`, `pointer-events: none`, dimmed via `ambient--site`) so it sits behind all sections without affecting their visibility or clicks; not rendered on the admin console. Build passes (exit 0).
- **2026-12-18** — Fixed legibility regressions: (1) themed native form controls so the `<select>` option popup is readable (`color-scheme` per theme + explicit `option`/`optgroup` colours, `::placeholder`, and an `:-webkit-autofill` override that stops Chrome forcing a white field); (2) stopped hover styles from hiding their own labels — `.btn--ghost`, `.copy-btn`, and `.site-header__track` now invert as filled surfaces (`background: var(--hover-bg)` + `color: var(--hover-fg)` together) instead of painting text with the surface colour on a transparent background, and `.site-header__link:hover` resolves to `var(--fg)`; (3) brightened the ambient backdrop in Warm Paper (`[data-theme="paper"]` opacity overrides for glows/grid, incl. the site variant) so the page background actually reads instead of looking blank white. Build passes (exit 0).
- **2026-12-18** — Rebuilt the Reviews section as an auto-advancing **spotlight carousel**: the active testimonial is crisp and centred, neighbours wait either side softly blurred + scaled back, autoplay pauses on hover/focus, and it shows up to three in a pane (collapsing to the centre card below 980px). Replaced the old review-grid CSS with the carousel block and removed `.review-card` from the global hover-inversion group. Build passes (exit 0).
- **2026-12-18** — Tightened vertical rhythm (reduced `--section-y` to `clamp(44px, 5.5vw, 72px)`, section-head gap to 40px, and hero padding) so each section fits the viewport frame, and shortened the carousel cards (`min-height` 244→172px) with tighter internal spacing.
- **2026-12-18** — Migrated the backend off the dropped Render/.NET service to the zero-cost **Google Sheets + Apps Script** Web App and cleared the console errors the user hit: rewrote `api.js` to submit through `gasPost` (`action: "submit"`, `text/plain` + `redirect: follow`) with a mock fallback and no more `onrender` URLs (removed `API_BASE_URL`/`ENDPOINTS` and the stale export), cleaned `.env`/`.env.example` to a single `VITE_GAS_WEB_APP_URL`, added `html { position: relative }` to silence framer-motion's scroll-container warning, and added a PNG favicon link to clear the `/favicon.ico` 404. Build passes (exit 0, 1956 modules).
- **2026-12-18** — Rebuilt the About section: an identity panel (circular `BrandEmblem` + wordmark/tagline, three animated clickable **company** channel cards — Email / Fiverr / Upwork, and the working stack) beside the lead/body/pillars column. Added `PlatformMark.jsx` (bespoke glyph or typed monogram) and a centred, accessible `AboutModal.jsx` popup opened by a `Read more` trigger; extended `about` copy in `siteContent.js` (`platforms` + `modal`) and added `IconMail` to the icon set; styled the new markup in `index.css` (channel cards invert on hover with an accent bar + glyph/arrow nudge, `.about-modal*` popup). Build passes (exit 0, 1958 modules).
- **2026-12-18** — Fixed the About "Read more" popup sitting behind the sticky header: the `.tree-node { isolation: isolate }` stacking context trapped the fixed overlay, so `AboutModal` now renders via `createPortal(…, document.body)`. Also designed the global/app scrollbar (transparent track, thin rounded thumb that turns brass on hover) via `::-webkit-scrollbar` + `scrollbar-color`. Build passes (exit 0).
- **2026-12-18** — Swapped the About company channels to **real brand logos** as circular badges: added `brandMarks.jsx` (authentic Fiverr / Upwork / Proton Mail marks from Simple Icons, tinted with each official colour) and reduced `PlatformMark.jsx` to resolve a `brand` key to that logo. Each channel is now a logo-only 56px circle styled like the splash emblem (hairline ring → brass + glow + glyph scale on hover) with the name on `aria-label`/`title`; the popup foot reuses the same badges and the orphaned `.about-modal__link*` CSS was removed. Build passes (exit 0, 1959 modules).
- **2026-12-18** — Initialised git and pushed the project to `github.com/SoniForgeTech/SoniForgeTech` (`main`), and wired it to Vercel. Fixed the `/admin` 404 on Vercel: the app matches both the `#/admin` hash and the `/admin` path, but Vercel has no fallback for unknown paths, so it served its own 404. Added `vercel.json` with the SPA catch-all rewrite (`/(.*) → /index.html`) — Vercel checks the filesystem before rewrites, so real assets are served first and only unknown paths fall back to the app shell. (`#/admin` also works without any config.)
