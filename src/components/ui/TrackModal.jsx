import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Copy, RefreshCw, X } from "lucide-react";
import Button from "./Button";
import { siteContent } from "../../data/siteContent";
import { useFeedback } from "../../context/FeedbackContext";
import { trackApplication } from "../../services/api";

const EASE = [0.22, 1, 0.36, 1];

/* Ordered progress path; APPROVED / DECLINED share the third node. */
const STEPS = [
  { key: "SUBMITTED", label: "Submitted" },
  { key: "UNDER_REVIEW", label: "Under Review" },
  { key: "APPROVED", label: "Approved / Declined" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "COMPLETED", label: "Completed" },
];

/** Resolve a step's visual state from the current status. */
function stepState(index, status) {
  if (status === "DECLINED") {
    if (index <= 1) return "done";
    if (index === 2) return "declined";
    return "upcoming";
  }
  const current = STEPS.findIndex((step) => step.key === status);
  if (current === -1) return "upcoming";
  if (index < current) return "done";
  if (index === current) return "current";
  return "upcoming";
}

const roleLabel = (id) =>
  siteContent.contact.roles.find((role) => role.id === id)?.label || id;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

/**
 * TrackModal.jsx — centered modal that lets any applicant look up their
 * SFT-XXXX reference id and see a sober status stepper. Each lookup is fresh
 * (no cache) and a "Refresh Status" control re-runs it on demand.
 */
export default function TrackModal({ open, initialRef = "", onClose }) {
  const { runWithLoading, showToast } = useFeedback();
  const panelRef = useRef(null);
  const [ref, setRef] = useState(initialRef);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  /* `reason` distinguishes an explicit refresh (toasted) from a silent auto-run. */
  const lookup = async (value, reason = "check") => {
    setStatus("loading");
    setError("");
    try {
      const result = await runWithLoading(() => trackApplication(value), {
        label: "Looking up your application…",
      });
      setData(result);
      setStatus("ready");
      if (reason === "refresh") {
        showToast({
          type: "success",
          title: "Status refreshed",
          message: `${result.referenceId} · ${result.status}`,
        });
      }
    } catch (err) {
      setData(null);
      setError(err.message || "Lookup failed. Please try again.");
      setStatus("error");
      showToast({
        type: "error",
        title: "Lookup failed",
        message: err.message || "Check the reference id and try again.",
      });
    }
  };

  /* Reset on open; auto-look-up when a reference id is pre-filled. */
  useEffect(() => {
    if (!open) return;
    setRef(initialRef || "");
    setData(null);
    setError("");
    setCopied(false);
    if (initialRef) lookup(initialRef);
    else setStatus("idle");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialRef]);

  /* Scroll-lock + Escape to close. */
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

  /* Focus the field on open. */
  useEffect(() => {
    if (open && panelRef.current) {
      const field = panelRef.current.querySelector("input, button");
      if (field) field.focus();
    }
  }, [open]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (status === "loading") return;
    lookup(ref);
  };

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(data.referenceId);
    } catch {
      /* Clipboard unavailable — the id is still visible to copy manually. */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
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
            className="track-modal"
            ref={panelRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="track-title"
          >
            <div className="modal__header">
              <div>
                <h2 className="modal__title" id="track-title">
                  Track status
                </h2>
                <p className="modal__sub">
                  Enter your reference id to see where your application stands.
                </p>
              </div>
              <button
                className="modal__close"
                onClick={onClose}
                aria-label="Close"
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            <form className="track-modal__form" onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label className="field__label" htmlFor="track-ref">
                  Reference ID
                </label>
                <input
                  id="track-ref"
                  className="field__input"
                  type="text"
                  value={ref}
                  onChange={(event) => setRef(event.target.value)}
                  placeholder="SFT-1234"
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>
              <div className="modal__actions">
                <Button
                  variant="primary"
                  type="submit"
                  disabled={status === "loading"}
                >
                  {status === "loading" ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      Checking…
                    </>
                  ) : (
                    <>
                      Check Status
                      <ArrowRight size={16} />
                    </>
                  )}
                </Button>
                {data && (
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => lookup(ref, "refresh")}
                    disabled={status === "loading"}
                  >
                    <RefreshCw size={15} />
                    Refresh Status
                  </Button>
                )}
              </div>
            </form>

            {status === "error" && (
              <p className="modal__error" role="alert">
                {error}
              </p>
            )}

            {status === "ready" && data && (
              <div className="track-result">
                <div className="track-result__meta">
                  <div className="track-result__pair">
                    <span className="mono track-result__k">Reference</span>
                    <span className="track-result__inline">
                      <span className="track-result__v">{data.referenceId}</span>
                      <button
                        className="copy-btn"
                        type="button"
                        onClick={copyRef}
                        data-copied={copied}
                        aria-label="Copy reference id"
                      >
                        {copied ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copied ? "Copied" : "Copy"}</span>
                      </button>
                    </span>
                  </div>
                  <div className="track-result__pair">
                    <span className="mono track-result__k">Role</span>
                    <span className="track-result__v">
                      {roleLabel(data.role)}
                    </span>
                  </div>
                  <div className="track-result__pair">
                    <span className="mono track-result__k">Created</span>
                    <span className="track-result__v">
                      {formatDate(data.createdAt)}
                    </span>
                  </div>
                  <div className="track-result__pair">
                    <span className="mono track-result__k">Updated</span>
                    <span className="track-result__v">
                      {formatDate(data.updatedAt)}
                    </span>
                  </div>
                </div>

                <ol className="track-stepper">
                  {STEPS.map((step, index) => {
                    const state = stepState(index, data.status);
                    return (
                      <li
                        key={step.key}
                        className="track-step"
                        data-state={state}
                      >
                        <span className="track-step__dot" aria-hidden="true" />
                        <span className="track-step__label">{step.label}</span>
                      </li>
                    );
                  })}
                </ol>

                {data.adminNotes && (
                  <div className="track-result__notes">
                    <span className="mono track-result__k">Studio note</span>
                    <p>{data.adminNotes}</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
