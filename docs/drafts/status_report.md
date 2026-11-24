# Status report (auditor run 2026-11-23)

Data reset with `seed_qa`; API `/healthz` = 200.

## 1. Results
| Level | Suite | Passed/total | Time | Coverage |
| --- | --- | --- | --- | --- |
| Unit | smoke | 6/6 tests (3 suites) | 0.28 s | - |
| Unit | regression | 32/32 tests (3 suites) | 0.16 s | - |
| Unit | full + coverage | 38/38 | 0.37 s | stmts 91.66%, branches 84.94%, funcs 88.23%, lines 93.63% |
| API | smoke | 18/18 assertions, 6 requests | avg 73 ms | - |
| API | regression | 74/74 assertions, 25 requests | avg 69 ms | - |
| API | data-driven | 60/60 assertions, 10 iterations | avg 100 ms | - |
| UI | - | NOT VERIFIED: `ui-cypress/` only `.gitkeep` | - | - |
| Exploratory | - | no charters/session notes yet | - | - |

## 2. Rubric
| Criterion | Status | Proof |
| --- | --- | --- |
| 6 plan sheets + Summary + Traceability, exact columns | ✅ | docs/Test_Plans.xlsx |
| Plan minimums: unit 6/20, API 6/18 ok; UI 0/0 (needs 4/10) | ❌ | docs/Test_Plans.xlsx (UI-* sheets header only) |
| Plan IDs found in code (unit 26, API 24) | ✅ | unit-jest/__tests__, api-postman/SQ_HelioFi.postman_collection.json |
| Unit: *.test.js, smoke/regression folders, AAA | ✅ | unit-jest/__tests__ (AAA in 6 files) |
| Unit: >= 6 matchers (13 distinct), frozen + factory fixtures, hooks | ✅ | __tests__/fixtures/*.js |
| Unit: threshold in config, stmts >= 70 | ✅ | unit-jest/jest.config.js (91.66%) |
| API: v2.1, Smoke + Regression, CSV 10 rows + expectedStatus | ✅ | api-postman/data/asset_boundaries.csv |
| API: status/body/header/time tests, POST/GET/PATCH/DELETE chain | ✅ | collection (31 status, Content-Type, 2 responseTime) |
| API: POISED areas 5 (>= 4), HTML reports | ✅ | api-postman/newman-report/*.html |
| API: env example placeholders only | ✅ | api-postman/SQ_HelioFi_local.postman_environment.example.json |
| UI: specs, POM, fixtures, command, intercept | ❌ | ui-cypress/ empty |
| Exploratory: >= 2 charters, session notes | ❌ | exploratory/charters, session-notes empty |
| Exploratory: bug reports | ✅ | exploratory/bug-reports/BUG-01..03.md |
| evidence/unit, evidence/api real outputs | ✅ | evidence/unit, evidence/api |
| evidence/ui, evidence/exploratory | ❌ | empty |
| AI_USAGE_LOG, README run commands | ✅ | docs/AI_USAGE_LOG.md, README.md |
| No node_modules/.env tracked | ✅ | `git ls-files` grep empty |
| Pyramid unit > API > UI (planned 26 > 24 > 0) | ⚠️ | holds, but UI plan empty |
| Tracked coverage/ and newman-report html modified by this run | ⚠️ | git status: 3 report files changed |

## 3. Points at risk
1. UI level absent (plans, specs, POM, evidence): Partner B, biggest gap. Add 4 smoke / 10 regression cases and Cypress suite.
2. Exploratory charters + session notes missing: add >= 2 charters with heuristics and notes.
3. evidence/ui and evidence/exploratory empty: save headless run and session outputs.
4. Pyramid margin thin (26 vs 24): fine, UI cases will lower it correctly.
5. Reports regenerated: commit refreshed newman-report only if intended.

## 4. Risk coverage (all mapped cases ran green)
- R1 cross-tenant: API-RG-07, 10, 11
- R2 auth bypass/injection: API-SM-01, SM-06, RG-09, RG-12
- R3 bill periods: UT-SM-01..03, UT-RG-01..09
- R4 invalid input: UT-SM-04, UT-RG-10..16, API-RG-01..04, 15, 16
- R5 Growatt 429: UT-SM-05, 06, UT-RG-17..20
Caveat: per-case pass mapped from suite pass; Summary sheet Status counts are formulas, not read.
