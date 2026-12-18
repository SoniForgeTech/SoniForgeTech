import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import BrandEmblem from "./BrandEmblem";
import AmbientBackground from "../layout/AmbientBackground";
import { siteContent } from "../../data/siteContent";

const EASE = [0.22, 1, 0.36, 1];

/* Timing (ms). The splash is always held for at least MIN_SHOW so it is
   genuinely seen, then dismissed on the earliest of fonts-ready / READ_DELAY.
   FORCE_DISMISS sits safely above MIN_SHOW as a never-stuck backstop. */
const MIN_SHOW = 3000;
const READ_DELAY = 1100;
const FORCE_DISMISS = 4200;

/**
 * SplashScreen.jsx — branded entry screen.
 *
 * Held for at least MIN_SHOW (3000ms) regardless of motion preferences, so the
 * mark is actually seen. A hard force-dismiss (above MIN_SHOW) backs it up so it
 * never gets stuck; `clearTimeout` runs on cleanup. A Skip control, Escape, and
 * a backdrop click all dismiss immediately.
 *
 * The ambient background motion (drifting glows, panning blueprint grid, scan
 * sweep) is JS-driven via framer-motion, so it stays alive even when the OS
 * requests reduced motion — which freezes only the CSS flourishes (rings/sweep).
 */
export default function SplashScreen() {
  const [visible, setVisible] = useState(true);

  const dismiss = useCallback(() => setVisible(false), []);

  useEffect(() => {
    let cancelled = false;
    const timers = [];
    const later = (ms) =>
      new Promise((resolve) => {
        timers.push(window.setTimeout(resolve, ms));
      });

    const fontsReady =
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready
        : Promise.resolve();

    /* Earliest of fonts-ready / read-delay, but never sooner than MIN_SHOW. */
    Promise.all([
      Promise.race([fontsReady, later(READ_DELAY)]),
      later(MIN_SHOW),
    ]).then(() => {
      if (!cancelled) dismiss();
    });

    /* Backstop: force dismissal no matter what (always above MIN_SHOW). */
    timers.push(window.setTimeout(dismiss, FORCE_DISMISS));

    const onKey = (event) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("keydown", onKey);
    };
  }, [dismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="splash"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          onClick={dismiss}
          role="dialog"
          aria-modal="true"
          aria-label="Loading SoniTechForge"
        >
          {/* Ambient background: drifting glows + panning blueprint grid + scan. */}
          <AmbientBackground />

          <div className="splash__stage">
            <div className="splash__panel">
              <div className="splash__emblem">
                <motion.span
                  className="splash__ring"
                  aria-hidden="true"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                />
                <motion.span
                  className="splash__ring splash__ring--outer"
                  aria-hidden="true"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
                <BrandEmblem size={104} />
                <motion.span
                  className="splash__sweep"
                  aria-hidden="true"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: "linear" }}
                />
              </div>
              <span className="mono splash__label">
                {siteContent.brand.name.toUpperCase()}
              </span>
            </div>
          </div>

          <button
            className="mono splash__skip"
            type="button"
            onClick={dismiss}
            aria-label="Skip intro"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
