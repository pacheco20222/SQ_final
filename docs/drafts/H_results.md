# Section H — Execution Evidence, Quality Metrics & Results Report (Draft)

> **Draft note (`PARTNER_B_guide.md` Rule 6):** Prepared from real execution runs on `2026-11-23`. Partner A (`Jose Ricardo Pacheco Chanico`) supplies his exact Jest coverage %, execution time, and Newman run counts in the bracketed `[Partner A]` cells during the merge, and both partners rewrite this draft in their own words for `docs/Project_Document.pdf`.

---

## 1. Execution Summary per Pyramid Level

All automated UI suites were executed headlessly (`Cypress 16.3.0`, Electron 150, `1280×720`) against the live HelioFi OS frontend (`http://127.0.0.1:5175`) and Dockerized Django/DRF + PostgreSQL 16/TimescaleDB + Redis backend (`http://localhost:8000`) seeded from `heliofi_local_20261120_191730.dump`.

| Level / Suite | Planned Cases | Executed | Passed | Failed | Blocked | Pass Rate | Execution Time | Evidence File(s) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| **Unit — Smoke (Jest)** | 6 | **6** | **6** | **0** | **0** | **100.0%** | **0.23 s** | `evidence/unit/jest_smoke_regression_run.txt` |
| **Unit — Regression (Jest)** | 20 | **20** (32 runs via `test.each`) | **20** | **0** | **0** | **100.0%** | **0.19 s** | `evidence/unit/jest_smoke_regression_run.txt`, `jest_coverage_run.txt` |
| **API — Smoke (Postman / Newman)** | 6 | **6** (18 assertions) | **6** | **0** | **0** | **100.0%** | **0.5 s** | `evidence/api/newman_smoke_run.txt`, `api-postman/newman-report/smoke.html` |
| **API — Regression (Postman / Newman)** | 18 | **18** (74 assertions + CSV 10 rows / 60 assertions) | **18** | **0** | **0** | **100.0%** after fix (first run: 3 cases failed → BUG-04..06) | **2.3 s + 2.5 s** | `evidence/api/newman_regression_run.txt`, `newman_data_run.txt`, `*_before_fix.txt` |
| **UI — Smoke (Cypress)** | 5 | **5** | **5** | **0** | **0** | **100.0%** | **13 s** | `evidence/ui/ui_smoke_headless_2026-11-23.png` |
| **UI — Regression (Cypress)** | 12 *(+1 from Exploratory)* | **13** | **13** | **0** | **0** | **100.0%** | **37 s** | `evidence/ui/ui_regression_headless_2026-11-23.png` |
| **UI Combined (`npx cypress run`)** | 17 *(18 w/ feedback)* | **18** | **18** | **0** | **0** | **100.0%** | **~50 s** | `evidence/ui/ui_full_headless_summary_2026-11-23.png` |
| **Exploratory Testing (Charters)** | 3 charters | **3 sessions** | n/a | **3 bugs** | **0** | n/a | **115 min** (35–40m × 3) | `evidence/exploratory/*.png` |

> Note: `UI-RG-13` was added to `UI-Regression` after Exploratory Session `S-03` uncovered `BUG-01` (irreversible read-only lock on mistyped portal-invited client emails), increasing executed UI cases from `17` to `18` while preserving the strict Mike Cohn pyramid ratio (`Unit 26 > API 24 > UI 18`).

---

## 2. Software Quality Metrics (Course Unit 2.1 — Direct & Indirect Metrics)

| Metric | Classification | Measured Value | Source / Formula | Interpretation |
| --- | --- | --- | --- | --- |
| **UI Suite Pass Rate** | Indirect (Test effectiveness) | **100.0%** (`5/5` Smoke, `13/13` Regression) | `Passed ÷ Executed × 100` (`docs/Test_Plans.xlsx` `Summary` sheet) | Meets exit criterion (Smoke = 100%, Regression ≥ 95%). |
| **UI Execution Time** | Direct (Process cost) | **13 s** (Smoke) / **37 s** (Regression) | Cypress CLI runner wall-clock timer | Smoke gate gives sub-15s build feedback; `cy.session()` avoids redundant UI logins. |
| **Unit Statement & Branch Coverage** | Indirect (White-box adequacy) | **91.7% statements / 84.9% branches** | `npx jest --coverage` (`unit-jest/coverage/`) | Enforces ≥ 70% statement exit threshold; note that coverage proves execution, not absence of logic omissions. |
| **Tested UI Slice Size (LOC / KLOC)** | Direct (Product size) | **1,292 LOC** (`1.292 KLOC`) | `wc -l` across the 9 tested `.tsx` components (`Login`, `TopBar`, `Sidebar`, `Contacts`, `ContactForm`, `ContactRow`, `ContactAccessFields`, `ConfirmDialog`, `LoadError`) | Baseline size denominator for UI defect density. |
| **Defects by Severity** | Direct (Quality observation) | **6 total** (`0` Critical, `3` Major (API, fixed), `1` Medium, `2` Low) | Exploratory `S-01`..`S-03` (BUG-01..03) + API runs (BUG-04..06) | Zero release-blocking Critical defects open (exit criterion satisfied). |
| **UI Defect Density** | Derived / Indirect | **2.32 defects / KLOC** | `3 defects ÷ 1.292 KLOC` | Moderate density concentrated in form error localization and edge-state UX rather than core crashes. |

---

## 3. Defects Found & Reporting Traceability

No functional failures remained in the automated UI smoke or regression suites once selector and Spanish copy alignment was verified; BUG-01..03 were uncovered during structured **Exploratory Testing** sessions; BUG-04..06 were found by the API regression and data-driven runs and documented as formal markdown bug reports under `exploratory/bug-reports/`:

| Bug ID | Title | Severity | Found By | Status | How Reported & Regression Feedback |
| --- | --- | :---: | --- | :---: | --- |
| **`BUG-01`** | Auto-checked portal invitation (`create_access: true`) permanently locks client email (`readOnly`) without revoke/edit recovery if mistyped | **Medium** | Charter `CH-03` (`S-03`, *Follow the Data*) | Open | Formal report `exploratory/bug-reports/BUG-01.md`; fed back as automated regression case **`UI-RG-13`**. |
| **`BUG-02`** | Raw English DRF HTTP `400` validation messages (`"This field may not be blank."`, `"Enter a valid email address."`) displayed inside Spanish Client drawer | **Low** | Charter `CH-01` (`S-01`, *Constraints* + DevTools *Network*) | Open | Formal report `exploratory/bug-reports/BUG-02.md` with capture `s01_network_400_untranslated_validation_errors.png`; field error containers asserted in `UI-RG-08`..`10`. |
| **`BUG-03`** | Login error `<p>` lacks `role="alert"` / `aria-live`, and mobile (`375×812`) Clients `role="table"` hides all `columnheader` elements (`display: none`) | **Low** | Charters `CH-02` & `CH-03` (`S-02`, `S-03`, DevTools *Accessibility* & *Device Toolbar*) | Open | Formal report `exploratory/bug-reports/BUG-03.md` with mobile & login screenshots; queued for `UI-RG-14` after ARIA fix. |
| **`BUG-04`** | Negative installed capacity accepted by `POST /assets/` | **Major** | API test `API-RG-04` + CSV row (Newman) | Fixed + retested | `exploratory/bug-reports/BUG-04.md`; Django test added; retest Pass |
| **`BUG-05`** | Latitude outside −90..90 accepted | **Major** | API data-driven `API-RG-01` (CSV rows 5, 7) | Fixed + retested | `exploratory/bug-reports/BUG-05.md`; retest Pass |
| **`BUG-06`** | Duplicate inverter serial accepted for the same installer | **Major** | API test `API-RG-16` | Fixed + retested | `exploratory/bug-reports/BUG-06.md`; scoped to own assets (no cross-tenant oracle); retest Pass |

---

## 4. Conclusions, Final Pyramid & Next Steps

### Final Testing Pyramid (Planned vs. Actual)
- **Unit (Jest — Base):** `26` planned (`6` Smoke + `20` Regression) | **Actual: `26`** (38 Jest executions via `test.each`)
- **API / Integration (Postman + Newman — Middle):** `24` planned (`6` Smoke + `18` POISED Regression + CSV data-driven) | **Actual: `24`** (+ 10 CSV iterations)
- **UI / E2E (Cypress — Top):** `17` planned (`5` Smoke + `12` Regression) | **Actual: `18`** (`5` Smoke + `13` Regression, including `UI-RG-13` from `BUG-01`)
- **Exploratory (Complement above the pyramid):** `3` charters planned | **Actual: `3` charters, `3` time-boxed sessions (`S-01`..`S-03`), `3` verified bug reports**

The final shape (`26 > 24 > 18`) preserves Mike Cohn's Testing Pyramid: fast, deterministic unit and API checks carry the Combinatorial/POISED weight, while Cypress focuses on high-value browser journeys, route guards, and graceful UI degradation.

### Lessons Learned
1. **Plan-first design avoided redundant E2E tests:** Mapping login combinations with a Decision Table (`UI-RG-01`..`04`) and `Contact.name` limits (`0`, `255`, `256` chars) with BVA before coding ensured every Cypress test verified a distinct partition.
2. **Backend security controls directly impact E2E test architecture:** Inspecting SimpleJWT token rotation (`BLACKLIST_AFTER_ROTATION = True`), `django-axes` (`AXES_FAILURE_LIMIT = 5`), and DRF rate throttling (`'auth': '10/min'`) explained why naive per-test UI logins cause `401`/`429` flakiness and motivated `cy.loginBySession()` with Cypress 16's secure `cy.env()` API.
3. **Automation and Exploratory Testing find different defect classes:** Automated suites confirmed specification conformance at speed (`100%` pass in `50 s`), whereas human-guided exploratory charters with DevTools uncovered cross-cutting UX, localization (`BUG-02`), accessibility (`BUG-03`), and irreversible state-lock (`BUG-01`) issues.

### What We Would Automate Next
1. **Proposal Editor & Public Share-Link E2E flow (`/quoting/proposals/:id`):** Automate CFE bill confirmation → proposal issuance → frozen snapshot check → public client financing request (`R-01` & `R-02`).
2. **Automated Accessibility Assertions (`cypress-axe`):** Integrate `axe-core` checks on `/login`, modal drawers, and `<768px` responsive tables to catch missing `role="alert"` and hidden table headers (`BUG-03`) in CI.
3. **GitHub Actions CI Gate:** Run `unit-jest` Smoke → `api-postman` Smoke → `ui-cypress` Smoke as a blocking PR gate before executing full regression suites nightly.
