import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Copy, X } from "lucide-react";
import Button from "./Button";
import TopicIcon from "./TopicIcon";
import { siteContent } from "../../data/siteContent";
import { useFeedback } from "../../context/FeedbackContext";
import {
  submitClientInquiry,
  submitStudentProject,
  submitDeveloperApplication,
} from "../../services/api";

/** Maps each role tab to its future REST call (src/services/api.js). */
const SUBMITTERS = {
  client: submitClientInquiry,
  student: submitStudentProject,
  developer: submitDeveloperApplication,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^https?:\/\/[^\s.]+\.[^\s]+$/i;

const emptyForm = (fields) =>
  fields.reduce((acc, field) => ({ ...acc, [field.name]: "" }), {});

/** Inline field validation — returns an error string, or "" when valid. */
function validateField(field, rawValue) {
  const value = String(rawValue ?? "").trim();
  if (!value) return field.required ? `${field.label} is required.` : "";
  if (field.type === "email" && !EMAIL_RE.test(value))
    return "Enter a valid email address.";
  if (field.type === "url" && !URL_RE.test(value))
    return "Enter a full URL (include https://).";
  if (field.type === "number") {
    const n = Number(value);
    if (Number.isNaN(n)) return "Enter a number.";
    if (field.min != null && n < field.min) return `Minimum is ${field.min}.`;
    if (field.max != null && n > field.max) return `Maximum is ${field.max}.`;
  }
  return "";
}

const validateAll = (fields, form) =>
  fields.reduce((acc, field) => {
    const error = validateField(field, form[field.name]);
    if (error) acc[field.name] = error;
    return acc;
  }, {});

/**
 * RegistrationModal.jsx — accessible right-side slide-over drawer.
 * Three role tabs (Client / Student / Developer) driven by siteContent, dynamic
 * per-role fields with inline validation, a submitting spinner, and a crisp
 * confirmation screen showing the generated referenceId plus an email fallback.
 */
export default function RegistrationModal({ role, onClose, onTrack }) {
  const { contact, brand } = siteContent;
  const { runWithLoading, showToast } = useFeedback();
  const open = Boolean(role);
  const panelRef = useRef(null);

  const [activeRole, setActiveRole] = useState(role || "client");
  const [form, setForm] = useState(() =>
    emptyForm(contact.fields[role || "client"])
  );
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [referenceId, setReferenceId] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const fields = contact.fields[activeRole];

  /* Reset everything each time the drawer opens for a role. */
  useEffect(() => {
    if (!role) return;
    setActiveRole(role);
    setForm(emptyForm(contact.fields[role]));
    setErrors({});
    setStatus("idle");
    setReferenceId("");
    setError("");
    setCopied(false);
  }, [role, contact.fields]);

  /* Lock background scroll + close on Escape while open. */
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  /* Move focus into the dialog on open. */
  useEffect(() => {
    if (open && panelRef.current) {
      const first = panelRef.current.querySelector(
        "input, select, textarea, button"
      );
      (first || panelRef.current).focus();
    }
  }, [open, activeRole]);

  const selectRole = (nextRole) => {
    setActiveRole(nextRole);
    setForm(emptyForm(contact.fields[nextRole]));
    setErrors({});
    setStatus("idle");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateAll(fields, form);
    if (Object.keys(found).length) {
      setErrors(found);
      panelRef.current
        ?.querySelector(`[name="${Object.keys(found)[0]}"]`)
        ?.focus();
      return;
    }
    setStatus("submitting");
    setError("");
    try {
      const result = await runWithLoading(
        () => SUBMITTERS[activeRole]({ role: activeRole, ...form }),
        { label: "Submitting your application…" }
      );
      setReferenceId(result.referenceId);
      setStatus("success");
      showToast({
        type: "success",
        title: "Submission received",
        message: `Your reference is ${result.referenceId}.`,
      });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setStatus("error");
      showToast({
        type: "error",
        title: "Submission failed",
        message: err.message || "Please try again in a moment.",
      });
    }
  };

  const copyReferenceId = async () => {
    try {
      await navigator.clipboard.writeText(referenceId);
    } catch {
      /* Clipboard unavailable — the id is still visible to copy manually. */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const renderField = (field) => {
    const invalid = Boolean(errors[field.name]);
    const describedBy = invalid ? `${field.name}-error` : undefined;
    const common = {
      name: field.name,
      id: field.name,
      value: form[field.name] || "",
      onChange: handleChange,
      "aria-invalid": invalid || undefined,
      "aria-describedby": describedBy,
    };

    if (field.type === "select") {
      return (
        <select {...common} className="field__input" required={field.required}>
          <option value="" disabled>
            Select…
          </option>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    }

    if (field.type === "textarea") {
      return (
        <textarea
          {...common}
          className="field__input"
          placeholder={field.placeholder}
          required={field.required}
        />
      );
    }

    return (
      <input
        {...common}
        className="field__input"
        type={field.type}
        placeholder={field.placeholder}
        min={field.min}
        max={field.max}
        required={field.required}
      />
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
        >
          <motion.div
            className="modal"
            ref={panelRef}
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.35 }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reg-title"
          >
            <div className="modal__header">
              <div>
                <h2 className="modal__title" id="reg-title">
                  Open a channel
                </h2>
                <p className="modal__sub">
                  Choose your role — we route it to the right node.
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

            {status === "success" ? (
              <div className="modal__success">
                <span className="modal__success-mark" aria-hidden="true">
                  <Check size={18} />
                </span>
                <span className="mono">Submission received</span>
                <div className="modal__ref-row">
                  <span className="modal__ref">{referenceId}</span>
                  <button
                    className="copy-btn"
                    type="button"
                    onClick={copyReferenceId}
                    data-copied={copied}
                    aria-label="Copy reference id"
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <p className="modal__sub">{contact.successNote}</p>
                <p className="modal__sub">
                  {contact.successFallback}{" "}
                  <a className="modal__mail" href={`mailto:${brand.email}`}>
                    {brand.email}
                  </a>
                </p>
                <div className="modal__actions">
                  <Button variant="primary" onClick={() => onTrack(referenceId)}>
                    Track This Application
                    <ArrowRight size={16} />
                  </Button>
                  <Button variant="ghost" onClick={onClose}>
                    Close
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="modal__tabs" role="tablist" aria-label="Role">
                  {contact.roles.map((item) => (
                    <button
                      key={item.id}
                      className="modal__tab"
                      data-active={item.id === activeRole}
                      onClick={() => selectRole(item.id)}
                      type="button"
                      role="tab"
                      aria-selected={item.id === activeRole}
                    >
                      <TopicIcon
                        name={item.icon}
                        size={18}
                        className="modal__tab-icon"
                      />
                      {item.label}
                    </button>
                  ))}
                </div>

                <form className="modal__form" onSubmit={handleSubmit} noValidate>
                  {fields.map((field) => (
                    <div className="field" key={field.name}>
                      <label className="field__label" htmlFor={field.name}>
                        {field.label}
                        {field.required ? " *" : ""}
                      </label>
                      {renderField(field)}
                      {errors[field.name] && (
                        <span
                          className="field__error"
                          id={`${field.name}-error`}
                          role="alert"
                        >
                          {errors[field.name]}
                        </span>
                      )}
                    </div>
                  ))}

                  {status === "error" && (
                    <p className="modal__error" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="modal__actions">
                    <Button
                      variant="primary"
                      type="submit"
                      disabled={status === "submitting"}
                    >
                      {status === "submitting" ? (
                        <>
                          <span className="spinner" aria-hidden="true" />
                          Sending…
                        </>
                      ) : (
                        <>
                          {contact.submitLabel}
                          <ArrowRight size={16} />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
