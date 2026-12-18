/**
 * icons/index.jsx — bespoke hairline icon set, drawn on a 24px grid.
 * ---------------------------------------------------------------------------
 * Every glyph is a single `currentColor` stroke (no fills, no gradients, no
 * third-party dependency), so it reads as part of the studio's blueprint
 * language and stays crisp at 16–20px — see PROJECT_BIBLE.md §3.
 *
 * Add a new topic by dropping a component below and registering its key in
 * `topicIcons`. Sections/topics reference these by key from `siteContent.js`.
 */

const BASE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
  focusable: "false",
};

function G({ size = 18, strokeWidth = 1.5, className = "", children }) {
  return (
    <svg
      {...BASE}
      width={size}
      height={size}
      strokeWidth={strokeWidth}
      className={`topic-icon ${className}`.trim()}
    >
      {children}
    </svg>
  );
}

/* ---- Section markers ---- */
export const IconAbout = (p) => (
  <G {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M15.2 8.8 12.9 12.9 8.8 15.2 11.1 11.1z" />
  </G>
);

export const IconProcess = (p) => (
  <G {...p}>
    <rect x="9.5" y="3" width="5" height="4" rx="1" />
    <path d="M12 7v5" />
    <path d="M6 16v-4h12v4" />
    <rect x="3.5" y="16" width="5" height="4" rx="1" />
    <rect x="15.5" y="16" width="5" height="4" rx="1" />
  </G>
);

export const IconServices = (p) => (
  <G {...p}>
    <path d="M12 3 3 7.5 12 12l9-4.5z" />
    <path d="M3 12l9 4.5L21 12" />
    <path d="M3 16.5 12 21l9-4.5" />
  </G>
);

export const IconDevelopers = (p) => (
  <G {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M7 9l3 3-3 3" />
    <path d="M13 15h4" />
  </G>
);

export const IconReviews = (p) => (
  <G {...p}>
    <path d="M4 5h16v11H9l-5 4z" />
    <path d="M8 10h8" />
    <path d="M8 13h5" />
  </G>
);

export const IconContact = (p) => (
  <G {...p}>
    <circle cx="12" cy="12" r="1.6" />
    <path d="M8.5 8.5a5 5 0 0 0 0 7" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M6 6a9 9 0 0 0 0 12" />
    <path d="M18 6a9 9 0 0 1 0 12" />
  </G>
);

/* ---- About pillars ---- */
export const IconStealth = (p) => (
  <G {...p}>
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
    <circle cx="12" cy="12" r="2.6" />
    <path d="M4 4l16 16" />
  </G>
);

export const IconSpeed = (p) => (
  <G {...p}>
    <path d="M13 3 5 13h6l-1 8 8-10h-6z" />
  </G>
);

export const IconQuality = (p) => (
  <G {...p}>
    <path d="M12 3l7 3v5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z" />
    <path d="M9 12l2 2 4-4" />
  </G>
);

/* ---- Process steps ---- */
export const IconScope = (p) => (
  <G {...p}>
    <path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z" />
    <path d="M14 3v4h4" />
    <path d="M9 12h6" />
    <path d="M9 15h4" />
  </G>
);

export const IconArchitect = (p) => (
  <G {...p}>
    <circle cx="12" cy="4.5" r="1.5" />
    <path d="M11.3 5.9 6 20" />
    <path d="M12.7 5.9 18 20" />
    <path d="M7.6 15.4a6 6 0 0 0 8.8 0" />
  </G>
);

export const IconBuild = (p) => (
  <G {...p}>
    <path d="M4 6.5 5.6 8 8 5.5" />
    <path d="M4 12.5 5.6 14 8 11.5" />
    <path d="M4 18.5 5.6 20 8 17.5" />
    <path d="M11 6.5h9" />
    <path d="M11 12.5h9" />
    <path d="M11 18.5h6" />
  </G>
);

export const IconLaunch = (p) => (
  <G {...p}>
    <path d="M21 3 3 10.5l6.2 2.3L11.3 19z" />
    <path d="M21 3 9.2 12.8" />
  </G>
);

/* ---- Service tracks ---- */
export const IconFullstack = (p) => (
  <G {...p}>
    <rect x="3" y="4" width="18" height="6" rx="1.5" />
    <rect x="3" y="14" width="18" height="6" rx="1.5" />
    <path d="M7 7h0" />
    <path d="M7 17h0" />
  </G>
);

export const IconStudent = (p) => (
  <G {...p}>
    <path d="M12 4 2 9l10 5 10-5z" />
    <path d="M6 11v5c0 1.5 3 2.7 6 2.7s6-1.2 6-2.7v-5" />
    <path d="M22 9v5" />
  </G>
);

export const IconPortfolio = (p) => (
  <G {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 9h18" />
    <path d="M6 6.5h0" />
    <path d="M8.5 6.5h0" />
    <path d="M7 13h6" />
    <path d="M7 16h4" />
  </G>
);

export const IconPromotion = (p) => (
  <G {...p}>
    <path d="M4 4v16h16" />
    <path d="M7 14l3-3 3 2 5-6" />
    <circle cx="18" cy="7" r="1.2" />
  </G>
);

/* ---- Hire steps ---- */
export const IconApply = (p) => (
  <G {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.5 7l8.5 6 8.5-6" />
  </G>
);

export const IconVet = (p) => (
  <G {...p}>
    <circle cx="10" cy="8" r="3.5" />
    <path d="M4 20c0-3.3 2.7-6 6-6 1.2 0 2.3.4 3.3 1" />
    <path d="M15 17.5 16.8 19.3 20 16" />
  </G>
);

export const IconWork = (p) => (
  <G {...p}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
    <path d="M3 12h18" />
  </G>
);

/* ---- Contact roles ---- */
export const IconClient = (p) => (
  <G {...p}>
    <path d="M2 21h20" />
    <rect x="4" y="3" width="10" height="18" rx="1" />
    <path d="M14 9h6v12" />
    <path d="M7 7h1.5" />
    <path d="M7 11h1.5" />
    <path d="M7 15h1.5" />
    <path d="M17 13h0.5" />
    <path d="M17 17h0.5" />
  </G>
);

export const IconDeveloper = (p) => (
  <G {...p}>
    <path d="M9 8l-4 4 4 4" />
    <path d="M15 8l4 4-4 4" />
    <path d="M13.2 6 11 18" />
  </G>
);

/* ---- Talent network (footer) ---- */
export const IconNetwork = (p) => (
  <G {...p}>
    <circle cx="6" cy="7" r="2" />
    <circle cx="18" cy="7" r="2" />
    <circle cx="12" cy="18" r="2" />
    <path d="M8 7h8" />
    <path d="M7.5 8.6 10.8 16.2" />
    <path d="M16.5 8.6 13.2 16.2" />
  </G>
);

/* ---- Platform marks (About company channels) ---- */
export const IconMail = (p) => (
  <G {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.6 7.2 12 13l8.4-5.8" />
  </G>
);

export const topicIcons = {
  /* sections */
  about: IconAbout,
  process: IconProcess,
  services: IconServices,
  developers: IconDevelopers,
  reviews: IconReviews,
  contact: IconContact,
  /* about pillars */
  stealth: IconStealth,
  speed: IconSpeed,
  quality: IconQuality,
  /* process steps */
  scope: IconScope,
  architect: IconArchitect,
  build: IconBuild,
  launch: IconLaunch,
  /* service tracks */
  fullstack: IconFullstack,
  student: IconStudent,
  portfolio: IconPortfolio,
  promotion: IconPromotion,
  /* hire steps */
  apply: IconApply,
  vet: IconVet,
  work: IconWork,
  /* contact roles */
  client: IconClient,
  developer: IconDeveloper,
  /* footer */
  network: IconNetwork,
  /* platform marks */
  mail: IconMail,
};

/** Render a bespoke glyph by registry key. Returns null for an unknown key. */
export function TopicGlyph({ name, size = 18, className = "", strokeWidth = 1.5, ...rest }) {
  const Cmp = topicIcons[name];
  if (!Cmp) return null;
  return (
    <Cmp size={size} className={className} strokeWidth={strokeWidth} {...rest} />
  );
}
