import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { siteContent } from "../../data/siteContent";
import TopicIcon from "../ui/TopicIcon";
import BrandEmblem from "../ui/BrandEmblem";
import PlatformMark from "../ui/PlatformMark";
import AboutModal from "../ui/AboutModal";

const EASE = [0.22, 1, 0.36, 1];

/**
 * About.jsx — studio identity panel (logo + company channels + working stack)
 * beside the eye-catching description and three pillars. A "Read more" control
 * opens a centered popup with the fuller story (see AboutModal).
 */
export default function About() {
  const { about, brand } = siteContent;
  const [open, setOpen] = useState(false);

  return (
    <section id="about" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow mono">
            <TopicIcon name={about.icon} size={15} className="eyebrow__icon" />
            {about.index} — {about.eyebrow}
          </span>
          <h2 className="section-head__title">{about.title}</h2>
        </div>

        <div className="about__grid">
          {/* Identity panel: logo + company channels + stack */}
          <div className="about__identity">
            <div className="about__brand">
              <BrandEmblem size={64} />
              <div className="about__brand-text">
                <span className="about__brand-name">{brand.name}</span>
                <span className="about__brand-tag mono">{brand.tagline}</span>
              </div>
            </div>

            <div className="about__platforms">
              {about.platforms.map((platform, i) => (
                <motion.a
                  key={platform.id}
                  className="plat"
                  href={platform.href}
                  target={platform.external ? "_blank" : undefined}
                  rel={platform.external ? "noreferrer" : undefined}
                  aria-label={platform.label}
                  title={platform.handle || platform.label}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: i * 0.07, ease: EASE }}
                >
                  <PlatformMark platform={platform} size={26} />
                </motion.a>
              ))}
            </div>

            <div className="about__stack">
              <span className="about__stack-label mono">{about.stackLabel}</span>
              <div className="stack">
                {about.stack.map((tech) => (
                  <span key={tech} className="stack__item">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Eye-catching description + pillars + Read more */}
          <div className="about__col">
            <p className="about__lead">{about.lead}</p>

            <div className="about__body">
              {about.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            <ul className="about__pillars">
              {about.pillars.map((pillar) => (
                <li key={pillar.label} className="pillar">
                  <span className="pillar__label mono">
                    <TopicIcon name={pillar.icon} size={15} className="pillar__icon" />
                    {pillar.label}
                  </span>
                  <span className="pillar__body">{pillar.body}</span>
                </li>
              ))}
            </ul>

            <button
              className="about__more"
              type="button"
              onClick={() => setOpen(true)}
            >
              Read more
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <AboutModal open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
