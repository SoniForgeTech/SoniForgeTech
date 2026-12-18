import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import LogoMark from "../ui/LogoMark";
import Button from "../ui/Button";
import { siteContent } from "../../data/siteContent";
import { useFeedback } from "../../context/FeedbackContext";

/**
 * Header.jsx — innovative minimal sticky header.
 * Left: monogram + wordmark. Center: hairline scroll-progress line above a row
 * of compact monospace index links. Right: single "Start / Apply" CTA that opens
 * the registration drawer. Below 900px the nav collapses into a smooth drawer.
 */
export default function Header({ onCta, onTrack }) {
  const { brand, nav } = siteContent;
  const { showToast } = useFeedback();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "carbon";
    const saved = localStorage.getItem("sft-theme");
    if (saved) return saved;
    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "paper"
      : "carbon";
  });

  // Keep <html data-theme> and storage in sync with the chosen theme.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("sft-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "paper" ? "carbon" : "paper";
    setTheme(next);
    showToast({
      type: "info",
      title: next === "paper" ? "Warm Paper" : "Matte Carbon",
      message: "Theme updated.",
    });
  };

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 8);
  });

  const openCta = () => {
    setMenuOpen(false);
    onCta();
  };

  const openTrack = () => {
    setMenuOpen(false);
    onTrack();
  };

  return (
    <header
      className={`site-header ${scrolled ? "is-scrolled" : ""} ${
        menuOpen ? "is-open" : ""
      }`.trim()}
    >
      <div className="container site-header__inner">
        <a className="site-header__brand" href="#hero" onClick={() => setMenuOpen(false)}>
          <LogoMark size={26} />
          <span className="site-header__name">{brand.name}</span>
        </a>

        <nav className="site-header__nav" aria-label="Section index">
          <div className="site-header__links">
            {nav.map((item, i) => (
              <a key={item.id} className="site-header__link" href={`#${item.id}`}>
                <span className="mono site-header__idx">
                  {String(i + 1).padStart(2, "0")}.
                </span>
                <span className="site-header__label">{item.label}</span>
              </a>
            ))}
          </div>
          <div className="site-header__progress" aria-hidden="true">
            <motion.span
              className="site-header__progress-fill"
              style={{ scaleX: progress }}
            />
          </div>
        </nav>

        <div className="site-header__actions">
          <button
            className="theme-toggle"
            type="button"
            role="switch"
            aria-checked={theme === "paper"}
            aria-label="Toggle bright mode"
            title={
              theme === "paper" ? "Switch to dark mode" : "Switch to bright mode"
            }
            onClick={toggleTheme}
          >
            <span className="theme-toggle__icon theme-toggle__icon--sun">
              <Sun size={14} />
            </span>
            <span className="theme-toggle__icon theme-toggle__icon--moon">
              <Moon size={14} />
            </span>
            <span className="theme-toggle__knob" aria-hidden="true" />
          </button>

          <button
            className="site-header__track mono"
            type="button"
            onClick={openTrack}
          >
            <Search size={14} aria-hidden="true" />
            Track
          </button>

          <Button variant="primary" className="site-header__cta" onClick={openCta}>
            {brand.headerCta}
          </Button>
          <button
            className="site-header__menu-btn"
            type="button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            className="site-header__drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: "easeOut" }}
          >
            <div className="container site-header__drawer-inner">
              {nav.map((item, i) => (
                <a
                  key={item.id}
                  className="site-header__drawer-link"
                  href={`#${item.id}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="mono site-header__idx">
                    {String(i + 1).padStart(2, "0")}.
                  </span>
                  {item.label}
                </a>
              ))}
              <button
                className="site-header__drawer-link mono"
                type="button"
                onClick={openTrack}
              >
                <Search size={14} aria-hidden="true" />
                Track status
              </button>
              <Button variant="primary" onClick={openCta}>
                {brand.headerCta}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
