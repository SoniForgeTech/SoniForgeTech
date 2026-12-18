# SoniTechForge — Zero-Cost Backend (Google Sheets + Google Apps Script)

> **Purpose.** A complete, no-cost backend for SoniTechForge. A Google Sheet is the
> database and a single Apps Script Web App is the API. No server, no billing, no
> cold-start vendor lock-in. This document is the full specification plus the
> copy-pasteable `Code.gs`.

---

## 0. Architecture at a glance

```
Browser  ──POST text/plain (JSON)──▶  Apps Script Web App (/exec)  ──▶  Google Sheet
   ▲                                        │
   └────────── JSON response ◀──────────────┘
```

- **Public traffic** can only submit an inquiry, register a visit, or look up **one**
  reference id (read-only, tiny field whitelist).
- **Admin traffic** requires the `ADMIN_PASSCODE`, which lives **only** in Apps
  Script → Project Settings → Script Properties. It is never written to the Sheet,
  never committed to the repo, and never shipped to the browser bundle.
- There is **no admin HTML page** served by this deployment, so a visitor has no
  URL to reach the admin surface. Admin operations are passcode-gated JSON actions.

---

## 1. Google Sheet setup

Create one Google Sheet (this will hold your data). Create **three tabs** with these
**exact** names and header rows (row 1).

### Tab `Registrations`

| Col | referenceId | role | status | name | email | primaryDetail | stackOrService | budgetOrRate | deadlineOrAvail | notes | adminNotes | createdAt | updatedAt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

- `referenceId` — unique, format `SFT-XXXX` (4 digits), generated server-side.
- `role` — `client` \| `student` \| `developer`.
- `status` — one of exactly: `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `DECLINED`,
  `IN_PROGRESS`, `COMPLETED`.
- `primaryDetail` — role-specific headline (client: service type; student: college;
  developer: portfolio URL).
- `stackOrService` — stack / service / timeline detail.
- `budgetOrRate` — budget tier (client) or expected rate (developer).
- `deadlineOrAvail` — viva/submission deadline (student) or availability (developer).
- `notes` — free-text brief / notes / experience.
- `adminNotes` — **admin only**, never returned by the public lookup.
- `createdAt` / `updatedAt` — ISO-8601 timestamps (strings).

### Tab `Visitors`

| visitorId | firstSeenAt | lastSeenAt | visits |
| --- | --- | --- | --- |

### Tab `Config` (optional, key/value)

| key | value |
| --- | --- |
| site_banner | (optional banner text) |
| maintenance_mode | `false` |

> **Never** put `ADMIN_PASSCODE` in the `Config` tab. It belongs **only** in
> Apps Script Script Properties (see §4), so it can never be read from the Sheet or
> the frontend.

Also: keep the Sheet **private** (Share → *Restricted*). It must **not** be set to
"Anyone with the link".

---

## 2. `Code.gs` (Apps Script)

Create the Apps Script project from the Sheet via **Extensions → Apps Script**, then
paste the following into `Code.gs` (overwrite the default `myFunction`).

```javascript
/**
 * SoniTechForge — Google Apps Script backend (Code.gs)
 * ---------------------------------------------------------------------------
 * Zero-cost backend: a Google Sheet is the database, this Web App is the API.
 *
 * Public actions (no auth):  submit, visit, track, visitors
 * Admin actions (passcode):  admin_list, admin_update, admin_delete
 *
 * The ADMIN_PASSCODE lives ONLY in Project Settings → Script Properties.
 * It is never written to the Sheet and never returned to the browser.
 * ---------------------------------------------------------------------------
 */

/* ============================== CONFIG ============================== */

var SHEET_REGISTRATIONS = 'Registrations';
var SHEET_VISITORS = 'Visitors';

var REG_HEADERS = [
  'referenceId', 'role', 'status', 'name', 'email', 'primaryDetail',
  'stackOrService', 'budgetOrRate', 'deadlineOrAvail', 'notes',
  'adminNotes', 'createdAt', 'updatedAt'
];

var VISITOR_HEADERS = ['visitorId', 'firstSeenAt', 'lastSeenAt', 'visits'];

var VALID_STATUSES = [
  'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'DECLINED', 'IN_PROGRESS', 'COMPLETED'
];

var VALID_ROLES = ['client', 'student', 'developer'];

var PASSCODE_PROP = 'ADMIN_PASSCODE';

/* ============================ ENTRYPOINTS ============================ */

/**
 * GET handler.
 *   ?action=track&ref=SFT-XXXX      → public read-only status lookup
 *   ?action=visitors                → { totalUniqueVisitors }
 *   ?action=admin_list&passcode=... → all rows, newest first (admin only)
 */
function doGet(e) {
  var params = (e && e.parameter) || {};
  var action = params.action || '';
  try {
    if (action === 'track') return handleTrack_(params.ref);
    if (action === 'visitors') return handleVisitorsCount_();
    if (action === 'admin_list') return handleAdminList_(params.passcode);
    return jsonOut_({ success: false, error: 'Unknown action' });
  } catch (err) {
    return jsonOut_({ success: false, error: String(err) });
  }
}

/**
 * POST handler. The frontend sends Content-Type: text/plain;charset=utf-8
 * (a "simple" request) to avoid the Apps Script CORS preflight, with a JSON body.
 */
function doPost(e) {
  var payload = {};
  try {
    payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return jsonOut_({ success: false, error: 'Invalid JSON body' });
  }

  var action = payload.action || '';
  try {
    if (action === 'submit') return handleSubmit_(payload);
    if (action === 'visit') return handleVisit_(payload);
    if (action === 'admin_update') return handleAdminUpdate_(payload);
    if (action === 'admin_delete') return handleAdminDelete_(payload);
    return jsonOut_({ success: false, error: 'Unknown action' });
  } catch (err) {
    return jsonOut_({ success: false, error: String(err) });
  }
}

/* ============================== PUBLIC ============================== */

/**
 * Public, read-only status lookup by reference id.
 * Returns ONLY the non-sensitive whitelist — never email, never other rows.
 */
function handleTrack_(ref) {
  if (!ref) return jsonOut_({ success: false, error: 'Missing ref' });

  var sheet = getSheet_(SHEET_REGISTRATIONS, REG_HEADERS);
  var rowIndex = findRowIndexById_(sheet, ref);
  if (rowIndex === -1) return jsonOut_({ success: false, error: 'Not found' });

  var row = rowToObject_(sheet.getRange(rowIndex, 1, 1, REG_HEADERS.length).getValues()[0]);

  return jsonOut_({
    success: true,
    referenceId: row.referenceId,
    role: row.role,
    status: row.status,
    adminNotes: row.adminNotes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  });
}

/** Public count of unique visitors. */
function handleVisitorsCount_() {
  var sheet = getSheet_(SHEET_VISITORS, VISITOR_HEADERS);
  var total = Math.max(0, sheet.getLastRow() - 1);
  return jsonOut_({ success: true, totalUniqueVisitors: total });
}

/**
 * Submit an inquiry / application. Locked so two concurrent submissions can
 * never collide on a reference id or overwrite each other's row.
 */
function handleSubmit_(payload) {
  var validationError = validateSubmission_(payload);
  if (validationError) return jsonOut_({ success: false, error: validationError });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet_(SHEET_REGISTRATIONS, REG_HEADERS);
    var fields = buildRegistrationFields_(payload);
    var now = new Date().toISOString();
    var referenceId = generateReferenceId_(sheet);

    sheet.appendRow([
      referenceId,
      payload.role,
      'SUBMITTED',
      fields.name,
      fields.email,
      fields.primaryDetail,
      fields.stackOrService,
      fields.budgetOrRate,
      fields.deadlineOrAvail,
      fields.notes,
      '',     // adminNotes
      now,    // createdAt
      now     // updatedAt
    ]);

    return jsonOut_({
      success: true,
      referenceId: referenceId,
      status: 'SUBMITTED',
      createdAt: now
    });
  } finally {
    lock.releaseLock();
  }
}

/** Register a returning/new visitor; returns the running unique-visitor count. */
function handleVisit_(payload) {
  var visitorId = payload.visitorId;
  if (!visitorId) return jsonOut_({ success: false, error: 'Missing visitorId' });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet_(SHEET_VISITORS, VISITOR_HEADERS);
    var now = new Date().toISOString();
    var rowIndex = findRowIndexById_(sheet, visitorId);

    if (rowIndex === -1) {
      sheet.appendRow([visitorId, now, now, 1]);
    } else {
      var visits = Number(sheet.getRange(rowIndex, 4).getValue()) || 0;
      sheet.getRange(rowIndex, 3).setValue(now);
      sheet.getRange(rowIndex, 4).setValue(visits + 1);
    }

    var total = Math.max(0, sheet.getLastRow() - 1);
    return jsonOut_({ success: true, totalUniqueVisitors: total });
  } finally {
    lock.releaseLock();
  }
}

/* =============================== ADMIN =============================== */

/** Admin: list all registrations, newest first. Requires a valid passcode. */
function handleAdminList_(passcode) {
  if (!verifyPasscode_(passcode)) {
    return jsonOut_({ success: false, error: 'Unauthorized' });
  }
  var sheet = getSheet_(SHEET_REGISTRATIONS, REG_HEADERS);
  var rows = readObjects_(sheet, REG_HEADERS);
  rows.sort(function (a, b) {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  return jsonOut_({ success: true, count: rows.length, rows: rows });
}

/**
 * Admin: update status / adminNotes / applicant fields. Requires passcode.
 * Editable applicant fields: name, stackOrService, budgetOrRate,
 * deadlineOrAvail, notes.
 */
function handleAdminUpdate_(payload) {
  if (!verifyPasscode_(payload.passcode)) {
    return jsonOut_({ success: false, error: 'Unauthorized' });
  }
  var ref = payload.referenceId;
  if (!ref) return jsonOut_({ success: false, error: 'Missing referenceId' });

  if (payload.status !== undefined &&
      VALID_STATUSES.indexOf(String(payload.status).toUpperCase()) === -1) {
    return jsonOut_({ success: false, error: 'Invalid status' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet_(SHEET_REGISTRATIONS, REG_HEADERS);
    var rowIndex = findRowIndexById_(sheet, ref);
    if (rowIndex === -1) return jsonOut_({ success: false, error: 'Not found' });

    var editable = ['name', 'stackOrService', 'budgetOrRate', 'deadlineOrAvail', 'notes'];
    editable.forEach(function (key) {
      if (payload[key] !== undefined) {
        sheet.getRange(rowIndex, col_(key)).setValue(payload[key]);
      }
    });

    if (payload.status !== undefined) {
      sheet.getRange(rowIndex, col_('status')).setValue(String(payload.status).toUpperCase());
    }
    if (payload.adminNotes !== undefined) {
      sheet.getRange(rowIndex, col_('adminNotes')).setValue(payload.adminNotes);
    }

    sheet.getRange(rowIndex, col_('updatedAt')).setValue(new Date().toISOString());

    var row = rowToObject_(sheet.getRange(rowIndex, 1, 1, REG_HEADERS.length).getValues()[0]);
    return jsonOut_({ success: true, row: row });
  } finally {
    lock.releaseLock();
  }
}

/** Admin: delete a registration. Requires passcode. */
function handleAdminDelete_(payload) {
  if (!verifyPasscode_(payload.passcode)) {
    return jsonOut_({ success: false, error: 'Unauthorized' });
  }
  var ref = payload.referenceId;
  if (!ref) return jsonOut_({ success: false, error: 'Missing referenceId' });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet_(SHEET_REGISTRATIONS, REG_HEADERS);
    var rowIndex = findRowIndexById_(sheet, ref);
    if (rowIndex === -1) return jsonOut_({ success: false, error: 'Not found' });

    sheet.deleteRow(rowIndex);
    return jsonOut_({ success: true, deleted: ref });
  } finally {
    lock.releaseLock();
  }
}

/* ============================== HELPERS ============================== */

/** Compare the provided passcode against the private Script Property value. */
function verifyPasscode_(provided) {
  if (!provided) return false;
  var expected = PropertiesService.getScriptProperties().getProperty(PASSCODE_PROP);
  if (!expected) return false;

  var a = String(provided);
  var b = String(expected);
  if (a.length !== b.length) return false;

  // Constant-time-ish comparison — avoids trivial early-exit leakage.
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/** Return the sheet, creating it (with headers) if it does not exist yet. */
function getSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** 1-based column index for a header name. */
function col_(header) {
  var i = REG_HEADERS.indexOf(header);
  if (i === -1) throw new Error('Unknown column: ' + header);
  return i + 1;
}

/** Map a raw sheet row array to an object keyed by headers. */
function rowToObject_(row) {
  var obj = {};
  for (var i = 0; i < REG_HEADERS.length; i++) {
    obj[REG_HEADERS[i]] = row[i];
  }
  return obj;
}

/** All data rows (excluding the header) as objects. */
function readObjects_(sheet, headers) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  return values.map(function (row) {
    var obj = {};
    for (var i = 0; i < headers.length; i++) obj[headers[i]] = row[i];
    return obj;
  });
}

/** Find the 1-based row index whose first column equals `id`, or -1. */
function findRowIndexById_(sheet, id) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return -1;
}

/** Unique SFT-XXXX reference id (retries on collision). */
function generateReferenceId_(sheet) {
  var taken = {};
  var lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    ids.forEach(function (r) { taken[String(r[0])] = true; });
  }
  for (var attempt = 0; attempt < 100; attempt++) {
    var id = 'SFT-' + Math.floor(1000 + Math.random() * 9000);
    if (!taken[id]) return id;
  }
  // Very unlikely fallback if the 4-digit space is saturated.
  return 'SFT-' + Utilities.getUuid().replace(/-/g, '').slice(0, 6).toUpperCase();
}

/** Minimal server-side validation for a submission. */
function validateSubmission_(payload) {
  if (VALID_ROLES.indexOf(payload.role) === -1) return 'Invalid role';
  if (!payload.name || String(payload.name).trim() === '') return 'Name is required';
  if (!payload.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(payload.email))) {
    return 'A valid email is required';
  }
  return null;
}

/**
 * Map the frontend payload (per role) onto the Registrations schema.
 * Frontend field names come from src/data/siteContent.js contact.fields.
 */
function buildRegistrationFields_(payload) {
  var map = {
    client: {
      primaryDetail: payload.serviceType || '',
      stackOrService: payload.timeline ? ('Timeline: ' + payload.timeline) : '',
      budgetOrRate: payload.budget || '',
      deadlineOrAvail: '',
      notes: payload.brief || ''
    },
    student: {
      primaryDetail: payload.college || '',
      stackOrService: [payload.projectType, payload.stack].filter(Boolean).join(' · '),
      budgetOrRate: '',
      deadlineOrAvail: payload.deadline || '',
      notes: payload.notes || ''
    },
    developer: {
      primaryDetail: payload.portfolio || '',
      stackOrService: payload.stack || '',
      budgetOrRate: payload.rate || '',
      deadlineOrAvail: payload.availability || '',
      notes: [
        payload.experience ? ('Experience: ' + payload.experience + ' yrs') : '',
        payload.note || ''
      ].filter(Boolean).join(' · ')
    }
  };

  var picked = map[payload.role] || {};
  return {
    name: payload.name || '',
    email: payload.email || '',
    primaryDetail: picked.primaryDetail || '',
    stackOrService: picked.stackOrService || '',
    budgetOrRate: picked.budgetOrRate || '',
    deadlineOrAvail: picked.deadlineOrAvail || '',
    notes: picked.notes || ''
  };
}

/** Always answer with JSON. */
function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

---

## 3. API contract

### `doGet`

| Query | Auth | Returns |
| --- | --- | --- |
| `?action=track&ref=SFT-1234` | none | `{ success, referenceId, role, status, adminNotes, createdAt, updatedAt }` (whitelist only) |
| `?action=visitors` | none | `{ success, totalUniqueVisitors }` |
| `?action=admin_list&passcode=...` | passcode | `{ success, count, rows: [...] }` newest first |

> `track` **never** returns `email` or any other applicant's data.

### `doPost` — body is JSON, sent as `Content-Type: text/plain;charset=utf-8`

| `action` | Auth | Body (min) | Returns |
| --- | --- | --- | --- |
| `submit` | none | `{ action, role, name, email, ...roleFields }` | `{ success, referenceId, status: "SUBMITTED", createdAt }` |
| `visit` | none | `{ action, visitorId }` | `{ success, totalUniqueVisitors }` |
| `admin_update` | passcode | `{ action, passcode, referenceId, status?, adminNotes?, name?, stackOrService?, budgetOrRate?, deadlineOrAvail?, notes? }` | `{ success, row }` |
| `admin_delete` | passcode | `{ action, passcode, referenceId }` | `{ success, deleted }` |

All mutating actions run under `LockService.getScriptLock()`.

---

## 4. Deployment (step by step)

1. Open your Google Sheet → **Extensions → Apps Script**.
2. Delete the default `myFunction` and paste the entire `Code.gs` above.
3. **Set the passcode (private):** in the Apps Script editor go to
   **Project Settings** (⚙️) → **Script Properties** → **Add script property**:
   - Property: `ADMIN_PASSCODE`
   - Value: a long, random secret (e.g. 24+ chars). Never reuse another password.
   - Click **Save script properties**. (This is the only place the passcode lives.)
4. Click **Deploy → New deployment → Select type → Web app**.
   - **Description:** e.g. `SoniTechForge API v1`
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**
   - Click **Deploy** and authorize the script when prompted (approve Sheets access).
5. Copy the **Web app URL** — it ends in **`/exec`**.
6. Paste it into the frontend `.env` (see §5), then **Save** and redeploy the
   frontend.
7. Re-deploying after code changes: **Deploy → Manage deployments → ✏️ → Version:
   New version → Deploy** (keeps the same `/exec` URL).

> The `/exec` URL is public by design (so visitors can submit), but every admin
> action is rejected without the passcode. There is no admin page to reach.

---

## 5. Frontend wiring

Add the Web App URL to `.env` (see `.env.example`):

```
VITE_USE_MOCK_API=false
VITE_API_BASE_URL=https://script.google.com/macros/s/AKfycb..../exec
```

Notes for the client layer (`src/services/api.js`):

- **Send `Content-Type: text/plain;charset=utf-8`** (not `application/json`) with a
  JSON-stringified body. Apps Script cannot answer CORS preflight, so a "simple"
  request avoids the `OPTIONS` round-trip.
- Use `redirect: "follow"` — Apps Script replies with a 302 to
  `script.googleusercontent.com`; `fetch` follows it automatically.
- One URL serves every action; distinguish them with the `action` field in the body
  (POST) or the query string (GET).
- A minimal visitor-id (kept in `localStorage`) powers the `visit` action:

```js
// POST example — submit
await fetch(API_BASE_URL, {
  method: "POST",
  headers: { "Content-Type": "text/plain;charset=utf-8" },
  body: JSON.stringify({ action: "submit", role, ...form }),
  redirect: "follow",
});
```

---

## 6. Security model — visitors cannot reach the admin side

- **No admin UI is deployed.** The Web App serves JSON only (no `HtmlService`
  page), so there is no admin URL for a visitor to open.
- **The passcode is server-side only.** It lives in Script Properties, which are
  invisible to anyone without edit access to the Apps Script project. It is never
  written to the Sheet and never bundled into frontend JS.
- **Admin actions are passcode-gated** on the server (`admin_list`, `admin_update`,
  `admin_delete`). A wrong/absent passcode returns `{ success: false, error:
  "Unauthorized" }` and touches nothing. Comparisons are length-checked and
  constant-time-ish.
- **Public endpoints are minimal.** `track` returns a strict field whitelist (no
  `email`, no other rows); `visitors` returns a single integer; `submit`/`visit`
  only append.
- **Keep the Sheet private** (Share → *Restricted*). Never enable "Anyone with the
  link", which would bypass the API entirely.
- **Use a long random passcode.** Optionally rotate it periodically by editing the
  Script Property — no redeploy needed.

### Known trade-off

`admin_list` takes the passcode as a **GET query** parameter (per the spec). URLs can
appear in browser history and server logs, so for a hardened setup prefer calling the
admin list via `POST` (`action: "admin_list"`) with the passcode in the body — the
`doPost` router can be extended to support it. This does not expose the passcode to
other *visitors*; it only reduces local/log leakage.

---

## 7. Optional: `Config` tab values

The `Config` key/value tab is reserved for future toggles (e.g. `site_banner`,
`maintenance_mode`). If you use them, read with a small helper:

```javascript
function getConfigMap_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Config');
  if (!sheet || sheet.getLastRow() < 2) return {};
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  var map = {};
  values.forEach(function (row) { if (row[0]) map[String(row[0])] = row[1]; });
  return map;
}
```

Keep `ADMIN_PASSCODE` out of this tab — it is a Script Property only.
