import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { siteContent } from "../../data/siteContent";
import { recordUniqueVisit } from "../../services/api";
import TopicIcon from "../ui/TopicIcon";

/**
 * Footer.jsx — giant subtle watermark typography (hover to lift opacity), a
 * clean 3-column link tree (Sections / Tracks / Direct Email), and a bottom
 * status bar with the copyright, a live unique-visitor pill, and a
 * "Back to root" smooth-scroll control.
 */
export default function Footer() {
  const { brand, nav, footer } = siteContent;
  const year = new Date().getFullYear();
  const [visitors, setVisitors] = useState(null);

  /* Register this device's visit once per page load (deduped by visitor id). */
  useEffect(() => {
    let active = true;
    recordUniqueVisit()
      .then((result) => {
        if (active && typeof result?.totalUniqueVisitors === "number") {
          setVisitors(result.totalUniqueVisitors);
        }
      })
      .catch(() => {
        /* Offline / backend not configured — stay silent, never break. */
      });
    return () => {
      active = false;
    };
  }, []);

  const backToRoot = () =>
    window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <nav className="site-footer__col" aria-label={footer.sectionsLabel}>
            <span className="mono site-footer__col-label">
              {footer.sectionsLabel}
            </span>
            <ul className="site-footer__links">
              {nav.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>
                    <TopicIcon
                      name={item.icon}
                      size={15}
                      className="site-footer__link-icon"
                    />
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="site-footer__col" aria-label={footer.tracksLabel}>
            <span className="mono site-footer__col-label">
              {footer.tracksLabel}
            </span>
            <ul className="site-footer__links">
              {footer.tracks.map((track) => (
                <li key={track.label}>
                  <a href={track.href}>
                    <TopicIcon
                      name={track.icon}
                      size={15}
                      className="site-footer__link-icon"
                    />
                    {track.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer__col">
            <span className="mono site-footer__col-label">
              {footer.emailLabel}
            </span>
            <a className="site-footer__mail" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
            <p className="site-footer__tagline">{brand.tagline}</p>
          </div>
        </div>
      </div>

      <div className="container">
        <div
          className="site-footer__watermark"
          aria-hidden="true"
          tabIndex={-1}
        >
          {brand.name}
        </div>
      </div>

      <div className="site-footer__status">
        <div className="container site-footer__status-inner">
          <p className="mono site-footer__legal">
            © {year} {brand.name}. {footer.copyright}
          </p>
          {visitors !== null && (
            <span className="site-footer__visitors mono">
              <span className="site-footer__visitors-dot" aria-hidden="true" />
              {visitors} unique {visitors === 1 ? "visitor" : "visitors"}
            </span>
          )}
          <button
            className="site-footer__top-btn mono"
            type="button"
            onClick={backToRoot}
          >
            {footer.backToRoot}
            <ArrowUp size={14} aria-hidden="true" />
          </button>
        </div>
        <p className="container site-footer__note mono">{footer.legalNote}</p>
      </div>
    </footer>
  );
}
