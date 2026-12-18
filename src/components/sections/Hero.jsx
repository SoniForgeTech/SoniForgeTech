import { motion } from "framer-motion";
import Button from "../ui/Button";
import { siteContent } from "../../data/siteContent";

/** Precise mechanical easing — no bounces, ever. */
const EASE = [0.22, 1, 0.36, 1];

/**
 * Hero.jsx — sober, high-impact typography on the left; a minimalist
 * interactive blueprint card (core stack tags that shift on hover) on the right.
 */
export default function Hero({ onStartProject, onJoinDev }) {
  const { hero } = siteContent;

  return (
    <section id="hero" className="section hero">
      <div className="container">
        <div className="hero__grid">
          <div className="hero__intro">
            <span className="hero__status mono">
              <span className="hero__status-dot" aria-hidden="true" />
              {hero.statusTag}
            </span>

            <h1 className="hero__title">{hero.headline}</h1>
            <p className="hero__sub">{hero.subhead}</p>

            <div className="hero__actions">
              <Button variant="primary" onClick={onStartProject}>
                {hero.primaryCta}
              </Button>
              <Button variant="ghost" onClick={onJoinDev}>
                {hero.secondaryCta}
              </Button>
            </div>
          </div>

          <motion.aside
            className="blueprint"
            aria-label="Studio blueprint"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.12 }}
          >
            <div className="blueprint__bar">
              <span className="blueprint__dot" />
              <span className="blueprint__dot" />
              <span className="blueprint__dot" />
              <span className="blueprint__file mono">{hero.card.title}</span>
            </div>

            <div className="blueprint__body">
              {hero.card.lines.map((line) => (
                <span key={line} className="blueprint__line mono">
                  {line}
                </span>
              ))}
            </div>

            <div className="blueprint__stack">
              <span className="blueprint__stack-label mono">Core stack</span>
              <div className="blueprint__tags">
                {hero.card.stack.map((tag) => (
                  <span key={tag} className="blueprint__tag mono">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
