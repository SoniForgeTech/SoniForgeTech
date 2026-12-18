import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

/**
 * FeedbackContext.jsx — global loading + toast orchestration.
 *
 * Anti-hang guarantees: `runWithLoading` tracks every in-flight job in a Set
 * (an active-job counter) and always releases it in `finally`, so a rejected
 * promise or a stalled Google Apps Script call can never leave the blocking
 * overlay frozen. A per-call timeout fires a warning toast and clears the
 * overlay so the user can keep working (retry, or track by Reference ID).
 */
const FeedbackContext = createContext(null);

let toastSeq = 0;

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [activeJobs, setActiveJobs] = useState(0);
  const [loadingLabel, setLoadingLabel] = useState("");

  const jobIds = useRef(new Set());
  const userId = useRef(0);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  /** Push a toast. Older toasts beyond the newest three are dropped. */
  const showToast = useCallback(
    ({ type = "info", title = "", message = "", duration = 3800 } = {}) => {
      const id = `toast_${++toastSeq}`;
      setToasts((prev) => [...prev, { id, type, title, message, duration }].slice(-3));
      return id;
    },
    []
  );

  const beginJob = useCallback(() => {
    const id = ++userId.current;
    jobIds.current.add(id);
    setActiveJobs(jobIds.current.size);
    return id;
  }, []);

  const endJob = useCallback((id) => {
    if (jobIds.current.delete(id)) {
      setActiveJobs(jobIds.current.size);
    }
  }, []);

  /**
   * Run an async task behind the blocking overlay.
   * @param {Promise|Function} promiseOrFn
   * @param {{ label?: string, timeoutMs?: number }} options
   * @returns the task's resolved value (rejects on task error or timeout)
   */
  const runWithLoading = useCallback(
    async (promiseOrFn, { label = "Working…", timeoutMs = 12000 } = {}) => {
      setLoadingLabel(label);
      const id = beginJob();
      let timedOut = false;
      let timer;

      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => {
          timedOut = true;
          endJob(id); // release the overlay the instant we give up waiting
          reject(new Error("This is taking longer than usual."));
        }, timeoutMs);
      });

      try {
        const task =
          typeof promiseOrFn === "function" ? promiseOrFn() : promiseOrFn;
        return await Promise.race([Promise.resolve(task), timeout]);
      } catch (err) {
        if (timedOut) {
          showToast({
            type: "warning",
            title: "Taking longer than usual",
            message: "You can retry, or track your application by Reference ID.",
          });
        }
        throw err;
      } finally {
        clearTimeout(timer);
        endJob(id); // idempotent — safe even if the timeout already released it
      }
    },
    [beginJob, endJob, showToast]
  );

  const value = useMemo(
    () => ({
      runWithLoading,
      showToast,
      dismissToast,
      toasts,
      loading: activeJobs > 0,
      loadingLabel,
    }),
    [runWithLoading, showToast, dismissToast, toasts, activeJobs, loadingLabel]
  );

  return (
    <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error("useFeedback must be used within a FeedbackProvider");
  }
  return context;
}
