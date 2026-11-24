# Bug Report BUG-03 — Accessibility Gaps: Login Error Lacks `role="alert"` and Mobile Clients Table Hides All `columnheader` Nodes

| Field | Details |
| --- | --- |
| **Bug ID** | `BUG-03` |
| **Title** | Login validation error `<p>` lacks ARIA live region (`role="alert"`), and `<768px` mobile Clients `role="table"` hides its entire `columnheader` rowgroup |
| **Found In** | Exploratory Sessions `S-02` & `S-03` — Charters `CH-02` & `CH-03` (DevTools *Accessibility Tree* & *Device Toolbar* `375×812`) |
| **Reported By** | Patrick Rafael Ortiz Meron & Jose Ricardo Pacheco Chanico (2026-11-23) |
| **Environment** | HelioFi Frontend v2.0 (`http://127.0.0.1:5175`), Desktop `1280×720` & Mobile `375×812` viewports |
| **Severity** | **Low** (Non-functional accessibility / assistive technology compliance) |
| **Priority** | **Low** (Visual layout remains readable; fix requires minor ARIA markup updates) |
| **Status** | Open — Logged as next-iteration accessibility test idea (`UI-RG-14`) |
| **Fed Back Into Regression** | Documented for future regression case `UI-RG-14` once `role="alert"` and responsive cell labels are added |

## Preconditions
1. HelioFi Frontend running at `http://127.0.0.1:5175`.
2. Browser DevTools **Accessibility** panel and **Device Toolbar** enabled.

## Steps to Reproduce
**Part A — Login Error Live Region (`Login.tsx`):**
1. Navigate to `/login`.
2. Click **Iniciar sesión** with empty fields (or invalid password) so `"Correo y contraseña son requeridos."` renders in `[data-test="login-error"]`.
3. Inspect `[data-test="login-error"]`, `#email`, and `#password` in the Accessibility tree.

**Part B — Mobile Clients Table Semantics (`Contacts.tsx`, `375×812`):**
1. Log in as `INSTALLER`, navigate to `/quoting/clients`, and switch Device Toolbar to `375 × 812` (mobile).
2. Inspect `[data-test="clients-table"]` (`role="table"`) in the Accessibility tree.

## Expected Result
- **Part A:** `[data-test="login-error"]` should expose `role="alert"` (or `aria-live="polite"`), consistent with `Contacts.tsx` and `LoadError.tsx`, and invalid inputs should set `aria-invalid="true"`.
- **Part B:** Below `768px`, stacked card rows inside `role="table"` should either retain accessible column associations or switch role semantics so assistive technologies do not encounter a `table` with `0` visible `columnheader` elements.

## Actual Result
- **Part A:** `Login.tsx` renders `<p data-test="login-error" className="text-xs font-sans">...</p>` with `role: null` and `aria-live: null`; `#email` has `aria-invalid: null`.
- **Part B:** `Contacts.tsx` applies `className="hidden md:block"` (`display: none` at `375px`) to the header `<div role="rowgroup">`, leaving `5` `columnheader` nodes hidden (`0` visible in the accessibility tree) while keeping `role="table"` and `role="cell"` active.

## Evidence
- Screenshots:
  - `evidence/exploratory/s02_accessibility_login_error_missing_role_alert.png`
  - `evidence/exploratory/s03_device_mobile_375x812_clients_hidden_headers.png`
