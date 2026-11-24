# A. Cover, SUT and scope — DRAFT (Claude). Humans rewrite for Project_Document.pdf.

## Cover
| Field | Value |
| --- | --- |
| Project | Pyramid-Driven Quality: Test Strategy, Automation & Exploration of HelioFi OS |
| Course | Software Quality — Ordinary Project, period 202660, Group 1 (Tue/Thu) |
| Team | `<Partner A name>`, `<Partner B name>` |
| Date | `<delivery date>` |

## SUT: HelioFi OS
- **Purpose:** B2B solar-leasing platform for Mexico. Monitors solar plants and quotes new systems against the CFE (Mexico's federal electricity utility) tariff.
- **Users / roles:**

| Role | Can do |
| --- | --- |
| ADMIN | Manage user accounts |
| INSTALLER | Register and monitor own plants, quote clients |
| CLIENT | See own plant and savings |

- **Main features:** asset (plant) registration, monitoring readings, alerts, CFE bill intake, proposal (quote) builder, public proposal link.
- **Stack:**

| Layer | Technology |
| --- | --- |
| UI | React 18 + TypeScript + Vite |
| API | Django 5.2 + Django REST Framework 3.18, JWT auth |
| Data | PostgreSQL 16, Redis 7 |
| Workers | Celery (vendor polling) |

- **Run locally:** `docker compose up -d` in `heliofi_backend/` (API `http://localhost:8000/api/v1`), then `docker compose exec api python manage.py seed_qa` (test users + asset `QA-001`).
- **Permission:** our own project (Partner A is a co-owner). Tested on throwaway branch `ordinario-pacheco`; production never touched.

## Architecture + test-level overlay
```mermaid
flowchart LR
  U[Browser UI<br/>React SPA] -->|HTTPS JSON + JWT| A[REST API<br/>Django DRF]
  A --> D[(PostgreSQL)]
  A --> R[(Redis)]
  W[Celery worker] --> R
  W --> D
  subgraph JEST[Unit · Jest]
    L1[parsePeriods] --- L2[validateForm] --- L3[registerGrowattPlants]
  end
  L1 -.business logic inside.-> U
  P[API · Postman/Newman] ==> A
  C[UI · Cypress] ==> U
  E[Exploratory · all layers] -.-> U & A
```
Export to PNG with mermaid.live (or draw.io) for the document.

## Scope
| In scope | Why |
| --- | --- |
| CFE bill period parser (`parsePeriods`) | Wrong kWh → wrong sizing and quote (R3) |
| Public proposal form validation | Client-facing input (R4) |
| Growatt batch registration with 429 retry | Plants silently lost (R5) |
| Auth (JWT login, token checks) | Security gate for every call (R2) |
| Assets API: CRUD + role rules | Tenant isolation (R1), input validation (R4) |
| UI login, assets, proposal flows | `<Partner B fills>` |

| Out of scope | Why |
| --- | --- |
| Real vendor clouds (Huawei, Growatt, LuxPower) | Third party, daily quota, not testable locally |
| Email delivery (Resend/SMTP) | Third party; test mode only |
| Production deployment, Nginx, CI/CD | Not part of the course; no prod access needed |
| Celery schedules and load testing | Time; not required by brief |
| PDF rendering of proposals | Low risk vs time; visual output |
