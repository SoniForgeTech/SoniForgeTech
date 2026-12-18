import { AnimatePresence, motion } from "framer-motion";
import { useFeedback } from "../../context/FeedbackContext";

const EASE = [0.22, 1, 0.36, 1];

/**
 * LoadingOverlay.jsx — the global blocking overlay driven by FeedbackContext.
 * It only appears while at least one `runWithLoading` job is in flight, and is
 * guaranteed to clear the moment that job settles — or times out.
 */
export default function LoadingOverlay() {
  const { loading, loadingLabel } = useFeedback();

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          className="loading-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
          role="status"
          aria-live="polite"
        >
          <div className="loading-overlay__card">
            <span className="spinner" aria-hidden="true" />
            <span className="loading-overlay__label">
              {loadingLabel || "Working…"}
            </span>
            <span className="loading-overlay__hint mono">do not refresh</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
