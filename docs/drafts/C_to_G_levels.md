# C–G. Plans and levels — DRAFT (Claude). Humans rewrite for Project_Document.pdf.

## C. Test plan design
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

## D. Unit testing with Jest (`unit-jest/`)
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

## E. API testing with Postman + Newman (`api-postman/`)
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

## F. UI testing with Cypress (`ui-cypress/`) — `<Partner B rewrites>`
- **Version and specs:** Cypress 16.3.0. Specs in `cypress/e2e/smoke` (5 tests) and `cypress/e2e/regression` (13 tests). Config runs smoke before regression.
- **POM:** `LoginPage`, `NavBar`, `ClientsPage`. Selectors live only in `pages/`, in priority `[data-test]` → `#id` → `[role]`. The `data-test` attributes were added to the frontend.
- **Commands:**
  - `cy.login`, `cy.loginBySession` (`cy.session`);
  - factory `cy.createClientEntity`, dual `cy.getByTest`, child `.normalizedText`;
  - credentials via `cy.env`, with logging off.
- **Fixtures:** `users.json` (sync, decision-table logins) and `cy.fixture('clients')` (async).
- **`cy.intercept`:** spies on 201/200/204; stubs for 500 + retry, 401 expiry and an empty list.
- **Result:** 18/18 headless (smoke 5/5, regression 13/13). UI-RG-13 was added from exploratory BUG-01.

## G. Exploratory testing (`exploratory/`) — `<Partner B rewrites>`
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
