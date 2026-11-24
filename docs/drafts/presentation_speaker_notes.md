# Oral Presentation Run-of-Show & Q&A Preparation Guide (Team 14)

**Strict Rules Reminder (Brief Section 8):**
- **NO mobile phones** in hand or on the desk (silenced and put away for both presenters and audience).
- **Hard stop at 10:00** (rehearse to **9:30**). Followed by **2:00** of professor Q&A.
- **Both partners present** and **both must be able to explain every file** (including the other partner's Jest, Newman, and Cypress code).
- **Zero secrets on screen** (`cypress.env.json` and `.env` are git-ignored; passwords use `{ log: false }`).

---

## 1. Minute-by-Minute Speaking Plan (0:00 – 9:30)

| Time | Presenter | Slides / Screen | Key Talking Points (Do NOT read slides verbatim) |
| --- | --- | --- | --- |
| **0:00 – 1:00** | **Partner A (Jose Pacheco)** | Slides 1–2 | Introduce HelioFi OS v2.0 (B2B solar monitoring & Cotizador for Mexican installers), the 3-tier architecture (React/Vite `5175` → Django/DRF `8000` → PostgreSQL 16/TimescaleDB + Redis), and why external vendor quotas (Huawei/NASA/Resend) are out of scope. |
| **1:00 – 3:00** | **Partner A (Jose Pacheco)** | Slides 3–5 | Justify our Mike Cohn pyramid (`26 Unit > 24 API > 18 UI` + `3` Exploratory charters), walk through Top-5 risks (`R-01`..`R-05`), and contrast **Smoke** (fast 100%-pass build gate) vs. **Regression** (deep EP, BVA, Decision Table, State Transition, POISED). |
| **3:00 – 6:00** | **Partner A (Jose Pacheco)** | Slide 6 + Terminal Demo | Show Jest AAA + fixtures + `npm run test:coverage` (≥ 70% statements), then run Newman (`npm run api:smoke` & `npm run api:data` CSV) highlighting POISED folders and `POST→GET→PATCH→DELETE` chaining. |
| **6:00 – 8:45** | **Partner B (Patrick Ortiz)** | Slides 7–8 + Terminal Demo | Explain POM (`LoginPage`, `NavBar`, `ClientsPage` as single source of selectors), `[data-test]` hierarchy, `cy.loginBySession()` using Cypress 16 `cy.env()`, factory command `cy.createClientEntity()`, and `cy.intercept` (`201` spy + `500` stub retry). Run `npm run cy:smoke` (`13s`, 5/5) live in terminal (with `evidence/ui/` ready as offline backup). |
| **8:45 – 9:30** | **Partner B (Patrick Ortiz)** | Slides 9–10 | Present Charter `CH-03` (*Follow the Data*), the 5 DevTools checks, and how `BUG-01` (auto-checked portal access locking mistyped email `readOnly`) was fed back into automated test `UI-RG-13`. Close with `100%` pass rates, `2.32 defects/KLOC`, and next CI steps. |

---

## 2. Quick Q&A Study Guide (Course Units 1.1 – 4.4 & UI)

- **Quality (1.1):** *Weinberg*: "Quality is value to some person." *Correctness* (accurate CFE & pricing math), *Goodness* (clean maintainable architecture, security), *Usefulness* (installers quote faster than Sunwise). *Error* (human mistake in code) → *Defect/Fault* (bug in `ContactForm.tsx` locking email) → *Failure* (observable inability to edit mistyped email in UI).
- **Smoke vs. Regression vs. Confirmation (1.2):** *Smoke* = shallow, broad health check gating the build; *Confirmation (re-testing)* = verifying a specific bug fix works; *Regression* = ensuring changes did not break previously working functionality.
- **Black-Box vs. White-Box Techniques (1.2):** *EP* splits inputs into valid/invalid equivalence classes; *BVA* tests `min-1`, `min`, `max`, `max+1` (`0`, `255`, `256` chars on `Contact.name`); *Decision Table* maps combinations of conditions (`email` × `password`) to actions; *State Transition* tests valid/invalid state changes (`logged out → logged in → 401 expired`, `none → invited`). *Statement vs. Branch coverage*: 70% statement coverage does **not** prove quality (cannot detect missing requirements or untested data combinations); *Cyclomatic Complexity* ($V(G) = D + 1$) gives the minimum number of independent paths for full branch coverage.
- **Metrics (2.1):** *Direct metrics* are measured directly without another attribute (LOC = `1,292`, execution time = `13s` / `37s`, defect count = `3`). *Indirect/derived metrics* combine measurements to estimate quality (`Defect Density = 3 / 1.292 KLOC = 2.32/KLOC`, pass rate, coverage).
- **Factory vs. Helper vs. Custom Command (UI Unit):**
  - *Factory (`buildClient`)*: Pure JS function returning plain test data objects (`{ ...defaults, ...overrides }` + uniqueness counter); **never calls `cy`**.
  - *Helper (`repeatCharToLength`)*: Pure utility/helper logic.
  - *Custom Command (`cy.login`, `cy.loginBySession`, `cy.getByTest`, `.normalizedText`)*: Extends Cypress's asynchronous command chain (parent, dual, or child with `prevSubject`).
- **`cy.intercept()` Spy vs. Stub:** A *spy* observes real network traffic to the Django backend without altering it (`UI-RG-07` verifying HTTP `201`/`200`/`204`), whereas a *stub* replaces the server response (`UI-RG-12` returning synthetic HTTP `500` or `contacts_empty.json`) to test fault-handling states deterministically.
