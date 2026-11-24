# Bug Report BUG-01 — Portal-Invited Client Email Permanently Locked (`readOnly`) Without Recovery Path

| Field | Details |
| --- | --- |
| **Bug ID** | `BUG-01` |
| **Title** | Auto-checked portal invitation (`create_access: true`) permanently locks client email to `readOnly` even if mistyped or email delivery fails |
| **Found In** | Exploratory Session `S-03` — Charter `CH-03` (*Follow the Data* & *Constraints* heuristics) |
| **Reported By** | Jose Ricardo Pacheco Chanico & Patrick Rafael Ortiz Meron (2026-11-23) |
| **Environment** | HelioFi Frontend v2.0 (`http://127.0.0.1:5175`, branch `ordinario`) + Django/DRF API (`http://localhost:8000`, Python 3.12.16, PostgreSQL 16) |
| **Severity** | **Medium** (Functional workflow block when correcting a mistyped client email) |
| **Priority** | **High** (Installers capture client data rapidly in the field; typos are common) |
| **Status** | Open — Regression guard automated |
| **Fed Back Into Regression** | **`UI-RG-13`** (`ui-cypress/cypress/e2e/regression/clients_crud_and_validation.cy.js`) |

## Preconditions
1. Authenticated as an active `INSTALLER` (local installer account, address redacted).
2. Navigated to **Comercial → Clientes** (`/quoting/clients`).

## Steps to Reproduce
1. Click **Nuevo cliente** to open the creation drawer.
2. Enter a client name (e.g., `Cliente Portal Typo`) and type an email address containing a typo (e.g., `cliente.typo@gmial.com`).
3. Observe that the checkbox **Crear acceso para el cliente** automatically switches from disabled/unchecked to **checked** (`wantsAccess = hasEmail && (accessChoice ?? true)` in `ContactForm.tsx`).
4. Click **Guardar** and dismiss the confirmation screen (**Listo**).
5. Locate the newly created client row (`Invitado` chip) and click **Editar** to fix the mistyped email domain (`gmial.com` → `gmail.com`).

## Expected Result
While the client's portal invitation is still pending (`access_status === 'invited'`, before the client has ever activated their account) — or if the invitation email failed to send (`setup_email_sent: false`) — the installer should be able to either update the mistyped email address or revoke the pending invitation so the email can be corrected.

## Actual Result
- `POST /api/v1/quoting/contacts/` immediately creates a `CustomUser` record (`role = 'CLIENT'`, unusable password) and links `quoting_contact.client_user_id`.
- In `ContactForm.tsx` (`const emailLocked = contact !== null && contact.access_status !== 'none'`), **Editar cliente** renders the `Correo` input with `readOnly` and displays `"El correo no se puede cambiar mientras el cliente tiene acceso."`, while `ContactSerializer.validate()` also rejects email updates with HTTP `400`.
- If the installer already created a quoting project for this client, deleting the contact to recreate it is also blocked with HTTP `409 Conflict` (`"Este cliente tiene proyectos. Bórralos o reasígnalos antes de eliminarlo."`), leaving no UI recovery path.

## Evidence
- Live UI & API state inspection in Exploratory Session `S-03`; regression test **`UI-RG-13`** verifies the `invited` read-only lock behavior (`evidence/ui/ui_regression_headless_2026-11-23.png`), and `409` delete protection is captured in `evidence/exploratory/s03_follow_the_data_409_conflict_linked_project.png`.
