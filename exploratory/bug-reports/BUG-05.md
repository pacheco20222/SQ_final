# BUG-05 — Latitude outside -90..90 accepted

| Field | Value |
| --- | --- |
| Severity / Priority | Major / Medium |
| Found by | API test API-RG-01 rows 5 and 7 (data-driven) (Newman), 2026-11-23 |
| Endpoint | `POST /api/v1/assets/` as `qa.installer` |
| Risk | R-03 invalid input accepted |
| Former ID | BUG-02 (renumbered at merge; Partner B owns BUG-01..03). Newman output in `evidence/api/*_before_fix.txt` still shows the old ID |
| Status | Fixed on `ordinario-pacheco` (backend `f32670a`), verified by retest |

**Steps:** send a valid asset with `latitude: 90.01` or `-90.01`.
**Expected:** 400 with a `latitude` field error.
**Actual (before fix):** 201 Created, row saved. Evidence: `evidence/api/newman_data_before_fix.txt`.
**Root cause:** serializer had no bounds (DecimalField(9,6) allows up to ±999.999999).
**Fix:** `min_value/max_value` ±90 on latitude, ±180 on longitude.
**Confirmation:** API-RG-01 rows 5 and 7 (data-driven) passes; Django test `apps/assets/tests/test_asset_input_bounds.py` added (full backend suite 1075 OK). Evidence: `evidence/api/newman_data_run.txt`.
