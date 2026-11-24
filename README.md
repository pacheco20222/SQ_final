# SQ Project — Pyramid-Driven Quality on HelioFi OS

Software Quality, period 202660, Group 1. Team: `<Partner A>`, `<Partner B>`.
SUT: HelioFi OS (solar monitoring + quoting). Django REST API + React UI.

## Folder map
| Folder | Level / content |
| --- | --- |
| `unit-jest/` | Unit tests (Jest). `src/` = HelioFi TS modules under test, `__tests__/smoke`, `__tests__/regression`, `__tests__/fixtures` |
| `api-postman/` | API tests: Postman v2.1 collection, env example, `data/*.csv`, `newman-report/` |
| `ui-cypress/` | UI tests (Cypress). Specs live in `ui-cypress/cypress/e2e/{smoke,regression}`, POM in `cypress/pages` |
| `exploratory/` | `charters/`, `session-notes/`, `bug-reports/` |
| `evidence/` | Real run outputs per level |
| `docs/` | `Test_Plans.xlsx`, `AI_USAGE_LOG.md`, `drafts/`, final PDF + slides |
| `.claude/` | `/sq-present` live-demo skill and `sq-auditor` quality-gate agent (declared AI use) |

## Prerequisites (versions used)
Node 24.17.0, npm 11.13.0, Docker. SUT: Python 3.12, Django 5.2.18, PostgreSQL 16, Redis 7 (all in Docker).

## 1. Start the SUT
```bash
cd heliofi_backend            # branch ordinario-pacheco
docker compose up -d          # API at http://localhost:8000/api/v1
# add QA_ADMIN_PASSWORD, QA_INSTALLER_PASSWORD, QA_CLIENT_PASSWORD to heliofi_backend/.env, then:
docker compose exec api python manage.py seed_qa   # 4 QA users + asset QA-001 (re-run before each suite run)
```

## 2. Unit (Jest)
```bash
cd unit-jest && npm install
npm test                 # all
npm run test:smoke
npm run test:regression
npm run test:coverage    # report: unit-jest/coverage/lcov-report/index.html (threshold 70% enforced)
```

## 3. API (Postman + Newman)
```bash
cd api-postman && npm install
cp SQ_HelioFi_local.postman_environment.example.json SQ_HelioFi_local.postman_environment.json
# fill the <...> passwords in the copy (git-ignored), same values as the backend .env
npm run api:smoke
npm run api:regression
npm run api:data         # data-driven, data/asset_boundaries.csv
```
Reports: `api-postman/newman-report/*.html` (bodies/headers redacted with `skipSensitiveData`).
Postman app: Import the collection + your local env, then use the Runner.

## 4. UI (Cypress)
`<Partner B: install + smoke/regression headless commands, cypress.env.json from example>`

## Notes
- Tests run only against the local SUT, never the deployed site.
- `npm audit` warnings come from Jest/Newman's own dependencies; the only fix downgrades the tools. Accepted: dev-only, local, trusted inputs.
- Secrets live only in git-ignored files (`.env`, `*_local.postman_environment.json`, `cypress.env.json`).
