import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Button from "../ui/Button";
import { siteContent } from "../../data/siteContent";
import { useFeedback } from "../../context/FeedbackContext";
import {
  adminDeleteRegistration,
  adminListRegistrations,
  adminUpdateRegistration,
} from "../../services/api";

const EASE = [0.22, 1, 0.36, 1];

/** Passcode lives ONLY in sessionStorage — cleared the moment the tab closes. */
const PASSCODE_KEY = "sft_admin_passcode";

const STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "DECLINED",
  "IN_PROGRESS",
  "COMPLETED",
];

const STATUS_LABEL = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  DECLINED: "Declined",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
};

const ROLE_FILTERS = [
  { id: "ALL", label: "All" },
  { id: "CLIENT", label: "Client" },
  { id: "STUDENT", label: "Student" },
  { id: "DEVELOPER", label: "Developer" },
];

/* Applicant fields the console may edit (mirrors adminUpdateRegistration). */
const EDIT_FIELDS = [
  { name: "name", label: "Name / Alias" },
  { name: "stackOrService", label: "Stack / Service" },
  { name: "budgetOrRate", label: "Budget / Rate" },
  { name: "deadlineOrAvail", label: "Deadline / Availability" },
  { name: "notes", label: "Applicant notes", type: "textarea" },
];

const roleLabel = (id) =>
  siteContent.contact.roles.find((role) => role.id === String(id).toLowerCase())
    ?.short || id;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

/* ---------------------------------------------------------------------- */
/* Login gate                                                             */
/* ---------------------------------------------------------------------- */

function AdminGate({ status, error, onSubmit }) {
  const [code, setCode] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (status === "checking") return;
    onSubmit(code);
  };

  return (
    <div className="admin admin--gate">
      <motion.div
        className="admin-gate"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
      >
        <span className="mono admin-gate__eyebrow">
          {siteContent.brand.name} · control
        </span>
        <h1 className="admin-gate__title">SuperAdmin</h1>
        <p className="admin-gate__sub">
          Restricted console. Enter your passcode to review submissions.
        </p>

        <form className="admin-gate__form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="admin-passcode">
              Passcode
            </label>
            <input
              id="admin-passcode"
              className="field__input"
              type="password"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              autoComplete="off"
              spellCheck="false"
              autoFocus
            />
          </div>

          {status === "error" && (
            <p className="modal__error" role="alert">
              {error}
            </p>
          )}

          <Button variant="primary" type="submit" disabled={status === "checking"}>
            {status === "checking" ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Verifying…
              </>
            ) : (
              <>
                Unlock console
                <ArrowRight size={16} />
              </>
            )}
          </Button>
        </form>

        <button
          className="mono admin-gate__back"
          type="button"
          onClick={() => {
            window.location.hash = "";
          }}
        >
          ← Back to site
        </button>
      </motion.div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Dashboard                                                              */
/* ---------------------------------------------------------------------- */

export default function AdminDashboard() {
  const { runWithLoading, showToast } = useFeedback();
  const [passcode, setPasscode] = useState("");
  const [authed, setAuthed] = useState(false);
  const [gateStatus, setGateStatus] = useState("idle"); // idle | checking | error
  const [gateError, setGateError] = useState("");

  const [rows, setRows] = useState([]);
  const [listStatus, setListStatus] = useState("idle"); // idle | loading | ready | error
  const [listError, setListError] = useState("");

  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  const [editRef, setEditRef] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | error
  const [saveError, setSaveError] = useState("");
  const drawerRef = useRef(null);

  const signIn = async (code, silent = false) => {
    setGateStatus("checking");
    setGateError("");
    try {
      const data = await runWithLoading(() => adminListRegistrations(code), {
        label: "Verifying passcode…",
      });
      setRows(data.rows || []);
      setPasscode(code);
      sessionStorage.setItem(PASSCODE_KEY, code);
      setAuthed(true);
      setGateStatus("idle");
      setListStatus("ready");
      if (!silent) {
        showToast({
          type: "success",
          title: "Console unlocked",
          message: `${(data.rows || []).length} submissions loaded.`,
        });
      }
    } catch (err) {
      sessionStorage.removeItem(PASSCODE_KEY);
      setGateError(err.message || "Sign-in failed.");
      setGateStatus("error");
      setAuthed(false);
      showToast({
        type: "error",
        title: "Sign-in failed",
        message: err.message || "Check your passcode and try again.",
      });
    }
  };

  /* Re-validate a stored passcode once on mount (session = current tab only). */
  useEffect(() => {
    const saved = sessionStorage.getItem(PASSCODE_KEY);
    if (saved) signIn(saved, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = () => {
    sessionStorage.removeItem(PASSCODE_KEY);
    setPasscode("");
    setRows([]);
    setAuthed(false);
    setGateStatus("idle");
    setGateError("");
    setEditRef(null);
  };

  /* Fresh list — cache-busted, bypasses any cached response. */
  const refresh = async () => {
    if (!passcode) return;
    setListStatus("loading");
    setListError("");
    try {
      const data = await runWithLoading(
        () => adminListRegistrations(passcode),
        { label: "Refreshing submissions…" }
      );
      setRows(data.rows || []);
      setListStatus("ready");
      showToast({
        type: "success",
        title: "Refreshed",
        message: `${(data.rows || []).length} submissions loaded.`,
      });
    } catch (err) {
      setListError(err.message || "Could not refresh.");
      setListStatus("error");
      showToast({
        type: "error",
        title: "Refresh failed",
        message: err.message || "Could not refresh submissions.",
      });
    }
  };

  const replaceRow = (row) =>
    setRows((prev) =>
      prev.map((item) => (item.referenceId === row.referenceId ? row : item))
    );

  const quickStatus = async (referenceId, status) => {
    setListError("");
    try {
      const data = await runWithLoading(
        () => adminUpdateRegistration(passcode, referenceId, { status }),
        { label: status === "APPROVED" ? "Approving…" : "Declining…" }
      );
      replaceRow(data.row);
      showToast({
        type: data.row.status,
        title: `${referenceId} set to ${STATUS_LABEL[data.row.status] || data.row.status}`,
        message: "The applicant's tracker is updated.",
      });
    } catch (err) {
      setListError(err.message || "Update failed.");
      showToast({
        type: "error",
        title: "Update failed",
        message: err.message || "Could not update the submission.",
      });
    }
  };

  const removeRow = async (referenceId) => {
    if (!window.confirm(`Delete ${referenceId}? This cannot be undone.`)) return;
    setListError("");
    try {
      await runWithLoading(
        () => adminDeleteRegistration(passcode, referenceId),
        { label: "Deleting submission…" }
      );
      setRows((prev) => prev.filter((item) => item.referenceId !== referenceId));
      showToast({
        type: "success",
        title: "Deleted",
        message: `${referenceId} has been removed.`,
      });
    } catch (err) {
      setListError(err.message || "Delete failed.");
      showToast({
        type: "error",
        title: "Delete failed",
        message: err.message || "Could not delete the submission.",
      });
    }
  };

  const openEdit = (row) => {
    setEditRef(row.referenceId);
    setSaveStatus("idle");
    setSaveError("");
    setDraft({
      status: row.status,
      adminNotes: row.adminNotes || "",
      name: row.name || "",
      stackOrService: row.stackOrService || "",
      budgetOrRate: row.budgetOrRate || "",
      deadlineOrAvail: row.deadlineOrAvail || "",
      notes: row.notes || "",
    });
  };

  const closeEdit = () => {
    setEditRef(null);
    setSaveStatus("idle");
    setSaveError("");
  };

  const saveEdit = async () => {
    const referenceId = editRef;
    setSaveStatus("saving");
    setSaveError("");
    try {
      const data = await runWithLoading(
        () => adminUpdateRegistration(passcode, referenceId, draft),
        { label: "Saving changes…" }
      );
      replaceRow(data.row);
      setEditRef(null);
      setSaveStatus("idle");
      showToast({
        type: data.row.status,
        title: `${referenceId} saved`,
        message: `Status is now ${STATUS_LABEL[data.row.status] || data.row.status}.`,
      });
    } catch (err) {
      setSaveError(err.message || "Save failed.");
      setSaveStatus("error");
      showToast({
        type: "error",
        title: "Save failed",
        message: err.message || "Could not save changes.",
      });
    }
  };

  /* Drawer: lock background scroll + close on Escape. */
  useEffect(() => {
    if (!editRef) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") closeEdit();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editRef]);

  /* Move focus into the drawer on open. */
  useEffect(() => {
    if (editRef && drawerRef.current) {
      const field = drawerRef.current.querySelector("select, input, textarea");
      (field || drawerRef.current).focus();
    }
  }, [editRef]);

  const metrics = useMemo(() => {
    const count = (set) => rows.filter((row) => set.includes(row.status)).length;
    return {
      total: rows.length,
      pending: count(["SUBMITTED", "UNDER_REVIEW"]),
      approved: count(["APPROVED"]),
      declined: count(["DECLINED"]),
      active: count(["IN_PROGRESS", "COMPLETED"]),
    };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (roleFilter !== "ALL" && String(row.role).toUpperCase() !== roleFilter) {
        return false;
      }
      if (statusFilter !== "ALL" && row.status !== statusFilter) return false;
      if (!q) return true;
      return [row.referenceId, row.name, row.email, row.stackOrService]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [rows, roleFilter, statusFilter, query]);

  if (!authed) {
    return <AdminGate status={gateStatus} error={gateError} onSubmit={signIn} />;
  }

  const metricCards = [
    { key: "total", label: "Total submissions", value: metrics.total },
    { key: "pending", label: "Pending", value: metrics.pending },
    { key: "approved", label: "Approved", value: metrics.approved },
    { key: "declined", label: "Declined", value: metrics.declined },
    { key: "active", label: "Active / completed", value: metrics.active },
  ];

  return (
    <div className="admin">
      <header className="admin__topbar">
        <div className="container admin__topbar-inner">
          <div className="admin__brand">
            <span className="mono admin__brand-eyebrow">control</span>
            <span className="admin__brand-name">
              {siteContent.brand.name} · SuperAdmin
            </span>
          </div>
          <div className="admin__topbar-actions">
            <button
              className="mono admin__ghost"
              type="button"
              onClick={() => {
                window.location.hash = "";
              }}
            >
              View site
            </button>
            <button className="mono admin__ghost" type="button" onClick={signOut}>
              <LogOut size={14} aria-hidden="true" />
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="container admin__main">
        <section className="admin-metrics" aria-label="Summary">
          {metricCards.map((metric) => (
            <div className="admin-metric" key={metric.key}>
              <span className="mono admin-metric__label">{metric.label}</span>
              <span className="admin-metric__value">{metric.value}</span>
            </div>
          ))}
        </section>

        <section className="admin-filters" aria-label="Search and filter">
          <div className="admin-search">
            <Search size={15} aria-hidden="true" />
            <input
              className="admin-search__input"
              type="search"
              placeholder="Search id, name, email, stack…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search submissions"
            />
          </div>

          <div className="admin-filters__group" role="group" aria-label="Role">
            {ROLE_FILTERS.map((filter) => (
              <button
                key={filter.id}
                className="mono admin-chip"
                data-active={roleFilter === filter.id}
                type="button"
                onClick={() => setRoleFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <select
            className="field__input admin-filters__status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="ALL">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </select>

          <button
            className="mono admin__ghost"
            type="button"
            onClick={refresh}
            disabled={listStatus === "loading"}
          >
            <RefreshCw
              size={14}
              className={listStatus === "loading" ? "is-spinning" : undefined}
              aria-hidden="true"
            />
            Refresh
          </button>
        </section>

        {listError && (
          <p className="modal__error" role="alert">
            {listError}
          </p>
        )}

        <section className="admin-table-wrap" aria-label="Submissions">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Reference</th>
                <th scope="col">Role</th>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Stack / Service</th>
                <th scope="col">Status</th>
                <th scope="col">Updated</th>
                <th scope="col" aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.referenceId}>
                  <td className="mono admin-table__ref">{row.referenceId}</td>
                  <td>{roleLabel(row.role)}</td>
                  <td>{row.name || "—"}</td>
                  <td className="admin-table__email">{row.email || "—"}</td>
                  <td className="admin-table__stack">{row.stackOrService || "—"}</td>
                  <td>
                    <span className="mono admin-status" data-status={row.status}>
                      {STATUS_LABEL[row.status] || row.status}
                    </span>
                  </td>
                  <td className="mono admin-table__date">
                    {formatDate(row.updatedAt)}
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        className="admin-act"
                        data-kind="approve"
                        type="button"
                        title="Approve"
                        aria-label={`Approve ${row.referenceId}`}
                        onClick={() => quickStatus(row.referenceId, "APPROVED")}
                      >
                        <Check size={14} aria-hidden="true" />
                      </button>
                      <button
                        className="admin-act"
                        data-kind="decline"
                        type="button"
                        title="Decline"
                        aria-label={`Decline ${row.referenceId}`}
                        onClick={() => quickStatus(row.referenceId, "DECLINED")}
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                      <button
                        className="admin-act"
                        data-kind="edit"
                        type="button"
                        title="Edit / Notes"
                        aria-label={`Edit ${row.referenceId}`}
                        onClick={() => openEdit(row)}
                      >
                        <Pencil size={14} aria-hidden="true" />
                      </button>
                      <button
                        className="admin-act"
                        data-kind="delete"
                        type="button"
                        title="Delete"
                        aria-label={`Delete ${row.referenceId}`}
                        onClick={() => removeRow(row.referenceId)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="mono admin-empty">No submissions match the current filters.</p>
          )}
        </section>
      </main>

      <AnimatePresence>
        {editRef && draft && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            onClick={closeEdit}
          >
            <motion.aside
              className="modal admin-drawer"
              ref={drawerRef}
              tabIndex={-1}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", ease: EASE, duration: 0.35 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-drawer-title"
            >
              <div className="modal__header">
                <div>
                  <h2 className="modal__title" id="admin-drawer-title">
                    Edit submission
                  </h2>
                  <p className="modal__sub mono">{editRef}</p>
                </div>
                <button
                  className="modal__close"
                  onClick={closeEdit}
                  aria-label="Close"
                  type="button"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="admin-drawer__body">
                <div className="field">
                  <label className="field__label" htmlFor="admin-status">
                    Status
                  </label>
                  <select
                    id="admin-status"
                    className="field__input"
                    value={draft.status}
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, status: event.target.value }))
                    }
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABEL[status]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="admin-notes">
                    Admin note (visible to the applicant)
                  </label>
                  <textarea
                    id="admin-notes"
                    className="field__input"
                    value={draft.adminNotes}
                    placeholder="Approved — reach out on ProtonMail with your repo link"
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, adminNotes: event.target.value }))
                    }
                  />
                </div>

                <div className="admin-drawer__grid">
                  {EDIT_FIELDS.map((field) => (
                    <div className="field" key={field.name}>
                      <label
                        className="field__label"
                        htmlFor={`admin-${field.name}`}
                      >
                        {field.label}
                      </label>
                      {field.type === "textarea" ? (
                        <textarea
                          id={`admin-${field.name}`}
                          className="field__input"
                          value={draft[field.name]}
                          onChange={(event) =>
                            setDraft((prev) => ({
                              ...prev,
                              [field.name]: event.target.value,
                            }))
                          }
                        />
                      ) : (
                        <input
                          id={`admin-${field.name}`}
                          className="field__input"
                          type="text"
                          value={draft[field.name]}
                          onChange={(event) =>
                            setDraft((prev) => ({
                              ...prev,
                              [field.name]: event.target.value,
                            }))
                          }
                        />
                      )}
                    </div>
                  ))}
                </div>

                {saveStatus === "error" && (
                  <p className="modal__error" role="alert">
                    {saveError}
                  </p>
                )}
              </div>

              <div className="modal__actions admin-drawer__actions">
                <Button
                  variant="primary"
                  onClick={saveEdit}
                  disabled={saveStatus === "saving"}
                >
                  {saveStatus === "saving" ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      Saving…
                    </>
                  ) : (
                    <>
                      Save changes
                      <Check size={16} />
                    </>
                  )}
                </Button>
                <Button variant="ghost" onClick={closeEdit}>
                  Cancel
                </Button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
