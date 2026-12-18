import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { siteContent } from "../../data/siteContent";
import TopicIcon from "./TopicIcon";
import BrandEmblem from "./BrandEmblem";
import PlatformMark from "./PlatformMark";

const EASE = [0.22, 1, 0.36, 1];

/**
 * AboutModal.jsx — the "Read more" popup. A centered, accessible dialog
 * (role=dialog, Escape to close, scroll-lock, focus management) that tells the
 * fuller studio story: an intro statement, the operating facts, and the
 * company channels.
 */
export default function AboutModal({ open, onClose }) {
  const { about, brand } = siteContent;
  const modal = about.modal;
  const panelRef = useRef(null);

  /* Scroll-lock + Escape to close while open. */
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  /* Move focus into the dialog on open. */
  useEffect(() => {
    if (open && panelRef.current) panelRef.current.focus();
  }, [open]);

  /* Portal to <body>: `.tree-node` sets `isolation: isolate`, which traps a
     fixed overlay inside the node's stacking context and lets the sticky
     header paint over it. Rendering at the body escapes that trap. */
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-overlay modal-overlay--center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
          onClick={onClose}
        >
          <motion.div
            className="about-modal"
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-modal-title"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.32, ease: EASE }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal__close about-modal__close"
              onClick={onClose}
              aria-label="Close"
              type="button"
            >
              <X size={18} />
            </button>

            <div className="about-modal__head">
              <BrandEmblem size={52} />
              <div className="about-modal__heading">
                <span className="about-modal__kicker mono">
                  {brand.name} · {modal.kicker}
                </span>
                <h2 className="about-modal__title" id="about-modal-title">
                  {modal.title}
                </h2>
              </div>
            </div>

            <p className="about-modal__intro">{modal.intro}</p>

            <div className="about-modal__facts">
              {modal.facts.map((fact) => (
                <div key={fact.label} className="about-modal__fact">
                  <span className="about-modal__fact-head mono">
                    <TopicIcon name={fact.icon} size={16} />
                    {fact.label}
                  </span>
                  <p className="about-modal__fact-body">{fact.body}</p>
                </div>
              ))}
            </div>

            <div className="about-modal__foot">
              <p className="about-modal__closing">{modal.closing}</p>
              <div className="about-modal__platforms">
                {about.platforms.map((platform) => (
                  <a
                    key={platform.id}
                    className="plat"
                    href={platform.href}
                    target={platform.external ? "_blank" : undefined}
                    rel={platform.external ? "noreferrer" : undefined}
                    aria-label={platform.label}
                    title={platform.handle || platform.label}
                  >
                    <PlatformMark platform={platform} size={24} />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
