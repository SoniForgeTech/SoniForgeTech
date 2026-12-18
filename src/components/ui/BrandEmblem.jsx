import { useState } from "react";
import LogoMark from "./LogoMark";

/**
 * BrandEmblem.jsx — the studio's circular emblem image, clipped into a strict
 * circle so the artwork's white outer corners are removed entirely.
 *
 * Drop the asset at `public/sonitechforge-emblem.png`. If it is missing or
 * fails to load, we fall back to the geometric LogoMark — never a broken icon.
 */
export default function BrandEmblem({ size = 40, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    /* Fall back to the geometric monogram — an unclipped, always-valid mark. */
    return <LogoMark size={size} />;
  }

  return (
    <span
      className={`brand-emblem ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      <img
        className="brand-emblem__img"
        src="/sonitechforge-emblem.png"
        alt="SoniTechForge emblem"
        width={size}
        height={size}
        decoding="async"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
