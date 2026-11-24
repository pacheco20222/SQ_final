# Prompt for Claude Design — final presentation deck

Copy everything below the line into Claude Design.

---

Design a 10-slide presentation for a university Software Quality final project. Make it look professional and modern. It is presented live in 10 minutes, then the professor asks questions for 2 minutes.

## Hard rules (graded)
- Exactly 10 slides, 16:9. Export as PDF.
- Every font is 20 pt or larger, including footers and table text.
- No paragraphs. Short bullets, at most ~6 per slide, each one line.
- Use only the facts below. Do not invent numbers, features or results.
- No passwords, tokens or personal emails anywhere.
- Each slide shows its time range (for example `0:00–1:00`) and a page number.

## Style
- Subject: a solar-energy platform (HelioFi OS) tested with the testing pyramid.
- Keep it clean and technical: a dark or light theme with one accent color (solar teal/amber works).
- Diagrams over text:
  - slide 3: the pyramid drawn as a pyramid;
  - slide 2: architecture as boxes with arrows;
  - slide 4: risks as a table.
- Monospace font for commands and test IDs.

## Content, slide by slide

**1 · Title**
- Pyramid-Driven Quality: Test Strategy, Automation & Exploration of HelioFi OS.
- SUT: HelioFi OS v2.0 (B2B solar fleet monitoring & quoter).
- Team 14:
  - Jose Ricardo Pacheco Chanico (Partner A: strategy, Jest, Postman/Newman);
  - Patrick Rafael Ortiz Meron (Partner B: Cypress, exploratory, evidence).
- Software Quality, Period 202660, Group 1 · Universidad Anáhuac Mayab · November 24, 2026.

**2 · 0:00–1:00 · SUT & scope**
- Architecture: React 18 UI (:5175) → Django REST API (:8000, JWT roles) → PostgreSQL 16 + Redis.
- Test levels drawn over it:
  - Cypress + exploratory on the UI;
  - Postman/Newman on the API;
  - Jest on the business logic: CFE bill-period parser, proposal form validation, Growatt 429 retry.
- In scope: JWT auth and role guards · Assets API CRUD + roles · CRM Clients · bill parsing and form validation.
- Out of scope: live Huawei/Growatt clouds (quota) · outbound email · production deploy (local only).
- Test data: `seed_qa` resets QA users, asset QA-001 and 2 clients.

**3 · 1:00–2:00 · Testing pyramid (Mike Cohn)**

| Level | Planned | Actual |
| --- | --- | --- |
| Unit (Jest) | 26 (6 smoke + 20 regression) | 26 · 38 runs via test.each |
| API (Postman/Newman) | 24 (6 smoke + 18 POISED) + CSV 10 rows | 24 |
| UI (Cypress) | 17 | 18 (5 smoke + 13 regression; +1 from BUG-01) |
| Exploratory | 3 charters | 3 sessions |

Why this shape: Jest runs 38 tests in 0.4 s · Newman 25 requests in ~2 s · Cypress 18 tests in ~20 s · each level alone finds ~40% of defects (Capers Jones).

**4 · 2:00–2:30 · Top-5 risks**

| Risk | Scenario | Impact | Levels & cases |
| --- | --- | --- | --- |
| R-01 | Auth/session bypass, bad token, injection | Critical | API-SM-01/06, API-RG-09/12 · UI-RG-01..06 |
| R-02 | Wrong CFE bill periods → wrong quote | Critical | Unit UT-SM-01..03, UT-RG-01..09 |
| R-03 | Invalid input accepted | High | Unit + API (BUG-04..06) + UI-RG-07..10, 13 |
| R-04 | 5xx / 429 lose plants or blank screen | High | Unit UT-RG-17..20 · UI-RG-11..13 |
| R-05 | Cross-tenant leak, mobile layout, ARIA gaps | Medium | API-RG-07/10/11 · UI-SM-03 · CH-02/03 |

**5 · 2:30–3:00 · Smoke vs regression**
- **Smoke:** a build gate where 100% must pass. Broad, shallow critical flows. Examples: UT-SM-01 a valid bill row is parsed · API-SM-01 login returns a token · UI-SM-02 the installer signs in. If it fails, regression does not run.
- **Regression:** protects existing behaviour on every change, using EP, BVA, decision tables and state transitions. Examples: UT-RG-02 13 periods rejected (BVA) · API-RG-10 another tenant's asset → 404 · UI-RG-12 stubbed 500 + retry · UI-RG-13 guard from BUG-01.

**6 · 3:00–6:00 · Partner A: Unit & API**
- **Jest:**
  - AAA structure; smoke and regression folders; frozen and factory fixtures; hooks.
  - Injected mocks (createAsset, sleepFn); test.each BVA; 13 matchers.
  - Cyclomatic complexity: validateForm 12, parser 11.
  - **Result:** 38/38 pass · 91.7% statements · 84.9% branches (70% threshold enforced).
- **Postman + Newman:**
  - v2.1 collection with role tokens; checks on status, body, headers, < 800 ms and JSON schema.
  - Chain: POST → GET → PATCH → DELETE → 404; 6 POISED folders; CSV with 10 boundary rows.
  - **Result:** 18 / 74 / 60 assertions pass. Found BUG-04..06 → fixed test-first → retest green.

**7 · 6:00–9:00 · Partner B: Cypress 16.3 & POM**
- Page objects: Login, NavBar, Clients. Selectors live only in pages/, in the order [data-test] → #id → [role].
- Commands: cy.login, cy.loginBySession, factory cy.createClientEntity(), dual cy.getByTest, child .normalizedText. Secrets come through cy.env with logging off.
- Fixtures: users.json (sync) and cy.fixture('clients') (async).
- cy.intercept: spies on 201/200/204; stubs for 500 + retry and 401 expiry.

**8 · Live demo (Claude Code runs each level, the team explains)**

| Time | Level | Command |
| --- | --- | --- |
| 3:00–4:30 | Unit | `test:smoke · test:regression · test:coverage` |
| 4:30–6:00 | API | `api:smoke · api:regression · api:data` |
| 6:00–7:30 | UI smoke | `cy:smoke` (5/5) |
| 7:30–9:00 | UI regression + quality gate | `cy:regression` (13/13) · sq-auditor scorecard |

Backup if the demo fails: saved run outputs, HTML reports and screenshots in evidence/.

**9 · 9:00–9:30 · Exploratory (charter CH-03)**
- Mission: explore Client → Project flows and responsive tables with API/DB checks and the Device Toolbar.
- Heuristics: CRUD · Selection · Constraints · Follow the Data.
- DevTools checks: Console · Network 400/409 · Slow 3G · cookies · 375×812 · accessibility.
- Findings:
  - BUG-01 (Medium): an invited client's email gets locked. Now automated as UI-RG-13.
  - BUG-02 (Low): English 400 error text on Spanish forms.
  - BUG-03 (Low): no role="alert" on errors.

**10 · 9:30–10:00 · Conclusions**
- **Results (100% pass):** Unit 38/38 at 91.7% statements · API 18 + 74 + 60 assertions · UI 5/5 smoke and 13/13 regression.
- **Defects:** 6 in total, 0 Critical open. The 3 API bugs (BUG-04..06, Major) were fixed and retested. The 3 exploratory bugs (BUG-01..03, UX/accessibility) are still open.
- **Lesson:** automation catches rule and validation defects; exploration finds UX and accessibility issues.
- **Next:** fix BUG-01..03 and add CI running smoke, then regression.
- AI use declared ≤ 40%.
