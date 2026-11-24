# Bug Report BUG-02 — Untranslated English DRF Validation Errors Shown in Spanish Client Drawer

| Field | Details |
| --- | --- |
| **Bug ID** | `BUG-02` |
| **Title** | Backend HTTP `400` field validation messages render in English (`"This field may not be blank."`, `"Enter a valid email address."`) inside the Spanish UI |
| **Found In** | Exploratory Session `S-01` — Charter `CH-01` (*Constraints* heuristic & DevTools *Network* check) |
| **Reported By** | Patrick Rafael Ortiz Meron (2026-11-23) |
| **Environment** | HelioFi Frontend v2.0 (`es` locale, `http://127.0.0.1:5175`) + Django/DRF Backend (`LANGUAGE_CODE = 'en-us'`, `http://localhost:8000`) |
| **Severity** | **Low** (Cosmetic / localization inconsistency; validation still blocks invalid data) |
| **Priority** | **Medium** (Primary users are Mexican solar installers working in Spanish) |
| **Status** | Open |
| **Fed Back Into Regression** | Covered by field-error visibility assertions in **`UI-RG-08`**, **`UI-RG-09`**, and **`UI-RG-10`** (`clients_crud_and_validation.cy.js`) |

## Preconditions
1. Authenticated as `INSTALLER` on `/quoting/clients` (UI language `es`).
2. DevTools **Network** tab open.

## Steps to Reproduce
1. Click **Nuevo cliente**.
2. Leave **Nombre** blank and enter a domain-less email such as `cliente@empresa` (which bypasses native HTML5 `<input type="email">` validation because browsers accept `user@host` without a TLD, reaching the Django serializer).
3. Click **Guardar** and inspect both the inline field errors (`#contact-name-error`, `#contact-email-error`) and the `POST /api/v1/quoting/contacts/` `400 Bad Request` response in DevTools Network.
4. Repeat with a `256`-character name (`max_length + 1`).

## Expected Result
Inline validation messages beneath **Nombre** and **Correo** should appear in Spanish matching the rest of the drawer (e.g., *"Este campo es obligatorio."*, *"Ingresa un correo electrónico válido."*, *"Máximo 255 caracteres."*), alongside the Spanish form banner *"No pudimos guardar el cliente. Revisa los campos marcados e intenta de nuevo."*

## Actual Result
- Because `heliofi/settings/base.py` sets `LANGUAGE_CODE = 'en-us'` and `src/pages/quoting/contacts/accessErrors.ts` only translates three custom access strings (`emailTaken`, `emailLocked`, `required`), standard DRF messages render verbatim in English:
  - `#contact-name-error`: `"This field may not be blank."` / `"Ensure this field has no more than 255 characters."`
  - `#contact-email-error`: `"Enter a valid email address."`

## Evidence
- Screenshot: `evidence/exploratory/s01_network_400_untranslated_validation_errors.png`
