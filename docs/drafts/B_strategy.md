# B. Test strategy — DRAFT (Claude). Humans rewrite for Project_Document.pdf.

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
