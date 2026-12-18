import { useEffect, useState } from "react";
import { TopicGlyph } from "./icons";

let loader;

/**
 * Lazily register the <lord-icon> custom element the first time one is needed,
 * so the (heavy) Lottie player stays out of the main bundle — it is only
 * fetched when a topic actually supplies an animated `src`. `motion: "always"`
 * keeps animations running even under OS reduced-motion, matching the studio's
 * decorative motion (see PROJECT_BIBLE.md §3).
 */
function ensureLordicon() {
  if (!loader) {
    loader = import("@lordicon/element").then(({ defineElement }) => {
      defineElement({ motion: "always" });
    });
  }
  return loader;
}

/**
 * TopicIcon.jsx — one icon slot for every section/topic.
 *
 * Base layer: a bespoke hairline SVG glyph from `icons/index.jsx` (always
 * available, zero dependency, on-brand).
 * Enhancement: if a Lordicon Lottie JSON path is supplied (`src`), the slot
 * upgrades to the animated `<lord-icon>` element and plays it on hover. Drop
 * free icons (JSON) in `public/icons/`, then set the path on the topic's
 * content entry — no component change needed. Until the player loads (or if it
 * fails), the static glyph is shown, so the slot is never empty.
 */
export default function TopicIcon({
  name,
  src,
  size = 18,
  className = "",
  trigger = "hover",
  strokeWidth = 1.5,
  ...rest
}) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    if (!src) return undefined;
    let active = true;
    ensureLordicon()
      .then(() => {
        if (active) setAnimated(true);
      })
      .catch(() => {
        /* Player unavailable — stay on the static glyph. */
      });
    return () => {
      active = false;
    };
  }, [src]);

  if (src && animated) {
    return (
      <lord-icon
        src={src}
        trigger={trigger}
        className={`topic-icon topic-icon--animated ${className}`.trim()}
        style={{ width: size, height: size }}
        aria-hidden="true"
        {...rest}
      />
    );
  }

  return (
    <TopicGlyph
      name={name}
      size={size}
      className={className}
      strokeWidth={strokeWidth}
      {...rest}
    />
  );
}
