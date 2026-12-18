import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, Info, X } from "lucide-react";
import { useFeedback } from "../../context/FeedbackContext";

const EASE = [0.22, 1, 0.36, 1];

/** Collapse the many toast types onto the four visual variants. */
const VARIANT = {
  success: "success",
  approved: "success",
  info: "info",
  under_review: "info",
  in_progress: "info",
  completed: "info",
  submitted: "info",
  warning: "warning",
  error: "error",
  declined: "error",
};

function resolveVariant(type) {
  return VARIANT[String(type).toLowerCase()] || "info";
}

function ToastIcon({ variant }) {
  if (variant === "success") return <Check size={15} />;
  if (variant === "error") return <X size={15} />;
  if (variant === "warning") return <AlertTriangle size={15} />;
  return <Info size={15} />;
}

function Toast({ toast, onDismiss }) {
  const variant = resolveVariant(toast.type);
  const remaining = useRef(toast.duration);
  const startedAt = useRef(0);
  const timer = useRef(null);

  const start = () => {
    startedAt.current = Date.now();
    timer.current = window.setTimeout(() => onDismiss(toast.id), remaining.current);
  };

  const pause = () => {
    if (timer.current) window.clearTimeout(timer.current);
    remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current));
  };

  const resume = () => {
    if (remaining.current > 0) start();
    else onDismiss(toast.id);
  };

  useEffect(() => {
    start();
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      className="toast"
      data-variant={variant}
      layout
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.28, ease: EASE }}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
      role="status"
    >
      <span className="toast__icon" aria-hidden="true">
        <ToastIcon variant={variant} />
      </span>
      <div className="toast__body">
        {toast.title && <span className="toast__title">{toast.title}</span>}
        {toast.message && <span className="toast__message">{toast.message}</span>}
      </div>
      <button
        className="toast__close"
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </motion.div>
  );
}

/**
 * ToastStack.jsx — fixed bottom-right notification stack (bottom-center on
 * mobile). Auto-dismisses, pauses on hover, supports manual close, and keeps at
 * most three visible (enforced by FeedbackContext).
 */
export default function ToastStack() {
  const { toasts, dismissToast } = useFeedback();

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}
