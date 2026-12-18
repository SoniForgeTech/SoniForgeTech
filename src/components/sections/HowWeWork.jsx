import { motion } from "framer-motion";
import { siteContent } from "../../data/siteContent";
import TopicIcon from "../ui/TopicIcon";

/** Precise mechanical easing — no bounces, ever. */
const EASE = [0.22, 1, 0.36, 1];

/**
 * HowWeWork.jsx — four connected, stepped tree cards. Each node steps down and
 * to the right of the last; hovering highlights the border and slides the card.
 */
export default function HowWeWork() {
  const { process } = siteContent;

  return (
    <section id="process" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow mono">
            <TopicIcon name={process.icon} size={15} className="eyebrow__icon" />
            {process.index} — {process.eyebrow}
          </span>
          <h2 className="section-head__title">{process.title}</h2>
          <p className="section-head__sub">{process.subhead}</p>
        </div>

        <ol className="process__row">
          {process.steps.map((step, i) => (
            <motion.li
              key={step.index}
              className="process-card"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, ease: EASE, delay: i * 0.08 }}
            >
              <div className="process-card__head">
                <span className="process-card__index mono">{step.index}</span>
                <TopicIcon name={step.icon} size={22} className="process-card__icon" />
              </div>
              <h3 className="process-card__title">{step.title}</h3>
              <p className="process-card__body">{step.body}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
