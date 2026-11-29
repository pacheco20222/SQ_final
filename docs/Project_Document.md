# Pyramid-Driven Quality: HelioFi OS

Nov 29, 2026

Video Demonstration link: [Video](https://youtu.be/HYzM-5bgDCQ)

## A. Cover, system under test and scope

### A.1 System under test

The main objective is monitoring solar plants already installed and quoting new systems using CFE tariff  (Comisión Federal de Electricidad, Mexico's federal electricity utility). Disclaimer; This software is co-own by Jose Pacheco part of the team for this project, so for this project access is fully authorize to use the source code, database and test data.

So there is no conflict with the main repository of the code, in the backend the branches `ordinario-pacheco, ordinario` (for Patrick) and in the frontend same workflow `ordinario-pacheco` and `ordinario` (for Patrick), this branches work as throwaway branches, here the data-test selectors are added for the Cypress usage. The important note on this is that production, staging, and dev-testing where never integrated or touch. The footer "Producción · v2.0" visible in some screenshots is only a UI label of the build; every test ran against the local Docker copy.

The platform has three roles:

- **ADMIN** administration of the web app such as users and invitations.
- **INSTALLER** Registration and monitoring of solar assets such as solar panels, and quoiting feature for their clients.
- **CLIENT** Can check their own plant and assets.

The core features are registration of existing assets while monitoring their numbers, alerts, quoting with CFE bill intake proposals and a public sharing link all of this package as a CRM for clients.

| Layer | Technology |
| --- | --- |
| User interface | React 18, TypeScript, Vite |
| API | Django 5.2.18, Django REST Framework 3.18.3, JWT via SimpleJWT (refresh cookie), django-axes lockout, auth throttle 10 requests/min |
| Data | PostgreSQL 16, Redis 7 |
| Background jobs | Celery workers for vendor polling |
| Runtime | Docker Compose, local only |

**How to run it.** Run `docker compose up -d` in `heliofi_backend/`; the API answers at `http://localhost:8000/api/v1`. Then run `python manage.py seed_qa`, which creates 4 QA users and the asset QA-001. The frontend runs at `http://127.0.0.1:5175`. The full command list is in the README.

### A.2 Architecture and where each test level acts

The browser SPA calls the Django REST API over HTTPS with JSON and a JWT; the API and the Celery worker both use PostgreSQL and Redis. For the testing of the business logic we use Jest, we specifically chose three business-logic modules inside the SPA, while Newman alongside postman test the actual API, then Cypress tests the UI by moving through the solar asset database (UI in frontend not an actual db), and exploratory sessions cover every layer.  This next chart illustrates the arquitecture we design for this QA, AI helped with this arquitecture and planning, but we are the ones that made the final decision and design.

*Diagram: HelioFi OS architecture with test-level overlay (shown in Project_Document.pdf).*

### A.3 Scope

Scope was chosen by risk (risk IDs are defined in section B.5).

| In scope | Risk |
| --- | --- |
| CFE bill period parser (`parsePeriods`) | R-02 |
| Public proposal form validation (`validateForm`) | R-03 |
| Growatt batch plant registration with HTTP 429 retry (`registerGrowattPlants`) | R-04 |
| Authentication: JWT login and token checks | R-01 |
| Assets API: CRUD and role rules | R-03, R-05 |
| UI: login, route guards, CRM Clients CRUD | R-01, R-03, R-04 |

| Out of scope | Reason |
| --- | --- |
| Real vendor clouds (Huawei, Growatt, LuxPower) | Each of this are third party services and managed their quotas for their APIs differently, can't be tested locally. |
| Email delivery | Third-party service |
| Production deployment, Nginx, CI/CD | It is not in the scope of the project, in addition this project does not touch production related workflows. |
| Celery schedules and load testing | Not required; outside the time box |
| PDF rendering of proposals | Low risk, visual output only |

## B. Test strategy

The pyramid shown in class was use for the strategy stack using 4 levels of this pyramid, in which we included 26 unit cases, 24 API cases, 18 UI cases, 3 exploratory charters on top. The idea is for each level to be able to target their cheapest risk.

### B.1 Test pyramid

The plan followed Mike Cohn's test pyramid: a lot fast, isolation for the low-level tests and small amount of slow end-to-end ones. Our planned expected Unit 26 > API 24 > UI 17. Our finish line was build like this Unit 26 > API 24 > UI 18, this is due to the fact that in exploratory we found a bug we named BUG-01 which was producing a extra regression case (UI-RG-13).

*Diagram: Test pyramid, planned vs actual, with run time per level (shown in Project_Document.pdf).*

There was measuring of run times we indicated the structure that was chosen was optimal. With Jest taking 0.4s for a full test, Newman with a 2s (regression), then as expected Cypress took longer with a 50s. Taking the information from the class slides which tells us that unit about 40%, integration about 40%, system about 42%, reviews about 85%, there is not one level that is enough, this is where the proof of concept of adding the levels stacking them and having exploratory at the top.

### B.2 Testing types per level

| Level | Functional | Non-functional | Change-related |
| --- | --- | --- | --- |
| Unit (Jest) | Business rules and boundaries | None | Smoke, regression |
| API (Postman/Newman) | Status codes, response bodies, role rules | Response time under 800 ms, security headers, JSON-schema contract | Smoke gate before regression; confirmation retest of BUG-04 to BUG-06 |
| UI (Cypress) | User flows, route guards, CRUD | Error recovery with stubbed 500 and 401 responses | Smoke, regression; UI-RG-13 added from BUG-01 |
| Exploratory | Workflow and data checks | Usability, accessibility, DevTools network and console | Findings feed the regression suites |

### B.3 Quality framing

The three lenses from Dan Ashby where uses which is what was learned in class:

- **Correctness:** parsing and validation return exactly the specified values.
- **Goodness:** Security is default in the system. Isolation for tenants and request that have no token returns a 401.
- **Usefulness:** installers can quote clients and register plants without rework.

Mapped to product quality attributes, security is covered by R-01 and R-05, R-02 and R-02 are covered by functionality, reliability covers R-04, a 800 ms response budget for performance, and exploratory sessions check usability.

### B.4 Test design techniques (AI help with the creation of this tables and the organization of them)

| Technique | Where it is applied | Example cases |
| --- | --- | --- |
| Equivalence partitioning | Valid and invalid input classes | UT-SM-01, UT-RG-03, API-RG-15 |
| Boundary value analysis (min−1, min, max, max+1) | 12/13 bill periods; name 120/121; phone 9/10/15/16; capacity −0.01/0; latitude ±90/±90.01; client name 0/255/256 | UT-RG-01, UT-RG-02, UT-RG-10, UT-RG-11, API-RG-01 (CSV), UI-RG-08, UI-RG-09 |
| Decision table | Rule combinations and login outcomes | UT-RG-05, UT-RG-20, UI-RG-01 to UI-RG-04 |
| State transition | Registration states creating, waiting\_rate\_limit, created, failed; session states | UT-RG-17, UT-RG-18, UI-SM-05, UI-RG-05, UI-RG-06, UI-RG-13 |
| Statement and branch coverage | Jest coverage, 70% threshold enforced | Whole unit suite |
| Error guessing | Likely developer mistakes | UT-RG-07, UT-RG-19, API-RG-12, UI-RG-11, UI-RG-12 |
| POISED | API regression folder structure | API-Regression plan |

**Cyclomatic complexity: **Like seen in class complexity (decisions + 1) is the minimum number of test that are needed to be able to achieve full branch coverage for each function. It was useful for the decision of how many cases each unit module required.

| Function | Cyclomatic complexity |
| --- | --- |
| validateForm | 12 |
| parsePeriods | 11 |
| extractErrorMessage | 8 |
| splitCsv | 7 |
| registerGrowattPlants | 6 |
| normalizeDate | 5 |
| mapServerErrors | 4 |
| normalizeDecimal | 3 |
| validDate | 3 |
| hasPendingLocationOrCapacity | 3 |

### B.5 Top five risks

The risks drive scope and priority. Each one is traced to its test cases in the Traceability sheet of `Test_Plans.xlsx`. (This table and excel were implemented alongside AI to keep track, and propose tests but we were the ones to made the calls and decisions not AI).

| ID | Risk | Likelihood | Impact | Levels | Cases |
| --- | --- | --- | --- | --- | --- |
| R-01 | Unauthorized access or a broken JWT/cookie session exposes private quotes and client data | High | Critical | API, UI | UI-SM-02, UI-SM-05, UI-RG-01 to 06; API-SM-01, API-SM-06, API-RG-09, API-RG-12 |
| R-02 | Wrong CFE bill-period inputs feed sizing and produce wrong quotes | Medium | Critical | Unit | UT-SM-01 to 03, UT-RG-01 to 09 |
| R-03 | Invalid input accepted in forms, assets, CRM clients or portal invitations | Medium | High | Unit, API, UI, Exploratory | UT-SM-04, UT-RG-10 to 16; API-RG-01 to 04, 15, 16; UI-SM-04, UI-RG-07 to 10, 13 |
| R-04 | Backend failures (5xx, 429) or empty data lose plants or blank the SPA | Medium | High | Unit, UI, Exploratory | UT-SM-05, UT-SM-06, UT-RG-17 to 20; UI-RG-11 to 13 |
| R-05 | Cross-installer data leakage, broken mobile layout, missing ARIA | Low | Medium | API, UI, Exploratory | API-RG-07, 10, 11; UI-SM-03; CH-02, CH-03 |

### B.6 Tools and environment

| Purpose | Tool and version |
| --- | --- |
| Runtime | Node 24.17.0, npm 11.13.0 (Partner A); Node 26.10.0 on Partner B's Cypress runs |
| Unit tests | Jest 30.5.2 with babel-jest (Babel 7.29 strips TypeScript types) |
| API tests | Postman app; Newman 6.2.3 with htmlextra reporter 1.23.1 |
| UI tests | Cypress 16.3.0 |
| System under test | Python 3.12, Django 5.2.18, DRF 3.18.3, PostgreSQL 16, Redis 7 |

The production site uses docker containers, alongside the staging and the developer branch, so to run the test a copy of the developer branch container was use locally. To no use the actual costumer data a seed file name `seed_qa` was used, and credentials needed for test live in secret files that are git ignored. One disclaimer is the npm audit showing some reports, these reports are accepted and ignored because they have to do with the actual production code that are out of the scope, or simply mis matching versions to make Jest and Newman work with this code. Plus in addition all things are done locally so there is no risk, and the team analyze the fix but would mean either downgrading or re factoring which is a development task for the actual platform outside this scope.

### B.7 Entry and exit criteria

Testing started only when the SUT was healthy (`/healthz` returns 200), `seed_qa` had run, and a smoke suite existed for each level.

| Exit criterion | Result | Met |
| --- | --- | --- |
| Smoke suites 100% pass before regression runs | 100% at every level | Yes |
| Regression ≥ 95% pass, every failure linked to a bug | 100% after fixes; the 3 first-run API failures are BUG-04 to BUG-06 | Yes |
| Statement coverage ≥ 70% in tested modules (target 85%) | 91.66% | Yes |
| No open Critical defects | 0 Critical; 3 Major found and fixed | Yes |
| API responses within 800 ms | About 60 to 100 ms local median | Yes |

## C. Test plan design

Six test plans hold 68 cases, every plan above the brief's minimum, and every case ID appears in the title of its automated test. The plans live in `docs/Test_Plans.xlsx`. There is 68 cases in the six test plans, every plan above the brief's minimum, the case ID shows in the title of the automated test, to check the plan you can go in the repository and download the excel Github link: [excel\_test\_plan](https://github.com/pacheco20222/SQ_final/blob/main/docs/Test_Plans.xlsx) or check it in Google Drive here: [excel\_test\_plan\_drive](https://docs.google.com/spreadsheets/d/1dT7n2khYVV5XCaLTEkjXeMPmNQdEtaw0/edit?usp=sharing&ouid=104940090458484297254&rtpof=true&sd=true)

### C.1 Workbook structure

The workbook has one sheet per plan, this summary sheet basically is formulas over the plan sheets, plus for traceability there is a traceability sheet which is meant to link each risk to their respective case. In the plan sheets there are always the brief columns, which are ID, Title, Level / Suite, Case type, Technique, Preconditions & test data, Steps / Request, Expected result, Priority and Status. There is some dropdowns which for this are the type, status and priority.

| Plan | Cases | Positive / Negative / Edge | Brief minimum | Status |
| --- | --- | --- | --- | --- |
| Unit-Smoke | 6 | 6 / 0 / 0 | 5 | 6 Pass |
| Unit-Regression | 20 | 6 / 7 / 7 | 15 | 20 Pass |
| API-Smoke | 6 | 5 / 1 / 0 | 5 | 6 Pass |
| API-Regression | 18 | 6 / 11 / 1 (all six POISED areas) | 15 | 18 Pass |
| UI-Smoke | 5 | 5 / 0 / 0 | 4 | 5 Pass |
| UI-Regression | 13 | 1 / 8 / 4 | 10 | 13 Pass |

Smoke plans are positive by design, which tells us the critical paths will work before start of the regression. While negative and edge cases will be sitting in the regression plans

### C.2 How the plans were produced

Before any coding or test was done the team wrote the plans. This part was done by one, Jose Pacheco tackle the unit and API levels, which he selected three modules the API scope (assets, roles and a data-driven boundary set), the risks and the bug-fix-retest approach. Here is where AI was use for the coding part, using agentic AI, claude code proposed candidate cases from what Jose Pacheco design in the scope, along with unit expected values checked with the TypeScript code. He then reviewed claude code plan and executed the plan while monitoring claude code work and touching up on the claude code work. Agentic AI was the a helper for the planning and ideas but Jose Pacheco design and approved the plans

This next part is from Patrick Ortiz, he was in charge of the auditing of UI selectors, using AI he got suggestions for candidates for the boundary values, along with login decision tables rules. After this using the UI and the source the cases were appropriately checked, this was before even approving the 5 smoke and 13 regression cases.

### C.3 Example rows

One row per level is shown below; the workbook holds the rest.

| Field | UT-RG-01 | API-RG-04 | UI-RG-09 |
| --- | --- | --- | --- |
| Title | 12 periods (max allowed) are all parsed | Negative capacity rejected (BUG-04) | Client name upper boundary: rejects 256 chars, accepts 255 |
| Level / Suite | Unit / Regression | API / Regression (P, Parameters) | UI / Regression |
| Case type | Edge | Negative | Edge |
| Technique | BVA | BVA | BVA |
| Preconditions & data | `parsePeriods` module | Logged in as qa.installer; `installed_capacity_kw` = −1 | Authenticated installer; `Contact.name` max\_length 255 |
| Steps / Request | Parse 12 valid period lines | POST `{{baseUrl}}/assets/` | Save a 256-char name, then a 255-char name, then delete the record |
| Expected result | 12 rows, no errors | 400 with an `installed_capacity_kw` error | 256 chars: 400 and field error; 255 chars: 201 and row shown |
| Priority | High | High | Medium |
| Status | Pass | Pass (first run returned 201; bug filed, fixed, retested) | Pass |

## D. Unit testing with Jest

Jest suite has 26 cases as 38 executions included, they all pass and have a 91.66% statement coverage with three actual HelioFi business logic modules.

### D.1 Modules under test

| Module | Responsibility | Risk |
| --- | --- | --- |
| `parsePeriods` | Parses CFE bill periods typed or pasted by the installer | R-02 |
| `validateForm` | Validates the public proposal request form | R-03 |
| `registerGrowattPlants` | Registers a batch of Growatt plants, retrying after HTTP 429 | R-04 |

The modules that were use are actual code from the frontend of Heliofi (note it uses TypeScript not JavaScript) which are copied and pasted in `unit-jest/src/` . One change that had to made is a refactoring, having the `createAsset` HTTP call is now classified as dependency injection, since it is no injected, this gives the opportunity for the test to use a mock called instead of actually calling the network. The project required that js files use the `.test.js` but the code stays TypeScript since that is what Heliofi production uses, so Babel was use to strip down the types at run time.

### D.2 Suite organisation

In the repository test were split using the naming convention: `__tests__/smoke` and `__tests__/regression`, following the one file per module logic throughout the repo. This allows the easy usage of scripts with npm using `test`, with this logic the scripts are `test:smoke`, `test:regression` and `test:coverage` this run each suite by its own. Just as seen in class the test use the Arrange, Act and Assert strategy with comments, check a behavior, and it stores the case ID and the technique in the title. `test.each` is use in the boundary tables this explains 26 cases producing 38 executions.

### D.3 Fixtures, hooks, matchers and mocks

- **Fixtures:** The simple fixture is frozen using `Object.freeze`, with the name of `proposal.fixture.js`,  also there is a dynamic fixture named `factories.js`, this dynamic fixture is able to build objects from defaults plus overrides with a counter to get unique values.
- **Hooks:** To build a 12-line and 13 line period inputs once the `beforeAll` hook is used, then `beforeEach` is used to create fresh mocks and a clean form. While `afterEach` calls `jest.clearAllMocks()`.
- **Matchers (15):** toBe, toEqual, toStrictEqual, .not, toHaveBeenCalledTimes, toHaveBeenCalledWith, toHaveBeenNthCalledWith, objectContaining, arrayContaining, resolves, toBeNull, toBeFalsy, toHaveLength, toContain, toMatch and toBeCloseTo.
- **Mocks:** `createAsset` is a `jest.fn()` that rejects once with a 429 and then resolves, which drives the registration state machine through creating, waiting\_rate\_limit and created. The `sleepFn` is mocked too, so the test never waits the real 60 seconds.

### D.4 Results and coverage

| Suite | Executions | Passed | Time |
| --- | --- | --- | --- |
| Smoke | 6 | 6 | 0.23 s |
| Regression | 32 | 32 | 0.19 s |
| Coverage run (all) | 38 | 38 | 0.40 s |

| Coverage metric | Value |
| --- | --- |
| Statements | 91.66% |
| Branches | 84.94% |
| Functions | 88.23% (15 of 17) |
| Lines | 93.63% (103 of 110) |

The team ran a full test suite November 28, 2026, using the `seed_qa`, there is a 100% pass from the 38 using `npm test` in 0.57s giving the same coverage. In November 23 the team ran a smoke and regression split. In the `jest.config.js`, there is a 70% threshold setup globally, so when there is a coverage drop the test will fail. There is two known gaps, which are uncovered because there is no need or it is not a blocker for this project, this is the excepted quote branch in the CSV splitter, and there is fallback path `extractErrorMessage`.

## E. API testing with Postman and Newman

The API suites pass 152 of 152 assertions after fixes, and their first run found three real backend defects (BUG-04 to BUG-06).

### E.1 Collection structure

The collection `SQ_HelioFi` (Postman v2.1) has three folders:

- **Smoke:** 6 requests that gate the regression run.
- **Regression:** a 00-Setup folder that logs in each role, then one folder per POISED area: P-Parameters (3 requests), O-Output (2), I-Interoperability (2), S-Security (4), E-Errors (3) and D-Data (5).
- **DataDriven:** one request driven by a CSV file.

### E.2 Variables and authentication

| Scope | Variables |
| --- | --- |
| Environment (`SQ_HelioFi_local`) | baseUrl, user credentials, authToken, clientToken, installer2Token, qaAssetId, newAssetId |
| Collection | resource, page |
| Local | assetSerial, ddBody |

The committed environment in the github only has placeholder value, for security reasons. To use correct authentication it is set in the collection with `Bearer {{authToken}}`, when login in with the test it stores the token. If the test include a different role it will override it, and in case of 401 there is no auth send at all.

### E.3 Assertions, chaining and dynamic data

- **Collection-level tests** run on every request: response time under 800 ms and a JSON Content-Type.
- **Per-request tests** check the status code and the response body.
- **Contract:** API-RG-05 validates the response against a JSON schema.
- **Security headers:** API-RG-06 checks the expected headers are present.
- **Chaining:** POST creates an asset, GET reads its id, PATCH updates it, GET confirms the change persisted, DELETE returns 204, and a final GET returns 404.
- **Dynamic data:** `uuid` and lodash `_.random` generate unique serials and values.

### E.4 Security cases

| Case | Expected |
| --- | --- |
| No token | 401 |
| Invalid token | 401 |
| Installer reads another installer's asset | 404, so the API does not reveal the asset exists |
| Client tries to PATCH an asset | 403 |
| SQL-injection string in the search parameter | 200 with 0 rows |

### E.5 Data-driven run

In the `data/asset_boundaries.csv` there is 10 rows of valid along with boundary and invalid assets. Each of the rows has `expectedStatus` column, this is for testing the reads through `pm.iterationData`, this way one request will cover all the boundaries.

### E.6 Execution and results

Inside each folder Newman can run using npm scripts such as `api:smoke`, `api:regression` and `api:data`, then in `newman-report/` the cli logs and a htmextra report with the sensitive data being ignored. This same collection can be run using the Postman application with GUI, which can be seen in the live demo video.

| Run | Assertions passed | Time |
| --- | --- | --- |
| Smoke | 18 / 18 (6 requests) | 0.52 s |
| Regression | 74 / 74 (25 requests) | 2.0 s |
| Data-driven (10 iterations) | 60 / 60 (20 requests) | 2.3 s |

For the regression and data driven run they failed the three cases the first time, meaning backend actually accepted negative installed capacity using a latitude outside the −90 to 90, with a duplication inverter serial for that same installer. This was documented as BUG-04 to BUG-06, this was then turn into a fix for the backend and using Django tests in a commit named `f32670a`, then for the second test the regression and data-driven came back green. This is evidence in the `evidence/api/*_before_fix.txt` for proof. One thing to note is that the logs might show the old ID for the bugs being IDs BUG-01 to BUG-03, this is since when merging the two partner parts IDs where also merge.

## F. UI testing with Cypress

The Cypress suites pass 18 of 18 tests headless against the real React UI, Django API and PostgreSQL database.

### F.1 Specs and execution order

| Suite | Spec file | Tests |
| --- | --- | --- |
| Smoke | `cypress/e2e/smoke/smoke_critical_journeys.cy.js` | 5 |
| Regression | `cypress/e2e/regression/auth_and_guards.cy.js` | 6 |
| Regression | `cypress/e2e/regression/clients_crud_and_validation.cy.js` | 7 |

Cypress was configure in a way that it goes for a smoke before the regression, this way if there is a broken critical path the run will stop early. Check the README for the explanation on how the `ui-cypress/cypress/...` has the brief's structure.

### F.2 Page Object Model and selectors

There is three page objects which they hold every selector such as `LoginPage`, `NavBar` and `ClientsPage`. There is no raw selectors in the specs. The priority of this selectors follows what we saw in class, being `[data-test]` first, then `#id`, then `[role]`. With the idea of supporting this, attributes (`data-test`) were added to nine components in the frontend, being

The usage of hooks, `should`, `and` and `expect` assertions was prioritize. Login, TopBar, Sidebar, Contacts, ContactForm, ContactRow, ContactAccessFields, ConfirmDialog and LoadError.

### F.3 Custom commands, factories and helpers

| Kind | Name | Purpose |
| --- | --- | --- |
| Parent command | `cy.login` | Logs in through the UI form |
| Session command | `cy.loginBySession` | Logs in once per role with `cy.session` and `cy.env`, with credential logging off |
| Factory command | `cy.createClientEntity` | Builds client data from `support/factories/client.factory.js` |
| Dual command | `cy.getByTest` | Finds a `data-test` element globally or inside a subject |
| Child command | `.normalizedText` | Returns an element's trimmed, whitespace-normalised text |
| Helper | `clientForm.helper.js` | Fills the client form |

**Why `cy.session`.** The idea behind the **`cy.session`, **is because of the backend security posture, this made the UI logins flaky. The problem specifically is django-axes will lock a account on 5 failures, along with the throttle from the auth allowing 10 request per minute, this made testing the login return 401 and 429. The solution was caching, with a cached session per role would removed the flakiness without having to change backend security controls.

### F.4 Data-driven tests and network control

- **Fixtures:** `users.json` is imported synchronously with the objective of driving the decision-table login cases, for `cy.fixture('clients')` this will load client data asynchronously, then `contacts_empty.json` will feed a empty stub.
- **Spies:** `cy.intercept` waits on the real 201, 200 and 204 responses before asserting.
- **Stubs:** When a 500 response is encounter it will retry, then when 401 the session expired, while a empty client will list check that the SPA recovers and not go blank (R-04).

### F.5 Results

| Suite | Tests passed | Time |
| --- | --- | --- |
| Smoke | 5 / 5 | 4 s (Nov 28 re-run); 13 s in the Nov 23 screenshot |
| Regression | 13 / 13 | 17 s (Nov 28 re-run) |
| Full run | 18 / 18 | About 47 to 50 s (Nov 23) |

Evidence can be seen in the `[evidence/ui/](https://github.com/pacheco20222/SQ_final/tree/main/evidence/ui)`. From the repository or any other evidence can be seen in the evidence folder `[evidence/](https://github.com/pacheco20222/SQ_final/tree/main/evidence)` all of this is inside the repository.

## G. Exploratory testing

The exploratary testing which took 115 minutes in total divided cross three time boxed sessions, even if it was the slower method, it was able to catch three bugs that no script was able to. Which lead to us adding one regression test.

### G.1 Charters

Elisabeth Hendrickson's template was the main guidance which each of the charter follows. This is exploration of a target, with resources, to discover information. The documentation of the charters and notes that were produced during the session can be found in `[exploratory/charters/](https://github.com/pacheco20222/SQ_final/tree/main/exploratory/charters)` and `[exploratory/session-notes/](https://github.com/pacheco20222/SQ_final/tree/main/exploratory/session-notes)`.

| Charter | Explore | With | To discover | Session | Tester | Time-box |
| --- | --- | --- | --- | --- | --- | --- |
| CH-01 | The Clients directory and drawer | Boundary lengths, malformed emails, pasted special characters, transient network states | Validation gaps, localisation mismatches, empty or filtered list defects | S-01, Nov 23, 19:15–19:55 | Patrick | 40 min |
| CH-02 | Auth flows and route guards | DevTools Application storage, Accessibility tree, credential combinations | Session-handling flaws, token exposure, screen-reader barriers | S-02, Nov 23, 20:00–20:35 | Patrick | 35 min |
| CH-03 | Client-to-project workflows and tables | API and PostgreSQL cross-checks, Device Toolbar viewports | State-transition lock-ins, UI/API discrepancies, responsive and table-semantics issues | S-03, Nov 23, 20:35–21:15 | **Patrick, with Pacheco for the API and PostgreSQL cross-checks** | 40 min |

### G.2 Heuristics

The sessions applied four course heuristics:

- **CRUD:** create, read, update and delete each entity, including the session itself.
- **Selection:** none, some and all records, and each role's permissions.
- **Constraints:** field lengths, formats and required values.
- **Follow the Data:** trace one record from the UI through the API to PostgreSQL.

### G.3 DevTools evidence

| DevTools panel | What was checked | Finding | Evidence |
| --- | --- | --- | --- |
| Network | Validation errors from the API | 400 responses show untranslated English DRF messages (BUG-02) | `s01_network_400_untranslated_validation_errors.png` |
| Network | Deleting a client linked to a project | 409 conflict returned and handled | `s03_follow_the_data_409_conflict_linked_project.png` |
| Network throttling | Saving on Slow 3G | Save button stays disabled while the request is in flight | `s01_throttling_slow3g_saving_disabled_state.png` |
| Application | Deleting the refresh cookie | Cookies present before; after deleting them the store is empty and the app returns to login | `s02_application_cookie_deleted_redirect_to_login.png` |
| Device Toolbar | 375×812 mobile | Clients table hides its column headers (BUG-03) | `s03_device_mobile_375x812_clients_hidden_headers.png` |
| Device Toolbar | 768×1024 tablet | Clients table layout | `s03_device_tablet_768x1024_clients_table.png` |
| Accessibility tree | Login error message | Error lacks `role=alert`, so screen readers do not announce it (BUG-03) | `s02_accessibility_login_error_missing_role_alert.png` |
| Console | Errors during all sessions | Reviewed in every session | Session notes |

### G.4 From finding to regression

A bug was found documented as BUG-01 in the session S-03, basically when a client is invited their is a lock to their email, meaning that if the admin had a typo or decides later not to invite such client there is no way to fix the typo or remove the invitation. This was a automation behavior documented as UI-RG-13, noticing a raised in the UI regression that was planned, this was a 12 to 13 cases. This was nothing new or unexpected, the main objective was always this, exploratory would find the unknown, and then automation wiill ensure it does not come back.

## H. Results, defects and conclusions

After the fixes that test pass this includes the 68 automated ones. Along with this there are six defects, three coming from the API that are fixed which are then retested, and three from the exploratory which were documented accordingly, but were not fixed since it requires changin code logic, so that is for Heliofi not for this project.

### H.1 Execution summary

| Level / suite | Planned | Executed | Passed | Failed | Blocked | Time |
| --- | --- | --- | --- | --- | --- | --- |
| Unit smoke | 6 | 6 | 6 | 0 | 0 | 0.23 s |
| Unit regression | 20 (32 executions) | 20 | 20 | 0 | 0 | 0.19 s |
| API smoke | 6 (18 assertions) | 6 | 6 | 0 | 0 | 0.52 s |
| API regression | 18 (74 assertions) | 18 | 18 | 0 | 0 | 2.0 s |
| API data-driven | 10 iterations (60 assertions) | 10 | 10 | 0 | 0 | 2.3 s |
| UI smoke | 5 | 5 | 5 | 0 | 0 | 4 s |
| UI regression | 12 planned + 1 from BUG-01 | 13 | 13 | 0 | 0 | 17 s |
| Exploratory | 3 charters | 3 sessions, 115 min | Not applicable | 3 defects found | 0 | 115 min |

All suites were re-run on November 28, 2026, from a fresh `seed_qa`; the times above come from that run, except the unit split times (November 23). The API regression and data-driven suites failed three cases on their first run. Those failures were real defects (BUG-04 to BUG-06), not test errors; the backend was fixed and the suites retested green.

### H.2 Defects

| ID | Title | Severity / Priority | Found by | Status | Feedback into tests |
| --- | --- | --- | --- | --- | --- |
| BUG-01 | Portal-invited client email is locked read-only, with no edit or revoke path when mistyped | Medium / High | CH-03, S-03 | Open (accepted, guarded) | Automated as UI-RG-13 |
| BUG-02 | English DRF 400 messages shown in the Spanish client drawer | Low / Medium | CH-01, S-01 | Open | Field-error assertions in UI-RG-08 to 10 |
| BUG-03 | Login error lacks `role=alert`; mobile Clients table hides column headers | Low / Low | CH-02, CH-03 | Open | Planned UI-RG-14 once fixed |
| BUG-04 | Negative installed capacity accepted by POST /assets/ | Major / High | API-RG-04, CSV | Fixed, retested | Django test added |
| BUG-05 | Latitude outside −90 to 90 accepted | Major / Medium | API-RG-01 CSV rows 5 and 7 | Fixed, retested | Django test added |
| BUG-06 | Duplicate inverter serial accepted for the same installer | Major / High | API-RG-16 | Fixed, retested | Uniqueness scoped to the installer's own assets |

For each of this bugs that were found a report was made in md, which they can be found in `[exploratory/bug-reports/](https://github.com/pacheco20222/SQ_final/tree/main/exploratory/bug-reports)` correctly indication what the bug is, how it can be reproduce, and what it should have return along with the actual result, plus a severity rating with he evidence. As mention before some bugs were left often by the team, since requires actual code editing and touches important code logic from the actual codebase. One thing to note on the logs from Newman may show different names since this was before the merging of both Jose Pacheco and Patrick Ortiz work.

### H.3 Metrics

The metrics follow course unit 2.1.

| Metric | Kind | Value |
| --- | --- | --- |
| Pass rate | Direct | 100% in every suite after fixes |
| Execution time per suite | Direct | See H.1 |
| Defects by severity | Direct | 0 Critical, 3 Major (all fixed), 1 Medium, 2 Low |
| UI defect density | Direct | 3 defects / 1.292 KLOC of the 9 tested components = 2.32 defects per KLOC |
| Code coverage | Indirect | 91.66% statements, 84.94% branches |
| Cyclomatic complexity | Indirect | 3 to 12 per function (see B.4) |

Coverage measures what code ran, not whether results are right, so it is read together with the assertion results above.

### H.4 Conclusions

- **Plan first, then automate.** It is important to plan and decide before even writing a line of code helping with having small UI level and avoiding end-to.end tests that repeated unit checks.
- **Security shapes test design.** The actual good security of the backend made the team have to rely on the `cy.session`, which is not a bad thing is something to take into account that made the UI suite stable.
- **Automation and exploration find different defects.** There is key difference with automation and exploratory both have their strength, automated allowed to confirmed specification in a fast manner and it was able to catch three data validation defects. While exploratory being slower it was able to find bugs that no script would have been able to find. So both are great and necessary for testing.

The final pyramid is 26 unit > 24 API > 18 UI cases, plus 3 exploratory charters.

Next steps for automation:

1. End-to-end tests for the proposal editor and the public share link (R-01, R-02).
2. Automated accessibility checks with `cypress-axe` (BUG-03).
3. A GitHub Actions gate: smoke on every pull request, regression nightly.

### H.5 Evidence screenshots

The screenshots below come from the real runs stored in `evidence/`.

#### Unit (Jest)

![Jest coverage summary: 91.66% statements, 84.94% branches](../evidence/unit/jest_coverage_report_2026-11-28.png)

*Figure 1. Jest coverage summary for the three modules (run of November 28, 2026).*

![Jest line coverage for parsePeriods](../evidence/unit/jest_coverage_parsePeriods_2026-11-28.png)

*Figure 2. Line-by-line coverage of parsePeriods.ts.*

#### API (Newman)

![Newman smoke dashboard: 18 assertions, 0 failed](../evidence/api/newman_smoke_report_2026-11-28.png)

*Figure 3. Newman htmlextra report, Smoke folder: 18 assertions, 0 failed, 519 ms.*

![Newman regression dashboard](../evidence/api/newman_regression_report_2026-11-28.png)

*Figure 4. Newman htmlextra report, Regression folder: 74 assertions, 0 failed.*

![Newman data-driven dashboard](../evidence/api/newman_data-driven_report_2026-11-28.png)

*Figure 5. Newman htmlextra report, DataDriven folder: 10 iterations, 60 assertions, 0 failed.*

#### UI (Cypress)

![Cypress smoke run: 5 passing](../evidence/ui/ui_smoke_headless_2026-11-23.png)

*Figure 6. Cypress smoke suite, headless: 5 of 5 passing (November 23, 2026).*

![Cypress regression run: 13 passing](../evidence/ui/ui_regression_headless_2026-11-23.png)

*Figure 7. Cypress regression suite, headless: 13 of 13 passing.*

![Cypress full run summary: 18 passing](../evidence/ui/ui_full_headless_summary_2026-11-23.png)

*Figure 8. Cypress full run summary: 18 of 18 passing.*

#### Exploratory sessions

![s01_network_400_untranslated_validation_errors.png](../evidence/exploratory/s01_network_400_untranslated_validation_errors.png)

*Figure 9. S-01: the Spanish client drawer shows English DRF messages after a 400 response (BUG-02).*

![Client drawer in saving state under Slow 3G](../evidence/exploratory/s01_throttling_slow3g_saving_disabled_state.png)

*Figure 10. S-01: under Slow 3G throttling the Save button shows "Guardando..." and stays disabled.*

![Login page with required-fields error](../evidence/exploratory/s02_accessibility_login_error_missing_role_alert.png)

*Figure 11. S-02: login error message, which the Accessibility tree showed has no role=alert (BUG-03).*

*Figure 12. S-02: Firefox DevTools Storage panel. First image: the session cookies (refresh\_token, refresh\_csrf) before deletion. Second image: after deleting them, the store is empty and the app is back on the login page.*

![s02_application_cookie_deleted_redirect_to_login.png](../evidence/exploratory/s02_application_cookie_deleted_redirect_to_login.png)

![s02_application_cookie_deleted_redirect_to_login2.png](../evidence/exploratory/s02_application_cookie_deleted_redirect_to_login2.png)

![Clients page at 375x812](../evidence/exploratory/s03_device_mobile_375x812_clients_hidden_headers.png)

*Figure 13. S-03: Clients page at 375×812; the mobile card layout drops the column headers (BUG-03).*

![Clients table at 768x1024](../evidence/exploratory/s03_device_tablet_768x1024_clients_table.png)

*Figure 14. S-03: Clients table at 768×1024.*

![Delete blocked because the client has projects](../evidence/exploratory/s03_follow_the_data_409_conflict_linked_project.png)

*Figure 15. S-03 Follow the Data: deleting a client with linked projects returns 409 and a clear message.*

## I. AI usage declaration

Team use agentic AI tools such as Claude Code (Anthropic) as a tool, the main purpose was helping with the technical development, setting up tools, writing code along with the team from the team design, and with the writing of this documentation and all the documentation regarding the tests. While AI was use the team was the one that guided the AI, and made the decisions which includes the modules, scope, risks, strategies and system under test, the team estimates AI usage at 35% overall, below the 40% limit the professor allowed for this project. All the contributions, code written and text written by AI the team reviewed it carefully and made changes appropriately, Partner B ran the Cypress suites and the exploratory sessions himself; the unit and API suites were run through Claude Code under Partner A's supervision, and every result was checked against the saved evidence. The sessions were recorded and can be found in `[docs/AI_USAGE_LOG.md](https://github.com/pacheco20222/SQ_final/blob/main/docs/AI_USAGE_LOG.md)`.

| Area | AI tool and how it was used (Claude Code) | How the team validated it | Estimated % AI (Not of the entire project but the section of the test) |
| --- | --- | --- | --- |
| SUT readiness | Wrote the `seed_qa` command, a dev-only throttle relaxation and the folder skeleton | Partner A chose the SUT, authorised the throwaway branches, the throttle change and the QA credentials | 50% |
| Test strategy and risks | Drafted strategy text and computed cyclomatic complexity from the source | Partner A and Partner B defined and unified risks R-01 to R-05 and chose the levels, scope and techniques | 30% |
| Test plans, unit and API | Proposed the 26 unit and 24 API candidate cases from the team's scope, with unit expected values checked against the source | Partner A selected the modules, API scope, risks and fix strategy, then reviewed and accepted the cases | 50% |
| Test plans, UI | Suggested candidate boundary values, login decision-table rules and the workbook layout | Partner B checked every case against the live UI and source, added `data-test` hooks and approved the 18 UI cases | 25% |
| Jest suite | Set up Jest and Babel, wrote fixtures and test code, refactored `createAsset` for injection | Partner A chose the modules and the TS-source approach, reviewed the code, ran the suite and can explain every test | 60% |
| Postman / Newman suite | Built the collection, environment example, CSV data and Newman scripts; drafted bug reports and the backend fix with Django tests | Partner A approved the bug-fix-retest approach, reviewed the requests, ran the suites in Newman and the Postman Runner, and verified the fix | 60% |
| Cypress suite | Generated initial page-object scaffolding, the `cy.session` helper and factory command boilerplate | Partner B adapted selectors and assertions to the real Spanish UI, ran the suites and verified 18/18 with no hard-coded secrets | 35% |
| Exploratory testing | Prepared charter and bug-report templates | Partner B ran every session (Partner A joined S-03 for the API and database cross-checks), captured the evidence and promoted BUG-01 to UI-RG-13 | 10% |
| Evidence and re-runs | Re-ran the unit and API suites from a fresh `seed_qa` on Nov 28 and rendered the report screenshots, under Partner A's supervision | Partner A checked every number against the saved outputs; Partner B captured the Cypress and exploratory screenshots | 40% |
| Project document and slides | Drafted the document prose, tables and the slide layout | Both partners rewrote the prose in their own words, kept some tables and short lines, and decided the content | 40% |
| Live presentation and video | Drafted the video script | Both partners present, run the demos and answer questions | 15% |

**Overall estimated AI use (max 40%): 35%. How it was computed:** Each area's share was weighted by its rubric weight (presentation 30%; strategy, plans, Jest, Postman, Cypress and exploratory 10% each; evidence 5%; delivery and declaration 5%). The result is about 32%, which the team rounds up to **35%** to stay conservative, below the 40% limit.
