# AI usage log

One line per working session. Used to fill the mandatory AI declaration (AI must stay at or below 40% of the overall project).

| Date | Partner | Deliverable | What AI generated | What the human changed / validated |
| --- | --- | --- | --- | --- |
| 2026-11-21 | A (Pacheco) | A0 SUT readiness | `seed_qa` command (QA users per role + simulated asset QA-001), dev-only throttle relaxation on branch `ordinario-pacheco`, `SQ_Project/` folder skeleton and `.gitignore` | Pacheco chose the SUT (HelioFi), authorized the throwaway branches, the throttle change and new QA credentials; folder name `SQ_Project` |
| 2026-11-21 | A (Pacheco) | C. Test plans (Unit + API) | Probed local API (found BUG-01..03), proposed 26 unit + 24 API cases in `Test_Plans.xlsx` (Status: Proposed), unit expected values checked against TS source | Pacheco picked modules (parsePeriods, validateForm, registerGrowattPlants), API scope (assets + roles + data-driven), risks R1–R5, bug→fix→retest approach; case-by-case review pending |
| 2026-11-23 | A (Pacheco) | C. Plans review | Set reviewed statuses | Pacheco accepted all 50 proposed cases unchanged |
| 2026-11-23 | A (Pacheco) | D. Jest | `unit-jest/` setup (Babel+Jest pinned), copied TS sources (Growatt refactor: injected createAsset), fixtures, 26 cases (38 tests), real run evidence in `evidence/unit/` | Pacheco chose TS sources + `.test.js` tests (pending professor OK); review of test code pending |
| 2026-11-23 | A (Pacheco) | E. Postman + Newman | Collection v2.1 (Smoke, Regression POISED, DataDriven), env example, CSV (10 rows), Newman scripts; first run found BUG-01..03 (real), bug reports, backend fix with Django tests (TDD), retest all green; evidence in `evidence/api/` | Pacheco approved bug→fix→retest; review of collection scripts pending |
