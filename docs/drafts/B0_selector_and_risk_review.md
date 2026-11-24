# B0 — UI Selector Strategy Audit & Product Risk Review (Partner B)

> **Draft note:** Prepared for integration with Partner A's Section A & Section B (`Project_Document.pdf`). Rewrite in your own words when assembling the final document.

## 1. SUT Local Environment & Verified Versions
- **Frontend UI Base URL:** `http://127.0.0.1:5175` (React 18.3.1 + TypeScript 5.5.3 + Vite 5.4.21 + Tailwind CSS 3.4.6 + TanStack Query 5.51.1, Spanish `es` default locale via `i18next`).
- **Backend REST API Base URL:** `http://localhost:8000/api/v1` proxied through Vite `/api` (Django + DRF + SimpleJWT + `django-axes` + PostgreSQL 16 / TimescaleDB + Redis 7 in Docker).
- **Verified Tooling Versions on Test Host:**
  - OS: Linux x86_64
  - Node.js: `v26.10.0` | npm: `12.2.0`
  - Cypress: `16.3.0` (headless Electron 150)
  - Database seed: `heliofi_local_20261120_191730.dump` (60 solar assets, 4 role-separated users, seeded installer `<installer account, redacted>`).

## 2. Selector Strategy & Justifications (Brief Section 4.F)
Because HelioFi is our team's own repository (`heliofi_frontend`, branch `ordinario`), we added explicit `data-test="..."` attributes to the interactive elements under test and enforced a strict 4-tier selector hierarchy inside `ui-cypress/cypress/pages/` (single source of truth for selectors):

1. **Tier 1 — `[data-test="..."]` (Primary, ~88% of selectors):** Added to `Login.tsx`, `TopBar.tsx`, `Sidebar.tsx`, `Contacts.tsx`, `ContactForm.tsx`, `ContactRow.tsx`, `ContactAccessFields.tsx`, `ConfirmDialog.tsx`, and `LoadError.tsx`. Immune to CSS refactoring and copy tweaks.
2. **Tier 2 — `#id` (Native accessible IDs):** Used where the application already exposes stable semantic IDs for ARIA relationships: `#quoting-drawer-title`, `#contact-name-error`, and `#contact-email-error`.
3. **Tier 3 — Semantic ARIA roles (`[role="dialog"]`):** Used on `Drawer.tsx` to assert modal dialog semantics alongside visibility.
4. **Tier 4 — Justified exceptions (Documented per Brief 4.F):**
   - `main h1` in `NavBar.js`: Justified because every authenticated route renders exactly one semantic `<main>` landmark with a single `<h1>` page heading (`Proyectos`, `Catálogo`), verifying both route transition and semantic heading hierarchy without coupling to styling classes.
   - `cy.contains('[data-test="client-row"]', name)` in `ClientsPage.js`: Justified to locate a newly created dynamic entity row by its unique generated client name rather than brittle positional selectors (`:nth-child`).
   - `cy.contains('[data-test="client-form"] p', 'El correo no se puede cambiar...')` in `ClientsPage.js`: Scoped inside `[data-test="client-form"]` to assert the specific read-only helper paragraph when editing a portal-invited client (`UI-RG-13`).

Zero Tailwind utility classes, XPath expressions, or `:nth-child` selectors are used anywhere in the suite.

## 3. Partner B Review of Top-5 Product Risks (Input to Section B & Traceability Sheet)

| Risk ID | Product Risk | Likelihood | Impact | Mitigating Level(s) | UI / Exploratory Coverage Added by Partner B |
| --- | --- | --- | --- | --- | --- |
| **R-01** | Broken authentication, session-cookie handling, or route guards expose private installer quotes and client PII. | High | Critical | API + UI | `UI-SM-02`, `UI-SM-05`, `UI-RG-01`..`UI-RG-06`, Charter `CH-02` (Application cookie deletion + JWT memory check). |
| **R-02** | Solar sizing, CFE tariff math, or USD→MXN conversion miscalculates proposal totals or leaks installer margin. | Medium | Critical | Unit + API | Mitigated at fast lower pyramid levels (Partner A Jest unit suites + Postman POISED Output/Data). |
| **R-03** | Client CRM (`Contacts`) accepts blank/oversized names, malformed emails, or locks mistyped portal-invited emails (`readOnly`). | Medium | High | API + UI + Exploratory | `UI-SM-04`, `UI-RG-07`..`UI-RG-10`, `UI-RG-13`, Charters `CH-01` & `CH-03` (`BUG-01`, `BUG-02`). |
| **R-04** | Transient API `500` errors or empty/unmatched search states leave the SPA blank without a user recovery path. | Medium | High | UI + Exploratory | `UI-RG-11`, `UI-RG-12` (`cy.intercept` 500 stub + Retry), `UI-RG-13` (empty fixture), Charter `CH-01`. |
| **R-05** | Mobile/tablet layout regressions or missing ARIA live announcements (`role="alert"`) degrade field installer usability. | Low | Medium | UI + Exploratory | `UI-SM-03`, Charters `CH-02` & `CH-03` (`BUG-02` Login error missing `role="alert"`, `BUG-03` mobile hidden `columnheader` rowgroup). |
