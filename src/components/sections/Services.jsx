import Button from "../ui/Button";
import { siteContent } from "../../data/siteContent";
import TopicIcon from "../ui/TopicIcon";

/**
 * Services.jsx — a clean grid of the two core tracks, then two full-width
 * strips: the highlighted "Want a Portfolio?" callout and the growth add-on.
 */
export default function Services({ onCta }) {
  const { services } = siteContent;

  return (
    <section id="services" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow mono">
            <TopicIcon name={services.icon} size={15} className="eyebrow__icon" />
            {services.index} — {services.eyebrow}
          </span>
          <h2 className="section-head__title">{services.title}</h2>
          <p className="section-head__sub">{services.subhead}</p>
        </div>

        <div className="services__grid">
          {services.items.map((item) => (
            <article key={item.title} className="service-card">
              <div className="service-card__head">
                <TopicIcon name={item.icon} size={24} className="service-card__icon" />
                <span className="service-card__tag mono">{item.tag}</span>
              </div>
              <h3 className="service-card__title">{item.title}</h3>
              <p className="service-card__body">{item.body}</p>
            </article>
          ))}
        </div>

        <div className="services__promos">
          {services.promos.map((promo) => (
            <article
              key={promo.title}
              className={`promo-card ${promo.highlight ? "promo-card--highlight" : ""}`.trim()}
            >
              <div className="promo-card__content">
                <div className="promo-card__meta">
                  <TopicIcon name={promo.icon} size={18} className="promo-card__icon" />
                  <span className="promo-card__badge">{promo.badge}</span>
                  <span className="service-card__tag mono">{promo.tag}</span>
                </div>
                <h3 className="promo-card__title">{promo.title}</h3>
                <p className="promo-card__body">{promo.body}</p>
              </div>

              <div className="promo-card__actions">
                <Button
                  variant={promo.highlight ? "primary" : "ghost"}
                  onClick={() => onCta(promo.role)}
                >
                  {promo.ctaLabel}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
