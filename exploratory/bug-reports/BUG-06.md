# BUG-06 — Duplicate inverter serial accepted for the same installer

| Field | Value |
| --- | --- |
| Severity / Priority | Major / High |
| Found by | API test API-RG-16 (Newman), 2026-11-23 |
| Endpoint | `POST /api/v1/assets/` as `qa.installer` |
| Risk | R-03 invalid input accepted |
| Former ID | BUG-03 (renumbered at merge; Partner B owns BUG-01..03). Newman output in `evidence/api/*_before_fix.txt` still shows the old ID |
| Status | Fixed on `ordinario-pacheco` (backend `f32670a`), verified by retest |

**Steps:** send a valid asset reusing the serial `QA-001` the installer already owns.
**Expected:** 400 with an `inverter_serial` field error.
**Actual (before fix):** 201 Created, row saved. Evidence: `evidence/api/newman_regression_before_fix.txt`.
**Root cause:** serializer had no duplicate-serial check.
**Fix:** reject a serial already on one of the requesting user's **active** assets (create and PATCH). Scoped to own assets so the error never reveals another tenant's serial; reuse after soft delete allowed.
**Confirmation:** API-RG-16 passes; Django test `apps/assets/tests/test_asset_input_bounds.py` added (full backend suite 1075 OK). Evidence: `evidence/api/newman_regression_run.txt`.
