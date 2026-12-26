# Local Farm-to-Table Organic Produce Marketplace (LFTPM)

A full-stack marketplace connecting local organic farmers directly with consumers, designed with a **Modular Monolith** architecture and **Clean Architecture** principles so each business domain stays cleanly isolated and ready to extract into independent services if scale requires.

> **Current Status:** Project architecture, folder structure, and starter configuration files only. Business features, database tables, API endpoints, and UI pages will be implemented incrementally in subsequent stages.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React (19 installed), TypeScript, Vite, Tailwind CSS v4, React Router DOM, Axios, React Hook Form, Zod, Recharts, Lucide React |
| **Backend** | Python 3.11+ (3.12 in `backend/venv`), FastAPI, Uvicorn, Pydantic V2, SQLAlchemy 2.x, Alembic, PyJWT, Argon2id (`argon2-cffi` / `pwdlib`), `psycopg` v3 |
| **Database & Cache** | PostgreSQL 16+, Redis (caching & Pub/Sub) |
| **Cloud Integrations** | Firebase Cloud Messaging (notifications), Firebase Storage (media & documents) |
| **Testing** | Pytest (backend), Vitest (frontend — to be installed), Playwright (E2E — to be installed) |
| **DevOps & CI/CD** | Docker, Docker Compose, Nginx, GitHub Actions, Ruff, ESLint |

---

## Architecture Overview

The backend follows a **Modular Monolith + Clean Architecture** layout with strict dependency inversion:

```text
API Layer (FastAPI routes, DTO validation)
    └── Service Layer (application workflows & orchestration)
            └── Domain Layer (pure entities, enums, business rules, interfaces)
                    ▲
Repository Layer (SQLAlchemy 2.x implementations of domain interfaces)
Infrastructure Layer (PostgreSQL, Redis, Firebase, WebSockets)
```

- **Dependency Rule:** The `domain/` layer must **never** import FastAPI, SQLAlchemy, Redis, Firebase, or Pydantic schemas.
- **Future Microservice Readiness:** Every business capability lives in its own domain subpackage across layers, communicating through explicit interfaces and service boundaries.

### Core Business Modules

1. **Identity and Access Management (`iam`)** — authentication, tokens, roles, permissions
2. **User and Profile Management (`users`)** — consumer & farmer profiles, addresses, preferences
3. **Product Catalog and Listings (`catalog`)** — organic produce listings, categories, inventory, media
4. **Booking and Order Management (`bookings`)** — cart, reservations, orders, fulfillment lifecycle
5. **Wallet and Transaction Ledger (`wallet`)** — double-entry style ledger, payouts, refunds
6. **Live Collaboration and Chat (`chat`)** — real-time farmer–buyer messaging via WebSockets & Redis Pub/Sub
7. **Notifications (`notifications`)** — in-app notifications & Firebase Cloud Messaging (FCM)
8. **Analytics and Reporting (`analytics`)** — sales, inventory, and marketplace dashboards
9. **Admin and Moderation (`admin`)** — farm verification, listing moderation, disputes, audit logs

---

## Repository Layout

```text
LFTPM/
├── frontend/                   # React + TypeScript + Vite SPA
│   ├── e2e/                    # Playwright end-to-end tests
│   └── src/
│       ├── app/                # App initialization, providers, router
│       ├── assets/             # Static images, icons, logos
│       ├── components/         # Reusable shared UI components
│       ├── features/           # Domain-aligned feature modules
│       ├── hooks/              # Shared custom React hooks
│       ├── layouts/            # Shared page layouts
│       ├── pages/              # Route-level page components
│       ├── services/           # Shared Axios API client & Firebase client
│       ├── types/              # Global TypeScript definitions
│       ├── utils/              # Shared helper utilities
│       └── tests/              # Vitest setup, mocks, and test helpers
├── backend/                    # Python FastAPI Modular Monolith
│   ├── alembic.ini             # Alembic migration configuration
│   ├── migrations/             # Alembic environment & migration versions
│   ├── requirements.txt        # Pinned Python dependencies
│   ├── tests/                  # Unit, integration, and E2E tests
│   └── app/
│       ├── main.py             # FastAPI entry point
│       ├── api/v1/endpoints/   # HTTP routers & route handlers by domain
│       ├── core/               # Settings (config.py) & security helpers
│       ├── domain/             # Pure entities, enums, rules & interfaces
│       ├── schemas/            # Pydantic V2 request/response schemas
│       ├── services/           # Application services & workflows
│       ├── repositories/       # SQLAlchemy repository implementations
│       ├── models/             # SQLAlchemy 2.x ORM models
│       ├── infrastructure/     # Database, Redis cache/PubSub, Firebase, realtime
│       └── workers/            # Background tasks & scheduled jobs
├── deployment/
│   ├── docker/                 # Backend & frontend Dockerfiles
│   ├── nginx/                  # Reverse proxy configuration
│   └── env/                    # Deployment environment examples
├── docs/                       # Architecture, API, DB & deployment docs
├── scripts/                    # Helper automation scripts
├── .github/workflows/          # GitHub Actions CI workflows
├── .env.example                # Root Docker Compose env placeholders
├── docker-compose.yml          # Local multi-service container stack
└── .gitignore                  # Git ignore rules
```

---

## Local Setup & Commands

### 1. Environment Files

Copy the example environment files and replace placeholder values with local settings (never commit `.env` files):

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

### 2. Run Backend Locally

```powershell
cd backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- Health check: http://127.0.0.1:8000/health
- Interactive API docs: http://127.0.0.1:8000/docs

### 3. Run Frontend Locally

```powershell
cd frontend
npm install
npm run dev
```

- Frontend dev server: http://localhost:5173

### 4. Run Full Stack with Docker Compose

```bash
docker compose up --build
```

To include the Nginx reverse proxy on port `80`:

```bash
docker compose --profile proxy up --build
```

### 5. Database Migrations (Alembic)

From `backend/` (once PostgreSQL is running and ORM models are added):

```bash
alembic revision --autogenerate -m "initial schema"
alembic upgrade head
```

---

## Development Guidelines

- Follow **PEP 8** and validate backend code with `ruff check app tests`.
- Keep **TypeScript strict mode** enabled and validate frontend code with `npm run lint` and `npm run build`.
- Never commit secrets, `.env` files, or Firebase service account JSON keys.
- Keep `backend/app/main.py` minimal — mount domain routers from `app/api/v1/` as modules are built.
