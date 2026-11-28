# Project Document — DRAFT (rewrite in your own words, then export to docs/Project_Document.pdf)

Order follows the brief: A cover/SUT · B strategy · C plans · D Jest · E Postman · F Cypress · G exploratory · H results · I AI declaration.

# A. Cover, SUT and scope

## Cover
| Field | Value |
| --- | --- |
| Project | Pyramid-Driven Quality: Test Strategy, Automation & Exploration of HelioFi OS |
| Course | Software Quality — Ordinary Project, period 202660, Group 1 (Tue/Thu) |
| Team | Team 14: Jose Ricardo Pacheco Chanico (Partner A), Patrick Rafael Ortiz Meron (Partner B) |
| Date | `<delivery date>` |

## SUT: HelioFi OS
- **Purpose:** B2B solar-leasing platform for Mexico. Monitors solar plants and quotes new systems against the CFE (Mexico's federal electricity utility) tariff.
- **Users / roles:**

| Role | Can do |
| --- | --- |
| ADMIN | Manage user accounts |
| INSTALLER | Register and monitor own plants, quote clients |
| CLIENT | See own plant and savings |

- **Main features:** asset (plant) registration, monitoring readings, alerts, CFE bill intake, proposal (quote) builder, public proposal link.
- **Stack:**

| Layer | Technology |
| --- | --- |
| UI | React 18 + TypeScript + Vite |
| API | Django 5.2 + Django REST Framework 3.18, JWT auth |
| Data | PostgreSQL 16, Redis 7 |
| Workers | Celery (vendor polling) |

- **Run locally:** `docker compose up -d` in `heliofi_backend/` (API `http://localhost:8000/api/v1`), then `docker compose exec api python manage.py seed_qa` (test users + asset `QA-001`).
- **Permission:** our own project (Partner A is a co-owner). Tested on throwaway branch `ordinario-pacheco`; production never touched.

## Architecture + test-level overlay
```mermaid
flowchart LR
  U[Browser UI<br/>React SPA] -->|HTTPS JSON + JWT| A[REST API<br/>Django DRF]
  A --> D[(PostgreSQL)]
  A --> R[(Redis)]
  W[Celery worker] --> R
  W --> D
  subgraph JEST[Unit · Jest]
    L1[parsePeriods] --- L2[validateForm] --- L3[registerGrowattPlants]
  end
  L1 -.business logic inside.-> U
  P[API · Postman/Newman] ==> A
  C[UI · Cypress] ==> U
  E[Exploratory · all layers] -.-> U & A
```
Export to PNG with mermaid.live (or draw.io) for the document.

## Scope
| In scope | Why |
| --- | --- |
| CFE bill period parser (`parsePeriods`) | Wrong kWh → wrong sizing and quote (R-02) |
| Public proposal form validation | Client-facing input (R-03) |
| Growatt batch registration with 429 retry | Plants silently lost (R-04) |
| Auth (JWT login, token checks) | Security gate for every call (R-01) |
| Assets API: CRUD + role rules | Tenant isolation (R-05), input validation (R-03) |
| UI login, route guards, CRM Clients CRUD | Main installer journeys (R-01, R-03, R-04) |

| Out of scope | Why |
| --- | --- |
| Real vendor clouds (Huawei, Growatt, LuxPower) | Third party, daily quota, not testable locally |
| Email delivery (Resend/SMTP) | Third party; test mode only |
| Production deployment, Nginx, CI/CD | Not part of the course; no prod access needed |
| Celery schedules and load testing | Time; not required by brief |
| PDF rendering of proposals | Low risk vs time; visual output |

# B. Test strategy

## 1. Pyramid (planned cases)
```
            /\        Exploratory: 3 charters (cross-level)
           /UI\       UI · Cypress: 18   (5 smoke + 13 regression; planned 17, +UI-RG-13 from BUG-01)
          /----\
         / API  \     API · Postman/Newman: 24 (6 smoke + 18 regression, + CSV 10 rows)
        /--------\
       /   UNIT   \   Unit · Jest: 26 (6 smoke + 20 regression → 38 executions via test.each)
      /____________\
```
- **Why this shape (Mike Cohn):** many fast, isolated, cheap low-level tests; few slow, brittle end-to-end tests.
- **Measured speed backs it:**

| Suite | Wall time per full run |
| --- | --- |
| Jest | ~0.4 s |
| Newman regression | ~2 s |
| Cypress | ~20 s (18 tests) |

- **Capers Jones (course slides):** each level alone finds ~40% of defects (unit ~40%, integration ~40%, system ~42%). Layers combine; reviews reach ~85%. So we stack levels plus exploratory, not one big level.

## 2. Testing types per level
| Level | Functional | Non-functional | Related to changes |
| --- | --- | --- | --- |
| Unit | Business rules, boundaries | — | Smoke + regression; confirmation not needed (no unit defects found) |
| API | Status, body, role rules | Response time < 800 ms; security headers; JSON contract | Smoke gate → regression; confirmation retest of BUG-04..06 |
| UI | User flows, guards, CRUD | Error recovery (stubbed 500/401) | Smoke + regression; UI-RG-13 from BUG-01 |
| Exploratory | Charters | Usability, accessibility, DevTools network/console | Findings → new regression cases |

## 3. Quality framing
| Lens | HelioFi |
| --- | --- |
| Correctness | kWh/period parsing and validation return exactly the specified values |
| Goodness | Secure by default: tenant isolation, no token → 401 |
| Usefulness | Installers quote and register plants without manual rework |

Product attributes that matter most:

| Attribute | Covered by |
| --- | --- |
| Security | R-01, R-05 |
| Functionality | R-02, R-03 |
| Reliability | R-04: no lost plants |
| Performance | 800 ms budget |
| Usability | Exploratory |

## 4. Techniques → cases
| Technique | Where | Example IDs |
| --- | --- | --- |
| Equivalence Partitioning | Date/decimal formats, form fields, enums | UT-SM-01, UT-RG-03, API-RG-15 |
| Boundary Value Analysis (min−1, min, max, max+1) | 12/13 periods, name 120/121, phone 9/10/15/16, capacity −0.01/0, latitude ±90/±90.01 | UT-RG-01/02, UT-RG-10/11, API-RG-01 (CSV) |
| Decision table | First failing field; pending-plant rule | UT-RG-05, UT-RG-20 |
| State transition | creating → waiting_rate_limit → creating → created/failed | UT-RG-17, UT-RG-18 |
| Statement / branch coverage | Jest coverage, threshold 70% enforced | `npm run test:coverage` |
| Error guessing | CRLF/blank lines, non-429 errors, SQL injection | UT-RG-07, UT-RG-19, API-RG-12 |
| POISED | API regression folders P/O/I/S/E/D | API-RG-02…18 |

### Cyclomatic complexity (decisions + 1 = min tests for full branch coverage)
| Function | CC | Function | CC |
| --- | --- | --- | --- |
| parsePeriods (+ per-line callback) | 11 | validateForm | 12 |
| splitCsv | 7 | mapServerErrors | 4 |
| normalizeDate | 5 | registerGrowattPlants | 6 |
| normalizeDecimal | 3 | extractErrorMessage | 8 |
| validDate | 3 | hasPendingLocationOrCapacity | 3 |
Counted from the Babel AST: if, ?:, loops, catch, && / ||, optional calls.

## 5. Top-5 product risks (team list; IDs match the deck)
| ID | Risk | Likelihood | Impact | Level(s) | Cases |
| --- | --- | --- | --- | --- | --- |
| R-01 | Auth/session bypass (missing/invalid JWT, route guards, injection) | High | Critical | API, UI | API-SM-01, SM-06, RG-09, RG-12; UI-SM-02/05, UI-RG-01..06 |
| R-02 | Wrong CFE bill-period inputs → wrong sizing/quote | Medium | Critical | Unit | UT-SM-01..03, UT-RG-01..09 |
| R-03 | Invalid input accepted (forms, assets, CRM clients) | Medium | High | Unit, API, UI, Expl. | UT-SM-04, UT-RG-10..16; API-RG-01..04, 15, 16; UI-SM-04, UI-RG-07..10, 13 |
| R-04 | Backend failures (5xx, 429) lose plants or blank the SPA | Medium | High | Unit, UI, Expl. | UT-SM-05/06, UT-RG-17..20; UI-RG-11..13 |
| R-05 | Cross-tenant leakage, mobile layout, ARIA gaps | Low | Medium | API, UI, Expl. | API-RG-07, 10, 11; UI-SM-03; CH-02/03 |
R-03 was confirmed by testing: BUG-04..06 (API, fixed and retested) and BUG-01 (exploratory, fed into UI-RG-13).

## 6. Tools and environments
| Tool | Version | Use |
| --- | --- | --- |
| Node / npm | 24.17.0 / 11.13.0 | Runtime for Jest, Newman, Cypress |
| Jest (+ babel-jest) | 30.5.2 | Unit; Babel 7.29 strips TS types |
| Postman / Newman | Newman 6.2.3, htmlextra 1.23.1 | API, CLI runs + HTML reports |
| Cypress | 16.3.0 | UI (POM, cy.intercept, cy.session) |
| Python / Django / DRF | 3.12.14 / 5.2.18 / 3.18.3 | SUT backend |
| PostgreSQL / Redis | 16.15 / 7.4.10 | SUT data |

- **Environment:** local only (`http://localhost:8000/api/v1`, UI `http://127.0.0.1:5175`). Never the deployed site.
- **Test data:** `seed_qa` resets 4 users (one per role, plus a second installer) and asset `QA-001`. Passwords live only in git-ignored env files.
- **Known dev-tool advisories:** `npm audit` flags transitive packages of Jest/Newman. The only "fix" downgrades the tools. Accepted risk: they run locally on our own trusted collection and tests, never in the product.

## 7. Entry / exit criteria
**Entry:** SUT starts (`/healthz` 200) · `seed_qa` ran · smoke suites exist for each automated level.

**Exit:**

| Criterion | Now |
| --- | --- |
| Smoke 100% pass before regression runs | Jest 6/6, Newman smoke 18/18 assertions |
| Regression ≥ 95% pass, every failure linked to a bug | Jest 32/32, Newman 74/74 + data 60/60 |
| Statements ≥ 70% (target 85%) | 91.7% statements, 84.9% branches |
| No open Critical bugs | 3 Major found and fixed |

Response-time budget 800 ms: local median is ~60–100 ms. 800 ms stays under the ~1 s "flow of thought" limit with margin for cold starts.


# C. Test plan design
- **File:** `docs/Test_Plans.xlsx`.
  - 6 plan sheets: Unit, API and UI, each with Smoke and Regression.
  - Plus **Summary** (planned / executed / pass / fail / blocked, by formula) and **Traceability** (risk → cases → spec file).
- **Columns, exactly as the brief names them:** ID · Title · Level / Suite · Case type · Technique · Preconditions & test data · Steps / Request · Expected result · Priority · Status.
- Case type, technique, priority and status are dropdowns.
- **IDs:** `UT-SM-01`, `UT-RG-01`, `API-SM-01`, `API-RG-01`, `UI-SM-01`, `UI-RG-01`. Each ID appears in its test title in code, which is how the code links back to the plan.
- **Written before code:** cases were proposed, reviewed one by one and accepted before any test was implemented.

| Plan | Cases | Mix (P / N / E) | Minimum |
| --- | --- | --- | --- |
| Unit-Smoke | 6 | 6 / 0 / 0 | 5 |
| Unit-Regression | 20 | 6 / 7 / 7 | 15 |
| API-Smoke | 6 | 5 / 1 / 0 | 5 |
| API-Regression | 18 | 6 / 11 / 1, all 6 POISED areas | 15 |
| UI-Smoke | 5 | `<B>` | 4 |
| UI-Regression | 13 | `<B>` | 10 |

# D. Unit testing with Jest (`unit-jest/`)
- **Modules:** three real HelioFi frontend modules with real branching, copied as TypeScript. Babel strips the types for Jest.

| Module | What it does | Risk |
| --- | --- | --- |
| `parsePeriods` | CFE bill periods | R-02 |
| `validateForm` | Public proposal form | R-03 |
| `registerGrowattPlants` | Batch registration with 429 retry | R-04 |

- **One refactor:** `createAsset` (the HTTP call) is injected instead of imported. That's dependency injection, so the tests mock it.
- **Cyclomatic complexity:** validateForm 12, parsePeriods 11, extractErrorMessage 8. It is the minimum number of tests for full branch coverage.
- **Structure:** `__tests__/smoke` and `__tests__/regression`, one file per module. Scripts: `test`, `test:smoke`, `test:regression`, `test:coverage`. Files are named `*.test.js`.
- **Every test:**
  - `// Arrange // Act // Assert`, one behaviour;
  - the title holds the ID and technique;
  - `test.each` tables for BVA (12/13 periods, name 120/121, phone 9/10/15/16 digits, message 1000/1001).
- **Fixtures:**
  - simple: `proposal.fixture.js`, frozen with `Object.freeze`;
  - dynamic: `factories.js`, which builds objects from overrides plus a counter.
- **Hooks:**
  - `beforeAll`: builds the 12/13-line inputs once;
  - `beforeEach`: fresh mocks and form;
  - `afterEach`: `jest.clearAllMocks()`.
- **Matchers:**
  - equality: toBe, toEqual, toStrictEqual, `.not`;
  - interaction: toHaveBeenCalledTimes/With/NthCalledWith;
  - asymmetric: objectContaining, arrayContaining;
  - async: resolves;
  - existence: toBeNull, toBeFalsy;
  - collections and strings: toHaveLength, toContain, toMatch;
  - decimals: toBeCloseTo.
- **Mocks:** `jest.fn()` with `mockRejectedValueOnce(429)` then a resolved value tests the state machine creating → waiting_rate_limit → creating. `sleepFn` is mocked too, so no real 60 s wait.
- **Result:**
  - 26 cases (38 executions): smoke 6/6, regression 32/32.
  - Coverage: 91.66% statements, 84.94% branches, 88.23% functions, 93.63% lines.
  - The 70% threshold is enforced in `jest.config.js`.
- **Known gaps:** the escaped-quote CSV branch and some `extractErrorMessage` fallbacks.

# E. API testing with Postman + Newman (`api-postman/`)
- **Collection:** `SQ_HelioFi` (v2.1), with folders `Smoke`, `Regression` and `DataDriven`.
  - `Regression/00-Setup` logs in each role, so regression can run on its own.
  - Then one folder per POISED area: P, O, I, S, E, D.
- **Variables:**
  - environment `SQ_HelioFi_local`: `baseUrl`, users, `authToken`, `clientToken`, `installer2Token`, `qaAssetId`, `newAssetId`;
  - collection: `resource`, `page`;
  - local: `assetSerial`, `ddBody`.
  - The example environment holds placeholders only.
- **Auth:**
  - collection-level `Bearer {{authToken}}`; the login test saves the token;
  - role requests override it; the 401 case uses no auth.
- **Assertions:**
  - on every request (collection level): response time < 800 ms and JSON Content-Type;
  - per request: status plus body;
  - RG-05: JSON-schema contract; RG-06: security headers.
- **Chaining:** POST → GET (read id) → PATCH → GET (persisted) → DELETE 204 → GET 404.
- **Dynamic data:** `uuid` and lodash `_.random`, so runs never collide.
- **Security:**
  - no token → 401; invalid token → 401;
  - another installer's asset → 404 (no existence leak);
  - client PATCH → 403;
  - SQL-injection search → 0 rows.
- **Data-driven:** `data/asset_boundaries.csv`, 10 rows (valid, boundary and invalid), with an `expectedStatus` column read by `pm.iterationData`.
- **Newman:** `api:smoke`, `api:regression`, `api:data`, with cli plus htmlextra reports in `newman-report/`. Reports skip sensitive data.
- **Result:**
  - smoke 18/18 assertions, regression 74/74, data-driven 60/60 (10 iterations);
  - the first run found BUG-04..06, which were fixed and retested.

# F. UI testing with Cypress (`ui-cypress/`) — `<Partner B rewrites>`
- **Version and specs:** Cypress 16.3.0. Specs in `cypress/e2e/smoke` (5 tests) and `cypress/e2e/regression` (13 tests). Config runs smoke before regression.
- **POM:** `LoginPage`, `NavBar`, `ClientsPage`. Selectors live only in `pages/`, in priority `[data-test]` → `#id` → `[role]`. The `data-test` attributes were added to the frontend.
- **Commands:**
  - `cy.login`, `cy.loginBySession` (`cy.session`);
  - factory `cy.createClientEntity`, dual `cy.getByTest`, child `.normalizedText`;
  - credentials via `cy.env`, with logging off.
- **Fixtures:** `users.json` (sync, decision-table logins) and `cy.fixture('clients')` (async).
- **`cy.intercept`:** spies on 201/200/204; stubs for 500 + retry, 401 expiry and an empty list.
- **Result:** 18/18 headless (smoke 5/5, regression 13/13). UI-RG-13 was added from exploratory BUG-01.

# G. Exploratory testing (`exploratory/`) — `<Partner B rewrites>`
| Charter | Mission | Session | Tester | Time-box |
| --- | --- | --- | --- | --- |
| CH-01 | Clients CRUD & input constraints | S-01 | Partner B | 40 min |
| CH-02 | Auth, session storage & accessibility | S-02 | Partner B | 35 min |
| CH-03 | UI ↔ API data consistency & responsive layout | S-03 | `<confirm>` | 40 min |
- **Heuristics:** CRUD, Selection (none/some/all), Constraints, Follow the Data.
- **DevTools:** console, network (400/409, Slow 3G), application (cookie deletion), device toolbar (375×812, 768×1024), accessibility tree.
- **Findings:**
  - BUG-01 (Medium): invited client email locked. Fed back as UI-RG-13.
  - BUG-02 (Low): English 400 messages.
  - BUG-03 (Low): no `role="alert"`; hidden table headers on mobile.
- **Evidence:** `evidence/exploratory/*.png`.

# H. Execution evidence and results report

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

# I. AI usage declaration

> **Instructions for Merge (Partner A + Partner B):**
> - Partner A (`Jose Ricardo Pacheco Chanico`) should verify and fill his exact percentages/validation notes on the **Jest tests** and **Postman collection** rows so they reflect his actual sessions in `docs/AI_USAGE_LOG.md`.
> - Keep the weighted overall AI usage honestly **≤ 40%** as required by Brief Section 10.
> - Include both team members' signatures/names and submission date at the bottom.

## AI Usage Declaration Table (Brief Section 10)

| Deliverable / section | AI tool | How it was used | Estimated % AI | How you validated it |
| --- | --- | --- | --- | --- |
| **Test strategy & plans** | Claude Code / Gemini coding assistant | Brainstormed candidate boundary values (`Contact.name` 0/255/256 chars), login decision-table combinations, risk phrasing, and Excel `Summary` formula structure. | **25%** | Both partners selected the in-scope HelioFi modules, verified model constraints (`models.py` & `serializers/crm.py`), reviewed every test case row in `Test_Plans.xlsx`, and mapped each top-5 risk to concrete case IDs. |
| **Jest tests** | Claude Code | Partner A designed the unit level: chose the three HelioFi modules, the techniques (EP, BVA, decision table, state transition) and every boundary in the 26 accepted cases. Claude Code assisted with coding from that design: porting the modules, fixtures, test bodies and Jest config. | **65%** | Partner A reviewed and accepted each case before coding, ran smoke, regression and coverage locally (91.66% statements), and walked through every test file to explain it. |
| **Postman collection** | Claude Code | Partner A designed the API level: asset and role scope, POISED areas, the CSV boundaries and the bug → fix → retest approach. Claude Code assisted with coding the collection scripts, the Newman setup and the backend validation fix. | **65%** | Partner A approved every case and the fix strategy, re-ran Newman before and after the fix, checked reports for secrets, and ran the collection in the Postman app. |
| **Cypress tests** | Gemini / Antigravity assistant | Generated initial Page Object scaffolding (`LoginPage`, `NavBar`, `ClientsPage`), Cypress 16 `cy.env()` session command wrapper, and `cy.intercept` stub structure. | **35%** | Partner B inspected live DOM elements via DevTools, added `data-test` selectors on branch `ordinario`, adapted assertions to real Spanish i18n strings, and executed `cy:smoke` (5/5) and `cy:regression` (13/13) headlessly against the live backend. |
| **Exploratory testing** | Gemini / Antigravity assistant | Formatted Hendrickson charter templates (`CH-01`..`CH-03`) and tidy markdown tables for session notes and bug reports. | **20%** | Humans executed live browser sessions across Console, Network, Application cookies, Responsive viewports (`375×812`, `768×1024`), and Accessibility tree, capturing genuine screenshots and feeding `BUG-01` back into `UI-RG-13`. |
| **Document / slides** | Claude Code & Gemini | Drafted section outlines, grammar/style review, and formatted the 10-slide ≥ 20 pt Beamer/PDF deck layout. | **35%** | Both partners rewrote `Project_Document.pdf` prose in their own words, verified every number/screenshot against real execution outputs, and rehearsed the 10-minute presentation and Q&A. |
| **Overall estimated AI use (max 40%)** | Claude Code & Gemini | Weighted by the rubric's own point values: the oral presentation (30%) and the final document prose are done by the team; AI assisted most with the coding of the automated levels. | **40%** *(≤ 40% limit)* | Every suite re-run end to end by the team; both partners walked through each other's code so each can explain every file. |

**How 40% was estimated:** each row's % weighted by its rubric points (strategy+plans 20, Jest 10, Postman 10, Cypress 10, exploratory 10, evidence 5, delivery 5, oral presentation 30 at ~20% because of the AI demo tooling) gives ~33%; we declare 40% as a conservative upper bound.

---

## Mandatory Signed Statement

We, **Jose Ricardo Pacheco Chanico** and **Patrick Rafael Ortiz Meron** (Team 14, Software Quality — Group 1, Period 202660), declare that the table above accurately reflects our use of generative AI tools in this project. No test results, coverage figures, execution screenshots, or defects were fabricated. Every automated test case, Page Object, Postman script, Jest unit test, and exploratory finding was reviewed, executed against the live HelioFi System Under Test, and validated by us, and both team members understand and can explain every part of the delivered project.

- **Partner A:** Jose Ricardo Pacheco Chanico — *Date:* November 30, 2026
- **Partner B:** Patrick Rafael Ortiz Meron — *Date:* November 30, 2026

