# Status Report (sq-auditor, 2026-11-23)

Data reset with `seed_qa` before each run. All numbers from commands run in this audit.

## 1. Results
| Level | Suite | Passed/Total | Time | Coverage |
| --- | --- | --- | --- | --- |
| Unit | smoke | 6/6 (3 suites) | 0.27 s | - |
| Unit | regression | 32/32 (3 suites) | 0.17 s | - |
| Unit | coverage (all) | 38/38 (6 suites) | 0.26 s | stmts 93.63 / branch 84.94 / funcs 88.23 / lines 91.66 (threshold 70 met) |
| API | smoke | 18/18 assertions | 0.5 s | - |
| API | regression | 74/74 assertions | 1.9 s | - |
| API | data-driven | 60/60 assertions, 10 iterations | 2.3 s | - |
| UI | smoke | 5/5 | 4 s | - |
| UI | regression | 13/13 (6 + 7) | 17 s | - |

Planned (Test_Plans.xlsx): unit 6/20, API 6/18, UI 5/13. Pyramid 26 > 24 > 18 OK.

## 2. Rubric
| Criterion | Status | Proof |
| --- | --- | --- |
| 6 plan sheets + Summary + Traceability | OK | docs/Test_Plans.xlsx |
| Exact 10 columns on all 6 sheets | OK | docs/Test_Plans.xlsx |
| Minimums (5/15, 5/15, 4/10) | OK | planned 6/20, 6/18, 5/13 |
| All 68 plan IDs found in code | OK | grep over unit/api/ui |
| Unit: *.test.js, smoke/regression split, npm test | OK | unit-jest/__tests__ |
| Unit: AAA comments, >= 6 matchers (15 used) | OK | unit-jest/__tests__ |
| Unit: frozen fixture + factory + hooks | OK | fixtures/proposal.fixture.js, factories.js |
| Unit: threshold in jest.config.js, stmts >= 70 | OK | unit-jest/jest.config.js (93.63) |
| API: v2.1, Smoke/Regression, CSV 10 rows + expectedStatus | OK | api-postman/data/asset_boundaries.csv |
| API: status/body/header/time, chaining POST/PATCH/DELETE | OK | collection (to.have.status x31, responseTime x2) |
| API: POISED 6 areas (P3 O2 I2 S4 E3 D5 requests) | OK | Regression subfolders |
| API: HTML reports; env example placeholders | OK | api-postman/newman-report, *_example.json |
| UI: smoke/regression, POM 3 pages, fixtures, custom cmds, intercept | OK | ui-cypress/cypress |
| UI: selectors only in POM | OK | specs use only aliases |
| Exploratory: 3 charters w/ heuristics, 3 session notes, 6 bugs | OK | exploratory/ |
| Evidence per level; AI_USAGE_LOG; README commands | OK | evidence/, docs/AI_USAGE_LOG.md, README.md |
| No node_modules/secrets in git | OK | git ls-files grep empty |
| Executed vs planned counts match | WARN | unit runs 6/32 vs plan 6/20; API plan 6/18 vs assertion counts |
| Bugs BUG-01..03 still Open | WARN | exploratory/bug-reports |
| Plan Status column / Summary pass counts | NOT VERIFIED | formulas not recalculated (read-only) |

## 3. Points at risk
1. Unit tests 32 regression vs 20 planned: add the 12 extra IDs to Unit-Regression sheet or note extras.
2. BUG-01..03 open (UI/a11y): fix, or keep documented as accepted with rationale.
3. Summary sheet pass/fail depends on Status column: confirm it is filled Pass before submit.

## 4. Risk coverage (all linked suites passed)
| Risk | Passing cases |
| --- | --- |
| R-01 auth/JWT | UI-SM-02, UI-SM-05, UI-RG-01..06; API-SM-01, API-SM-06, API-RG-09, API-RG-12 |
| R-02 CFE inputs | UT-SM-01..03, UT-RG-01..09 |
| R-03 client validation | UT-SM-04, UT-RG-10..16; API-RG-01..04, 15, 16; UI-SM-04, UI-RG-07..10, 13 |
| R-04 backend failure/empty | UT-SM-05, 06, UT-RG-17..20; UI-RG-11..13 |
| R-05 leakage/responsive/a11y | API-RG-07, 10, 11; UI-SM-03; CH-02, CH-03 (BUG-02/03 open) |
