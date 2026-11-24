---
name: sq-present
description: Live presentation of the Software Quality project. Use when the user says "start the Software Quality testing", "present the project", "next level" or "/sq-present". Runs one test level at a time, summarizes real results, then waits.
---

# Software Quality live presentation

The audience is the professor and the class. Speak in clear, full sentences with
course vocabulary: test case, suite, assertion, smoke, regression, coverage, charter.
Do not use compressed or caveman style here.

## Rules
- Report only what the commands printed. Never invent or round numbers you did not see.
- Never edit tests, plans or evidence during the presentation.
- If a run fails, show the failing test name and assertion, say it plainly and stop. Do not retry silently.
- Never print secrets: do not `cat` env files, `.env` or `cypress.env.json`.
- After each step, stop and wait for the presenter to say "next".

## Step 0 — Preflight (say it in one line)
From the repo root (the folder with `unit-jest/`, `api-postman/`):
```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/healthz   # expect 200
docker exec heliofi_api python manage.py seed_qa                          # known test data
```
If health is not 200, tell the presenter to start the backend (`docker compose up -d`) and stop.

## Step 1 — Unit level (Jest)
```bash
cd unit-jest && npm run test:smoke && npm run test:regression && npm run test:coverage
```
## Step 2 — API level (Postman + Newman)
```bash
cd api-postman && npm run api:smoke && npm run api:regression && npm run api:data
```
## Step 3 — UI level (Cypress, Partner B)
Use the headless smoke and regression scripts in `ui-cypress/package.json`.
## Step 4 — Exploratory
Read `exploratory/charters/`, `exploratory/session-notes/`, `exploratory/bug-reports/`. Do not run anything.
## Step 5 — Quality gate
Delegate to the `sq-auditor` agent. Present its scorecard.

## Summary format after each step (short, then stop)
1. Table: suite | passed / total | time (and coverage % for Jest).
2. What this level proves: the techniques used (EP, BVA, decision table, state transition, POISED) and the risks covered (R-01..R-05, see `docs/Test_Plans.xlsx` → Traceability).
3. One test worth explaining: its ID, what it checks, and why that boundary or rule.
4. Smoke vs regression in one sentence: smoke is the gate, regression is the full re-run.
5. End with: "Ready for the next level when you are."

For Step 2, also mention the defect story: the first run found BUG-04..06.
- Evidence: `evidence/api/*_before_fix.txt` and `exploratory/bug-reports/`.
- The fix was test-first in the backend, then a confirmation retest went green.
