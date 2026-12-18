/**
 * api.js
 * ---------------------------------------------------------------------------
 * Single entry point for all frontend submissions. The backend is a zero-cost
 * Google Sheets + Apps Script Web App (docs/BACKEND_GAS.md) — there is no
 * Render / .NET service. One `/exec` URL serves every action; the action rides
 * in the JSON body (POST) or the query string (GET), and requests are sent as
 * `text/plain` to dodge the Apps Script CORS preflight.
 *
 * Env (see .env.example):
 *   VITE_GAS_WEB_APP_URL — the Apps Script Web App `/exec` URL
 *   VITE_USE_MOCK_API    — "true" to simulate the network and persist locally
 *                          (only used when no GAS URL is configured)
 * ---------------------------------------------------------------------------
 */

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === "true";

/**
 * Zero-cost Google Apps Script Web App (docs/BACKEND_GAS.md). One URL serves
 * every action; the action is carried in the query (GET) or body (POST).
 * Sent as text/plain to avoid the Apps Script CORS preflight. Falls back to a
 * Google script URL mistakenly placed in VITE_API_BASE_URL.
 */
const RAW_GAS_URL =
  import.meta.env.VITE_GAS_WEB_APP_URL ||
  (/script\.google\.com/.test(import.meta.env.VITE_API_BASE_URL || "")
    ? import.meta.env.VITE_API_BASE_URL
    : "");
const GAS_URL = String(RAW_GAS_URL).replace(/\/+$/, "");
const VISITOR_ID_KEY = "sft_visitor_id";
const MOCK_VISITORS_KEY = "sft_mock_visitors";
const MOCK_OVERRIDES_KEY = "sft_admin_overrides";

/** localStorage buckets used while running in mock mode. */
const STORAGE_KEYS = {
  client: "sft_inquiries_client",
  student: "sft_inquiries_student",
  developer: "sft_developers",
};

/** The same buckets as [role, storageKey] pairs, for iteration. */
const MOCK_BUCKETS = [
  ["client", STORAGE_KEYS.client],
  ["student", STORAGE_KEYS.student],
  ["developer", STORAGE_KEYS.developer],
];

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const createReferenceId = () =>
  `SFT-${Math.floor(1000 + Math.random() * 9000)}`;

const persistLocally = (storageKey, record) => {
  try {
    const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
    existing.push(record);
    localStorage.setItem(storageKey, JSON.stringify(existing));
  } catch (error) {
    console.warn(`[api] Failed to persist ${storageKey} to localStorage`, error);
  }
};

/**
 * Shared transport for all three public forms. When the GAS Web App is
 * configured it POSTs `action: "submit"`; otherwise (dev / no backend) it
 * simulates latency and persists to localStorage.
 */
async function submit(role, storageKey, payload) {
  const body = { ...payload, role, action: "submit" };

  if (GAS_URL) {
    const data = await gasPost(body);
    if (!data || !data.success) {
      throw new Error((data && data.error) || "Submission failed.");
    }
    return data;
  }

  if (USE_MOCK_API) {
    await delay(500);
    const referenceId = createReferenceId();
    const createdAt = new Date().toISOString();
    persistLocally(storageKey, { ...body, referenceId, submittedAt: createdAt });
    return { success: true, referenceId, status: "SUBMITTED", createdAt };
  }

  throw new Error(
    "Backend not configured. Set VITE_GAS_WEB_APP_URL in .env (see docs/BACKEND_GAS.md)."
  );
}

/** Client inquiry → GAS action "submit" (role: client). */
export function submitClientInquiry(payload) {
  return submit("client", STORAGE_KEYS.client, payload);
}

/** Student project request → GAS action "submit" (role: student). */
export function submitStudentProject(payload) {
  return submit("student", STORAGE_KEYS.student, payload);
}

/** Developer application → GAS action "submit" (role: developer). */
export function submitDeveloperApplication(payload) {
  return submit("developer", STORAGE_KEYS.developer, payload);
}

/* ---------------------------------------------------------------------------
 * Status tracking & unique-visitor counter
 * ------------------------------------------------------------------------- */

/** Stable per-device visitor id (localStorage), created on first use. */
function getVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_ID_KEY);
    if (!id) {
      id = "v_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      localStorage.setItem(VISITOR_ID_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/** Best-effort mock lookup across the local submission buckets. */
function mockTrack(referenceId) {
  const overrides = readOverrides();
  for (const [role, key] of MOCK_BUCKETS) {
    let rows = [];
    try {
      rows = JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      rows = [];
    }
    const hit = rows.find(
      (row) => String(row.referenceId).toUpperCase() === referenceId
    );
    if (hit) {
      const override = overrides[hit.referenceId] || {};
      const createdAt = hit.submittedAt || hit.createdAt || new Date().toISOString();
      return {
        success: true,
        referenceId: hit.referenceId,
        role,
        status: override.status || hit.status || "SUBMITTED",
        adminNotes: override.adminNotes ?? hit.adminNotes ?? "",
        createdAt,
        updatedAt: override.updatedAt || hit.updatedAt || createdAt,
      };
    }
  }
  throw new Error("No application found for that reference id.");
}

/**
 * Public, read-only status lookup. Always fresh — no cache.
 * Throws with a human-readable message when the id is missing or unknown.
 */
export async function trackApplication(referenceId) {
  const ref = String(referenceId || "").trim().toUpperCase();
  if (!ref) throw new Error("Enter your SFT-XXXX reference id.");

  // No backend configured yet → fall back to the local mock buckets.
  if (!GAS_URL) return mockTrack(ref);

  const url = `${GAS_URL}?action=track&ref=${encodeURIComponent(ref)}&_=${Date.now()}`;
  const response = await fetch(url, { method: "GET", cache: "no-store", redirect: "follow" });
  if (!response.ok) throw new Error(`Lookup failed (status ${response.status}).`);

  const data = await response.json();
  if (!data || !data.success) {
    throw new Error((data && data.error) || "No application found for that reference id.");
  }
  return data;
}

/**
 * Register this device's visit (deduplicated per device) and return the running
 * unique-visitor count. Never throws — returns null when there is no backend.
 */
export async function recordUniqueVisit() {
  const visitorId = getVisitorId();

  if (!GAS_URL) {
    if (!USE_MOCK_API || !visitorId) return { totalUniqueVisitors: null };
    try {
      const ids = JSON.parse(localStorage.getItem(MOCK_VISITORS_KEY) || "[]");
      const set = new Set(Array.isArray(ids) ? ids : []);
      set.add(visitorId);
      localStorage.setItem(MOCK_VISITORS_KEY, JSON.stringify([...set]));
      return { totalUniqueVisitors: set.size };
    } catch {
      return { totalUniqueVisitors: null };
    }
  }

  try {
    const response = await fetch(GAS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "visit", visitorId }),
      redirect: "follow",
    });
    if (!response.ok) return { totalUniqueVisitors: null };
    const data = await response.json();
    return {
      totalUniqueVisitors:
        typeof data?.totalUniqueVisitors === "number"
          ? data.totalUniqueVisitors
          : null,
    };
  } catch {
    return { totalUniqueVisitors: null };
  }
}

export { USE_MOCK_API, GAS_URL };

/* ---------------------------------------------------------------------------
 * SuperAdmin console — passcode-gated actions (docs/BACKEND_GAS.md §3, §6).
 * The passcode is verified server-side and is never stored in this file. In
 * mock mode there is no server, so a local override layer lets the console run
 * offline against the same localStorage the public forms write to.
 * ------------------------------------------------------------------------- */

/** Applicant fields the console may edit (mirrors Code.gs handleAdminUpdate_). */
const EDITABLE_FIELDS = [
  "name",
  "stackOrService",
  "budgetOrRate",
  "deadlineOrAvail",
  "notes",
];

/** Local-only admin edits, keyed by referenceId (mock mode). */
function readOverrides() {
  try {
    return JSON.parse(localStorage.getItem(MOCK_OVERRIDES_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeOverrides(map) {
  try {
    localStorage.setItem(MOCK_OVERRIDES_KEY, JSON.stringify(map));
  } catch {
    /* ignore quota / privacy-mode errors */
  }
}

/** Map a stored mock submission onto the Registrations row shape (mirrors Code.gs). */
function toRegistrationRow(role, record, override = {}) {
  const createdAt = record.submittedAt || record.createdAt || new Date().toISOString();
  let primaryDetail = "";
  let stackOrService = "";
  let budgetOrRate = "";
  let deadlineOrAvail = "";
  let notes = "";

  if (role === "client") {
    primaryDetail = record.serviceType || "";
    stackOrService = record.timeline ? `Timeline: ${record.timeline}` : "";
    budgetOrRate = record.budget || "";
    notes = record.brief || "";
  } else if (role === "student") {
    primaryDetail = record.college || "";
    stackOrService = [record.projectType, record.stack].filter(Boolean).join(" · ");
    deadlineOrAvail = record.deadline || "";
    notes = record.notes || "";
  } else if (role === "developer") {
    primaryDetail = record.portfolio || "";
    stackOrService = record.stack || "";
    budgetOrRate = record.rate || "";
    deadlineOrAvail = record.availability || "";
    notes = [
      record.experience ? `Experience: ${record.experience} yrs` : "",
      record.note || "",
    ]
      .filter(Boolean)
      .join(" · ");
  }

  return {
    referenceId: record.referenceId,
    role,
    status: override.status || record.status || "SUBMITTED",
    name: "name" in override ? override.name : record.name || "",
    email: record.email || "",
    primaryDetail,
    stackOrService:
      "stackOrService" in override ? override.stackOrService : stackOrService,
    budgetOrRate: "budgetOrRate" in override ? override.budgetOrRate : budgetOrRate,
    deadlineOrAvail:
      "deadlineOrAvail" in override ? override.deadlineOrAvail : deadlineOrAvail,
    notes: "notes" in override ? override.notes : notes,
    adminNotes: override.adminNotes ?? record.adminNotes ?? "",
    createdAt,
    updatedAt: override.updatedAt || record.updatedAt || createdAt,
  };
}

/** All mock submissions as Registrations rows, newest first. */
function mockAdminRows() {
  const overrides = readOverrides();
  const rows = [];
  MOCK_BUCKETS.forEach(([role, key]) => {
    let records = [];
    try {
      records = JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      records = [];
    }
    records.forEach((record) =>
      rows.push(toRegistrationRow(role, record, overrides[record.referenceId] || {}))
    );
  });
  rows.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return rows;
}

/**
 * Admin: list every registration, newest first. The passcode is verified by the
 * server; a wrong/absent passcode is rejected and nothing is returned.
 */
export async function adminListRegistrations(passcode) {
  const code = String(passcode || "").trim();
  if (!code) throw new Error("Enter your SuperAdmin passcode.");

  if (!GAS_URL) {
    if (!USE_MOCK_API) {
      throw new Error(
        "Admin console needs VITE_GAS_WEB_APP_URL. See docs/BACKEND_GAS.md."
      );
    }
    // Mock mode: no server exists to verify against, so the local demo unlocks
    // on any passcode. The real gate is always the server-side check.
    await delay(500);
    const rows = mockAdminRows();
    return { success: true, count: rows.length, rows };
  }

  const url = `${GAS_URL}?action=admin_list&passcode=${encodeURIComponent(
    code
  )}&_=${Date.now()}`;
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`Request failed (status ${response.status}).`);

  const data = await response.json();
  if (!data || !data.success) {
    throw new Error((data && data.error) || "Unauthorized");
  }
  return data;
}

/**
 * Admin: update status / adminNotes / applicant fields. Resolves to the updated
 * row (the console mirrors the server response back into local state).
 */
export async function adminUpdateRegistration(passcode, referenceId, updates = {}) {
  const code = String(passcode || "").trim();
  const ref = String(referenceId || "").trim().toUpperCase();
  if (!ref) throw new Error("Missing reference id.");

  if (!GAS_URL) {
    if (!USE_MOCK_API) throw new Error("Admin console needs VITE_GAS_WEB_APP_URL.");
    await delay(350);
    const overrides = readOverrides();
    const next = { ...(overrides[ref] || {}), updatedAt: new Date().toISOString() };
    if (updates.status !== undefined) {
      next.status = String(updates.status).toUpperCase();
    }
    if (updates.adminNotes !== undefined) next.adminNotes = updates.adminNotes;
    EDITABLE_FIELDS.forEach((key) => {
      if (updates[key] !== undefined) next[key] = updates[key];
    });
    overrides[ref] = next;
    writeOverrides(overrides);

    const row = mockAdminRows().find((item) => item.referenceId === ref);
    if (!row) throw new Error("Not found");
    return { success: true, row };
  }

  const data = await gasPost({
    action: "admin_update",
    passcode: code,
    referenceId: ref,
    ...updates,
  });
  if (!data || !data.success) {
    throw new Error((data && data.error) || "Update failed");
  }
  return data;
}

/** Admin: delete a registration (and any local override for it, in mock mode). */
export async function adminDeleteRegistration(passcode, referenceId) {
  const code = String(passcode || "").trim();
  const ref = String(referenceId || "").trim().toUpperCase();
  if (!ref) throw new Error("Missing reference id.");

  if (!GAS_URL) {
    if (!USE_MOCK_API) throw new Error("Admin console needs VITE_GAS_WEB_APP_URL.");
    await delay(300);
    let removed = false;
    MOCK_BUCKETS.forEach(([, key]) => {
      let records = [];
      try {
        records = JSON.parse(localStorage.getItem(key) || "[]");
      } catch {
        records = [];
      }
      const next = records.filter(
        (record) => String(record.referenceId).toUpperCase() !== ref
      );
      if (next.length !== records.length) {
        removed = true;
        localStorage.setItem(key, JSON.stringify(next));
      }
    });
    if (!removed) throw new Error("Not found");
    const overrides = readOverrides();
    delete overrides[ref];
    writeOverrides(overrides);
    return { success: true, deleted: ref };
  }

  const data = await gasPost({
    action: "admin_delete",
    passcode: code,
    referenceId: ref,
  });
  if (!data || !data.success) {
    throw new Error((data && data.error) || "Delete failed");
  }
  return data;
}

/** POST to the Apps Script Web App (text/plain avoids the CORS preflight). */
async function gasPost(payload) {
  const response = await fetch(GAS_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`Request failed (status ${response.status}).`);
  return response.json();
}
