# BUG-04 — Negative installed capacity accepted

| Field | Value |
| --- | --- |
| Severity / Priority | Major / High |
| Found by | API test API-RG-04 + API-RG-01 row 3 (Newman), 2026-11-23 |
| Endpoint | `POST /api/v1/assets/` as `qa.installer` |
| Risk | R-03 invalid input accepted |
| Former ID | BUG-01 (renumbered at merge; Partner B owns BUG-01..03). Newman output in `evidence/api/*_before_fix.txt` still shows the old ID |
| Status | Fixed on `ordinario-pacheco` (backend `f32670a`), verified by retest |

**Steps:** send a valid SOLIS asset with `installed_capacity_kw: -1` (also -0.01 in the CSV).
**Expected:** 400 with an `installed_capacity_kw` field error.
**Actual (before fix):** 201 Created, row saved. Evidence: `evidence/api/newman_regression_before_fix.txt`.
**Root cause:** serializer had no bounds (only max_digits).
**Fix:** `min_value: 0` on `installed_capacity_kw` (0 stays valid: Growatt pending-capacity placeholder).
**Confirmation:** API-RG-04 + API-RG-01 row 3 passes; Django test `apps/assets/tests/test_asset_input_bounds.py` added (full backend suite 1075 OK). Evidence: `evidence/api/newman_regression_run.txt`.
