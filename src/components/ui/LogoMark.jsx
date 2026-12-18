/**
 * LogoMark.jsx — custom geometric monogram: an interlocked S/F node.
 * Sharp architectural strokes only — no gradients, no dupe letters.
 * Monochrome by default; the letter forms take a single accent stroke on hover
 * (see `.site-header__brand:hover .logo-mark__stroke` in index.css).
 * Crisp at 24px and 40px.
 */
export default function LogoMark({ size = 40 }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="SoniTechForge monogram"
    >
      {/* Hairline frame */}
      <rect className="logo-mark__frame" x="2.5" y="2.5" width="27" height="27" rx="1.5" />

      {/* F — stem + two arms */}
      <path className="logo-mark__stroke" d="M11.5 6.5 V25.5" />
      <path className="logo-mark__stroke" d="M11.5 7 H24" />
      <path className="logo-mark__stroke" d="M11.5 13.5 H19" />

      {/* S — interlocked across the F stem */}
      <path
        className="logo-mark__stroke"
        d="M24 10.5 H16 a2.75 2.75 0 0 0 0 5.5 H19.5 a2.75 2.75 0 0 1 0 5.5 H11.5"
      />
    </svg>
  );
}
