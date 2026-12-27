# NEXUS BANK — Smart Digital Banking & Financial Intelligence Platform

A **simulated** digital banking web application built as a full-stack portfolio project.
It never connects to real bank accounts and never moves real money — all customers,
accounts, and transactions are fictional.

## Tech stack

| Layer     | Technologies |
|-----------|--------------|
| Frontend  | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Recharts, TanStack Query, Axios, React Hook Form, Zod |
| Backend   | Java 21, Spring Boot 3, Spring Security, JWT, Spring Data JPA, Hibernate *(planned)* |
| Database  | PostgreSQL, Redis *(planned)* |
| Cloud     | AWS, Docker, GitHub Actions, Git & GitHub |
| AI        | LLM API integration through the backend — financial insights & banking assistant |

## Repository structure

```
frontend/   React 19 + TypeScript + Vite (this repo, in progress)
backend/    Spring Boot API (planned)
```

## Getting started (frontend)

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Other scripts: `npm run typecheck`, `npm run build`.

## Design system

Premium fintech palette, defined once in `frontend/src/index.css` (Tailwind v4 `@theme`):

| Token        | Value     | Usage |
|--------------|-----------|-------|
| Navy         | `#14213D` | Primary text, brand panels, dark surfaces |
| Blue         | `#3B82F6` | Primary actions, accents, highlights |
| Background   | `#F5F7FB` | App background |
| White        | `#FFFFFF` | Cards and surfaces |
| Typography   | Inter     | Whole application |

Reusable shadcn/ui-style components live in `frontend/src/components/ui/`.

## Screen roadmap (one screen at a time)

- [x] **01 — Authentication / Login** (demo sign-in, password visibility, demo credentials)
- [x] **02 — MFA verification step** (6-digit OTP, resend countdown, trust device, mock verifier)
- [x] **03 — Customer dashboard** (sidebar, top bar, summary cards, accounts, 6-month chart, transactions, quick actions — module routes are marked placeholders)
- [x] **04 — Accounts module** (list with search/filter, details, activity with filters, statements with preview + mock CSV download)
- [x] **05 — Money transfers** (form with validation, review with fictional fee, simulated confirmation, downloadable receipt)
- [x] **05b — Beneficiaries & transactions** (payee CRUD with confirmation dialog, full transaction history with search/date/category/status/direction filters, pagination, details pages, mock CSV export)
- [x] **06 — Financial analytics** (12-month deterministic dataset, summary KPIs, income/expense line chart with 6M/12M + date-range filters, spending donut, category breakdown with progress bars, rule-based insights)
- [x] **06b — Budget management & savings goals** (monthly category budgets with derived spending, edit/history and limit warnings; savings goals with LKR progress, simulated contributions and completion states)
- [x] **07 — AI banking assistant** (`/assistant`: deterministic mock chat, suggested questions, conversation history, clear/retry states, responsive design, and informational-only guardrails)
- [x] **08 — Employee portal** (`/employee`: separate responsive operations layout, role-aware demo navigation, customer statistics/search/profiles, verification queue with mock approve/reject actions, and operational activity)
- [x] **09 — Fraud investigation module** (`/employee/fraud` and `/employee/fraud/:alertId`: fictional alert filtering, mock 0–100 risk/classification display, suspicious transactions, customer context, investigation notes, and mock review actions)
- [x] **10 — Super admin portal** (`/admin`: separate responsive administration layout, dashboard metrics and activity chart, customer/employee search and filters, user details with simulated status/role actions, role permission management, searchable audit logs, and mock system monitoring)

### Fraud prototype integration boundary

The fraud UI uses the transport-neutral contract in `frontend/src/services/fraud.service.ts`.
The current implementation is an in-memory mock adapter; a future Spring Boot backend can
replace it with an authorized API adapter without changing the reusable components. Risk
scores and Low/Medium/High/Critical classifications come from `frontend/src/mocks/fraud.mock.ts`.
They are demo-supplied values, not output from a financial-crime detection algorithm. The
employee role selector and navigation are presentational only; real access and review actions
require backend authorization.

### Admin prototype integration boundary

The admin UI uses the transport-neutral contract in `frontend/src/services/admin.service.ts`.
Its current adapter is entirely in-memory: user status changes, employee role assignments,
role permission edits, audit events, and service health are simulated. A future Spring Boot
backend must provide authorized APIs before these controls or metrics represent real user
administration or production monitoring.

## Disclaimer

This is an educational and portfolio project. All data is fictional. It must not be used
for real banking activity of any kind.
