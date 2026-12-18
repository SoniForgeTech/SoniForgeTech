import { motion } from "framer-motion";

/**
 * AmbientBackground.jsx — the shared soft-motion backdrop (drifting brass
 * glows + a slowly panning blueprint grid + a vertical scan sweep).
 *
 * Used by the splash screen and as a full-viewport site backdrop. Every layer
 * is `pointer-events: none` and, in the fixed site variant, sits behind content
 * (negative z-index) so sections remain fully visible and clickable. Motion is
 * JS-driven (framer-motion), so it stays alive even under reduced-motion, which
 * only freezes CSS animations.
 */

/* Slow, looping, reversible drift — mechanical ease, never bouncy. */
const drift = (x, y, duration, delay = 0) => ({
  x: [0, x, 0],
  y: [0, y, 0],
  transition: {
    duration,
    delay,
    repeat: Infinity,
    repeatType: "loop",
    ease: [0.22, 1, 0.36, 1],
  },
});

export default function AmbientBackground({
  className = "",
  scanOpacity = 0.55,
}) {
  return (
    <div className={`ambient ${className}`.trim()} aria-hidden="true">
      <motion.span
        className="ambient__glow ambient__glow--a"
        animate={drift(56, -34, 12)}
      />
      <motion.span
        className="ambient__glow ambient__glow--b"
        animate={drift(-64, 40, 15, 0.6)}
      />
      <motion.span className="ambient__grid" animate={drift(-46, -46, 28)} />
      <motion.span
        className="ambient__scan"
        animate={{ y: ["-30%", "130%"], opacity: [0, scanOpacity, 0] }}
        transition={{
          duration: 3.6,
          repeat: Infinity,
          ease: [0.22, 1, 0.36, 1],
        }}
      />
    </div>
  );
}
