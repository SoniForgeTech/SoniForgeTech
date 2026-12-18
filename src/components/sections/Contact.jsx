import { useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";
import { siteContent } from "../../data/siteContent";
import { useFeedback } from "../../context/FeedbackContext";
import TopicIcon from "../ui/TopicIcon";

/**
 * Contact.jsx — direct contact node with copy-to-clipboard, a response-time
 * expectation tag, and quick triggers that open the modal on each role tab.
 */
export default function Contact({ onCta, onTrack }) {
  const { contact, brand } = siteContent;
  const { showToast } = useFeedback();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(brand.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      showToast({
        type: "success",
        title: "Email copied",
        message: brand.email,
      });
    } catch {
      /* Clipboard API unavailable — the mailto link still works. */
      showToast({
        type: "error",
        title: "Copy failed",
        message: `Copy manually: ${brand.email}`,
      });
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow mono">
            <TopicIcon name={contact.icon} size={15} className="eyebrow__icon" />
            {contact.index} — {contact.eyebrow}
          </span>
          <h2 className="section-head__title">{contact.title}</h2>
          <p className="section-head__sub">{contact.lead}</p>
        </div>

        <div className="contact__grid">
          <div className="contact__direct">
            <span className="mono contact__direct-label">
              {siteContent.footer.emailLabel}
            </span>
            <div className="contact__mail-row">
              <a className="contact__mail" href={`mailto:${brand.email}`}>
                {brand.email}
              </a>
              <button
                className="contact__copy"
                type="button"
                onClick={copyEmail}
                aria-label={copied ? contact.copiedLabel : contact.copyLabel}
                data-copied={copied}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? contact.copiedLabel : contact.copyLabel}</span>
              </button>
            </div>
            <span className="contact__response mono">
              <span className="contact__response-dot" aria-hidden="true" />
              {contact.responseTag}
            </span>
            <button
              className="contact__track mono"
              type="button"
              onClick={() => onTrack()}
            >
              Track an application
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="contact__roles">
            {contact.roles.map((role) => (
              <button
                key={role.id}
                className="role-chip"
                onClick={() => onCta(role.id)}
                type="button"
              >
                <span className="role-chip__icon" aria-hidden="true">
                  <TopicIcon name={role.icon} size={20} />
                </span>
                <span className="role-chip__text">
                  <span className="role-chip__label">{role.label}</span>
                  <br />
                  <span className="role-chip__blurb">{role.blurb}</span>
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
