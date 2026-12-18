import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { siteContent } from "../../data/siteContent";
import TopicIcon from "../ui/TopicIcon";

const EASE = [0.22, 1, 0.36, 1];
const AUTOPLAY_MS = 4200;
const STEP = 58; // % of the (card-width) slot each neighbour is offset from the centre
const SIDES_QUERY = "(min-width: 980px)";

/** True on viewports wide enough to show the neighbouring, blurred cards. */
function useShowSides() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia(SIDES_QUERY);
    const sync = () => setShow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return show;
}

/**
 * Reviews.jsx — auto-advancing spotlight carousel. The active testimonial sits
 * crisp and full-size in the centre while the neighbours wait either side, softly
 * blurred and scaled back. Pauses on hover/focus over the section. Shows up to
 * three cards in a pane on wide screens, collapsing to the centre card only on
 * narrow ones.
 */
export default function Reviews() {
  const { reviews } = siteContent;
  const items = reviews.items;
  const n = items.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const showSides = useShowSides();

  useEffect(() => {
    if (paused || n <= 1) return undefined;
    const id = setInterval(() => setActive((a) => (a + 1) % n), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, n]);

  const go = (dir) => setActive((a) => (a + dir + n) % n);

  return (
    <section
      id="reviews"
      className="section"
      aria-roledescription="carousel"
      aria-label="Client reviews"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow mono">
            <TopicIcon name={reviews.icon} size={15} className="eyebrow__icon" />
            {reviews.index} — {reviews.eyebrow}
          </span>
          <h2 className="section-head__title">{reviews.title}</h2>
          <p className="section-head__sub">{reviews.subhead}</p>
        </div>

        <div className="reviews-stage">
          {items.map((review, i) => {
            let rel = i - active;
            if (rel > n / 2) rel -= n;
            if (rel < -n / 2) rel += n;
            const abs = Math.abs(rel);
            const isActive = rel === 0;
            const hidden = !showSides && !isActive;

            return (
              <motion.div
                key={review.author}
                className="rv-slot"
                style={{ zIndex: 10 - abs, pointerEvents: hidden ? "none" : "auto" }}
                initial={false}
                animate={{
                  x: `${rel * STEP}%`,
                  scale: isActive ? 1 : 0.84,
                  opacity: hidden ? 0 : isActive ? 1 : 0.55,
                  filter: isActive ? "blur(0px)" : "blur(3.5px)",
                }}
                transition={{ duration: 0.7, ease: EASE }}
                aria-hidden={!isActive}
                onClick={() => !isActive && setActive(i)}
              >
                <article className={`rv-card${isActive ? " is-active" : ""}`}>
                  <p className="rv-card__quote">&ldquo;{review.quote}&rdquo;</p>
                  <div className="rv-card__meta">
                    <span className="rv-card__initials mono">{review.author}</span>
                    <span className="rv-card__role">{review.role}</span>
                  </div>
                </article>
              </motion.div>
            );
          })}
        </div>

        <div className="reviews-controls">
          <button
            type="button"
            className="reviews-nav"
            onClick={() => go(-1)}
            aria-label="Previous review"
          >
            &larr;
          </button>

          <div
            className="reviews-dots"
            role="tablist"
            aria-label="Choose a review"
          >
            {items.map((review, i) => (
              <button
                key={review.author}
                type="button"
                role="tab"
                className={`reviews-dot${i === active ? " is-active" : ""}`}
                aria-selected={i === active}
                aria-label={`Review ${i + 1} of ${n}`}
                onClick={() => setActive(i)}
              />
            ))}
          </div>

          <span className="reviews-counter mono" aria-live="polite">
            {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>

          <button
            type="button"
            className="reviews-nav"
            onClick={() => go(1)}
            aria-label="Next review"
          >
            &rarr;
          </button>
        </div>
      </div>
    </section>
  );
}
