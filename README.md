# PHOStudent

PHOStudent is the Provincial Health Office school health portal. Authorized staff use it to register students, review QR registrations, record school health services, and prepare reports. Administrators manage portal accounts, school assignments, and module permissions.

The frontend uses React, TypeScript, Vite, and Tailwind CSS. The backend uses Express and TypeScript with PostgreSQL. The two projects have their own npm scripts and lockfiles.

## Repository structure

```text
PHO-StudentBased/
├── .gitignore
├── README.md
├── LICENSE
├── frontend/
│   ├── public/                    Static assets served directly
│   ├── scripts/                   Executable frontend checks
│   ├── src/
│   │   ├── main.tsx               React entry point
│   │   ├── App.tsx                Route definitions and portal layout
│   │   ├── Login.tsx              Sign-in screen and public policy links
│   │   ├── index.css              Tailwind styles, theme tokens, and print rules
│   │   ├── App.css
│   │   ├── assets/                Images and other bundled assets
│   │   ├── components/
│   │   │   ├── admin/             School assignment and permissions UI
│   │   │   ├── charts/            Reusable charts and progress indicators
│   │   │   ├── common/            Navigation, route guards, and shared UI
│   │   │   └── forms/             Forms for the five school health modules
│   │   ├── context/               Mock data provider
│   │   ├── contexts/              Authentication and session state
│   │   ├── lib/                   Access, session, QR, and address helpers
│   │   ├── pages/
│   │   │   ├── admin/             Account, school, module, and system management
│   │   │   ├── public/            QR registration, support, setup, and policies
│   │   │   ├── reports/           Report views and target revision forms
│   │   │   ├── superuser/         Provincial dashboard and module dashboards
│   │   │   ├── teacher/           School dashboard, registry, and QR review queue
│   │   │   ├── RegistrationForm.tsx
│   │   │   ├── RegistrationPaperPacket.tsx
│   │   │   └── AccessDenied.tsx
│   │   ├── services/              API clients and photo upload integration
│   │   ├── types/                 Student, access, module, and report types
│   │   ├── utils/                 Constants and mock data
│   │   └── interface.ts           Additional shared frontend interfaces
│   ├── .env.example               Frontend environment template
│   ├── index.html                 Vite HTML entry point
│   ├── vite.config.ts             Build settings and local API proxy
│   ├── eslint.config.js
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   ├── package.json
│   └── package-lock.json
└── backend/
    ├── data/                      Source data for the barangay import
    ├── database/
    │   ├── schema.sql              Baseline PostgreSQL schema
    │   ├── seed.sql                Initial data for database setup
    │   ├── migrations/             Numbered schema and data changes
    │   └── verification/           SQL queries for checking migrations
    ├── scripts/                   Standalone utilities and browser checks
    ├── src/
    │   ├── index.ts               Express application, API mounts, and health check
    │   ├── config/                Public registration configuration
    │   ├── controllers/           Request handling and input validation
    │   ├── database/              PostgreSQL connection and migration code
    │   ├── middleware/            Session checks, permissions, and school scope
    │   ├── routes/                HTTP methods, paths, and middleware wiring
    │   ├── scripts/               Migration, maintenance, and test entry points
    │   ├── services/              Reporting, account setup, and other business logic
    │   ├── types/                 Access, registration, and health record contracts
    │   └── utils/                 Database checks and test guards
    ├── .env.example               Backend environment template
    ├── tsconfig.json
    ├── package.json
    └── package-lock.json
```

## Portal areas

| Route | What users do there | Where to start in the frontend |
| --- | --- | --- |
| `/Login` | Sign in and open the public policies | [Login.tsx](frontend/src/Login.tsx) |
| `/teacher` | Open the School Nurse Dashboard, manage the school registry, and work through QR invitations and submissions | [pages/teacher](frontend/src/pages/teacher/) |
| `/superuser` | Open the provincial dashboard and module dashboards, and work with students and reports within granted access | [pages/superuser](frontend/src/pages/superuser/) |
| `/admin` | Manage users, school assignments, module permissions, support, invitation rules, and session settings. Review audit logs and manage report targets. | [pages/admin](frontend/src/pages/admin/) |
| `/registration-form` | Register a student directly with authorized portal access | [RegistrationForm.tsx](frontend/src/pages/RegistrationForm.tsx) |
| `/register/:token` | Submit a QR registration for review | [PublicRegistration.tsx](frontend/src/pages/public/PublicRegistration.tsx) |
| `/contact` and `/account-setup` | Ask for help or access, and complete account setup through an issued link | [pages/public](frontend/src/pages/public/) |

The school staff and superuser portals reuse the [clinical forms](frontend/src/components/forms/) for Patient Information, Oral Health, Deworming, Immunization, and Vital Signs. The [reports pages](frontend/src/pages/reports/) provide consolidated reports and target revisions. Each portal opens its dashboard or available features according to the signed-in user’s access.

## How a request reaches the database

1. [App.tsx](frontend/src/App.tsx) selects a page. [AuthContext.tsx](frontend/src/contexts/AuthContext.tsx) supplies session and access state, and [ProtectedRoute.tsx](frontend/src/components/common/ProtectedRoute.tsx) checks access for protected screens.
2. The page calls an API client in [frontend/src/services](frontend/src/services/). The [shared client](frontend/src/services/api.ts) sends the portal session token on authenticated requests. Public forms use a separate client.
3. [backend/src/index.ts](backend/src/index.ts) mounts the API under `/api/v1`, with `/api` also available for compatibility. The [route modules](backend/src/routes/) wire handlers to the appropriate [middleware](backend/src/middleware/) for session, role, module permission, and school-scope checks.
4. [Controllers](backend/src/controllers/) validate requests and either query PostgreSQL directly or call a [service](backend/src/services/) for shared operations. [db.ts](backend/src/database/db.ts) provides the PostgreSQL connection pool.

| API area | Main paths under `/api/v1` | What it handles |
| --- | --- | --- |
| [Authentication](backend/src/routes/AuthRoutes.ts) | `/auth` | Login, logout, current user, and session activity |
| [Student records](backend/src/routes/StudentRoutes.ts) and [lookups](backend/src/routes/LookupRoutes.ts) | `/students`, `/lookup` | Student registry, student context for forms, and geography and school lookups |
| [QR registration](backend/src/routes/RegistrationRoutes.ts) | `/public/registration-invitations`, `/registration-invitations`, `/registration-submissions` | Public submissions enter the review queue. Authorized reviewers decide whether to approve or reject them. |
| Health modules | `/modules/patient-info`, `/modules/oral-health`, `/modules/deworming`, `/modules/immunization`, `/modules/vital-signs` | Module-specific records and operations |
| [Dashboards](backend/src/routes/DashboardRoutes.ts), [reports](backend/src/routes/ReportRoutes.ts), and [targets](backend/src/routes/ReportTargetRoutes.ts) | `/dashboard`, `/reports/:moduleSlug`, `/report-targets/:moduleSlug` | Dashboard data, report previews and exports, and revisions to report targets |
| [Administration](backend/src/routes/AdminRoutes.ts) | `/admin` | Account and permission management, school and module settings, audit logs, and support review |
| [Public support](backend/src/routes/PublicSupportRoutes.ts) and [setup](backend/src/routes/AccountSetupRoutes.ts) | `/contact`, `/auth/account-setup` | Support reports, access requests, and password setup through a setup link |

The server also exposes `/healthz` for readiness checks. After a frontend build, Express serves `frontend/dist` and returns the frontend entry page for UI routes so direct links and reloads work.

## Database and configuration

- [`schema.sql`](backend/database/schema.sql) defines the baseline geography, school, account, student, and clinical tables. [`seed.sql`](backend/database/seed.sql) supplies initial data for database setup.
- [Numbered migrations](backend/database/migrations/) build on the baseline with access grants, QR intake, reporting, audit, session, support, and other changes. The [migration code](backend/src/database/) and [command scripts](backend/src/scripts/) handle selected upgrade and maintenance tasks.
- [Backend environment settings](backend/.env.example) cover the PostgreSQL connection, session signing, public registration settings, and support email configuration. [Frontend environment settings](frontend/.env.example) cover the API base URL and optional Cloudinary photo uploads.

## Run locally

Use Node.js 24 and npm. In a fresh checkout, install the dependencies in `frontend/` and `backend/` with `npm ci`. Follow the [backend setup guide](backend/SHARED_DATABASE_DEVELOPMENT.md) for approved environment configuration. The local API can connect to shared Aiven data, so keep write tests on the verified disposable database.

From the repository root, run the API and frontend in separate terminals.

```powershell
npm --prefix backend run dev
```

```powershell
npm --prefix frontend run dev
```

Open [Login](http://localhost:5173/Login). Vite forwards API requests to the backend on port `3000` when the frontend uses the relative `/api/v1` base URL.

## Public policies

Both policy links appear below the sign-in form and open without an account.

| Page | Route | What it covers |
| --- | --- | --- |
| Privacy Policy | `/privacy-policy` | Information collected, how it is used, who can access it, and how to ask PHO a privacy question |
| Cookie Policy | `/cookie-policy` | Browser storage for sign-in, Remember me, and refreshing student lists across tabs |

Use [Contact & Support](http://localhost:5173/contact) for general privacy questions. The [policy text](frontend/src/pages/public/PolicyPages.tsx) marks the official privacy contact and request process, the basis for using information, retention and deletion, live providers, and hosting or service cookies for PHO review.

## Build and check the application

```powershell
npm --prefix frontend run build
npm --prefix backend run build
npm --prefix frontend run lint
```

The frontend build writes to `frontend/dist`. The backend build compiles TypeScript to `backend/dist`, and `npm --prefix backend start` runs the compiled API. The full list of runnable checks and maintenance commands lives in the [frontend package manifest](frontend/package.json) and [backend package manifest](backend/package.json).

To check the policy pages, open each link from Login while signed out at a narrow phone width and a desktop width. Reload each policy directly, then use **Back to Login**. From the Privacy Policy, check that **Contact & Support** opens the public support form.
