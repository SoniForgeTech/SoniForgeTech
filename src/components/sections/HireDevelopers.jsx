import Button from "../ui/Button";
import { siteContent } from "../../data/siteContent";
import TopicIcon from "../ui/TopicIcon";

/**
 * HireDevelopers.jsx — split section: the bench pitch and joining path on the
 * left, a panel of hoverable "open stacks" pills on the right.
 */
export default function HireDevelopers({ onJoin }) {
  const { hireDevelopers } = siteContent;

  return (
    <section id="developers" className="section">
      <div className="container">
        <div className="hire__grid">
          <div className="hire__intro">
            <span className="eyebrow mono">
              <TopicIcon name={hireDevelopers.icon} size={15} className="eyebrow__icon" />
              {hireDevelopers.index} — {hireDevelopers.eyebrow}
            </span>
            <h2 className="section-head__title">{hireDevelopers.title}</h2>
            <p className="section-head__sub">{hireDevelopers.lead}</p>

            <ol className="hire__steps">
              {hireDevelopers.steps.map((step) => (
                <li key={step.index} className="hire-step">
                  <span className="hire-step__index mono">{step.index}</span>
                  <div>
                    <h3 className="hire-step__title">
                      <TopicIcon name={step.icon} size={16} className="hire-step__icon" />
                      {step.title}
                    </h3>
                    <p className="hire-step__body">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="hire__cta">
              <Button variant="primary" onClick={onJoin}>
                {hireDevelopers.cta}
              </Button>
            </div>
          </div>

          <div className="stacks">
            <span className="stacks__label mono">{hireDevelopers.stacksLabel}</span>
            <div className="stacks__pills">
              {hireDevelopers.stacks.map((stack) => (
                <span key={stack} className="stack-pill mono">
                  {stack}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
