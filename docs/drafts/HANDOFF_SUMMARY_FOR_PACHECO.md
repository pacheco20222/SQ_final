# Handoff Summary for Partner A (Jose Ricardo Pacheco Chanico)

**From:** Patrick Rafael Ortiz Meron (Partner B — Team 14, Group 1, Period 202660)  
**Date:** November 23, 2026  
**Archive:** `SQ_Project_JosePacheco_PatrickOrtiz_PartnerB.zip`

---

## 1. What Is Included in This ZIP (Ready to Merge Into `main`)

Everything follows the exact folder layout and naming conventions from Section 3 of `PARTNER_A_Pacheco_guide.md` and `PARTNER_B_guide.md`:

- **`docs/Test_Plans.xlsx`** (8 sheets):
  - `Summary`: Formula-driven (`COUNTA` / `COUNTIF`) across all 6 suite sheets — as soon as you paste your `Unit-Smoke`, `Unit-Regression`, `API-Smoke`, and `API-Regression` rows into those 4 pre-formatted sheets, totals and pass rates auto-calculate.
  - `Traceability`: Top-5 product risks (`R-01`..`R-05`) mapped to mitigating levels, test case IDs, and spec files.
  - `UI-Smoke` (**5 cases**: `UI-SM-01`..`UI-SM-05`, all `Pass`) & `UI-Regression` (**13 cases**: `UI-RG-01`..`UI-RG-13`, all `Pass`, including `UI-RG-13` fed back from Exploratory `BUG-01`). All dropdown validations (Case type, Technique, Priority, Status) are configured.
- **`ui-cypress/`** (Complete Cypress `16.3.0` E2E suite — **18/18 passing headlessly**):
  - **POM (`cypress/pages/`):** `LoginPage.js`, `NavBar.js`, `ClientsPage.js` (selectors live strictly inside `pages/`, zero selectors in `e2e/` specs).
  - **Specs:** `cypress/e2e/smoke/smoke_critical_journeys.cy.js` (`5` tests, `13 s`) and `cypress/e2e/regression/{auth_and_guards.cy.js, clients_crud_and_validation.cy.js}` (`13` tests, `37 s`). `cypress.config.js` enforces Smoke-before-Regression execution order (`47 s` total on `npm run cy:run`).
  - **Custom Commands, Fixtures & Network Control:** `cy.login`, `cy.loginBySession` (using Cypress 16 `cy.env()` + `cy.session()`), factory command `cy.createClientEntity` (`support/factories/client.factory.js`), dual command `cy.getByTest`, child command `.normalizedText`, synchronous (`users.json`) & asynchronous (`cy.fixture('clients')`) data-driven tests, and `cy.intercept()` spies (`201`/`200`/`204`) + stubs (`500` error retry, `401` session expiry, empty list).
  - **Zero secrets committed:** Only `cypress.env.example.json` is included; create `ui-cypress/cypress.env.json` locally from the example file.
- **`exploratory/`** (Complete Exploratory Testing Deliverable):
  - **3 Charters** (`charters/CH-01.md`..`CH-03.md`) in Elisabeth Hendrickson format covering `CRUD`, `Selection (none/some/all)`, `Constraints`, and `Follow the Data`.
  - **3 Time-Boxed Session Notes** (`session-notes/S-01.md`..`S-03.md`, including `S-03` credited with you as second tester — please review and adjust any notes from your run!).
  - **3 Real Bug Reports** (`bug-reports/BUG-01.md`..`BUG-03.md`):
    1. `BUG-01` (Medium): Auto-checked portal access (`create_access: true`) permanently locks mistyped client email to `readOnly` without edit/revoke UI → **fed back into automated `UI-RG-13`**.
    2. `BUG-02` (Low): Raw English DRF HTTP `400` validation strings (`"This field may not be blank."`, `"Enter a valid email address."`) shown inside the Spanish `Nuevo cliente` drawer.
    3. `BUG-03` (Low): Login error `<p>` lacks `role="alert"`, and `<768px` mobile Clients `role="table"` hides all `columnheader` nodes.
- **`evidence/`**:
  - `evidence/ui/`: Real headless passing screenshots (`ui_smoke_headless_2026-11-23.png`, `ui_regression_headless_2026-11-23.png`, `ui_full_headless_summary_2026-11-23.png`).
  - `evidence/exploratory/`: 7 real live-browser screenshots covering Console, Network `400`/`409`, Slow-3G throttling, Application `refresh_csrf` cookie deletion, Mobile `375×812`, Tablet `768×1024`, and Accessibility checks.
  - `evidence/unit/` & `evidence/api/`: Ready for your Jest and Newman screenshots.
- **`docs/Presentation.pdf`** (10-slide 16:9 deck, all fonts ≥ 20 pt, zero paragraphs, zero secrets) + **`docs/drafts/`** (`H_results.md`, `I_ai_declaration.md` at `31%` ≤ `40%`, `B0_selector_and_risk_review.md`, `presentation_speaker_notes.md`) + **`docs/AI_USAGE_LOG.md`** + root **`README.md`**.

---

## 2. Frontend `data-test` Attributes (`heliofi_frontend` branch `ordinario`)

Per Section B0/A0, minimal `data-test="..."` attributes were added to 9 components on `heliofi_frontend` (`ordinario` branch): `Login.tsx`, `TopBar.tsx`, `Sidebar.tsx`, `Contacts.tsx`, `ContactForm.tsx`, `ContactRow.tsx`, `ContactAccessFields.tsx`, `ConfirmDialog.tsx`, and `LoadError.tsx`.
- If pushed to `origin/ordinario`, simply run `git checkout ordinario && git pull` in `heliofi_frontend`.
- Otherwise, apply the included patch directly in `heliofi_frontend`:
  ```bash
  git apply docs/drafts/heliofi_frontend_data_test_selectors.patch
  ```

---

## 3. Quick Checklist for Your Merge Step (Partner A)

1. Drop `unit-jest/` and `api-postman/` into the root folder and add your screenshots to `evidence/unit/` and `evidence/api/`.
2. Paste your `UT-SM-*`, `UT-RG-*`, `API-SM-*`, and `API-RG-*` rows into `docs/Test_Plans.xlsx` (`Summary` updates automatically) and link your case IDs in `Traceability`.
3. Fill the bracketed `[Partner A]` cells in `docs/drafts/H_results.md`, `docs/drafts/I_ai_declaration.md`, and `docs/AI_USAGE_LOG.md`, then export the combined human-written `docs/Project_Document.pdf`.
4. To run Cypress locally on your machine:
   ```bash
   cd ui-cypress
   cp cypress.env.example.json cypress.env.json
   # Set installerEmail ("jrp2022@gmail.com") and installerPassword in cypress.env.json
   npm install
   npm run cy:smoke
   npm run cy:regression
   ```
