# OCAI Awards 2026 – Nomination & Management System

Full-stack MERN (**MongoDB, Express.js, React.js, Node.js, TypeScript**) application built for **IdiaOne Events – Internal Assessment (Round 02)**, packaged with separate `frontend/` and `backend/` folders, Postman collection, API/DB documentation, automated tests, and Antigravity development skills/workflows.

> **Disclaimer**: Uses strictly fictional sample data only (`@ocaiawards-demo.example`). Never connected to any production application.

---

## Project Structure

```text
Idiaone-events/
├── backend/                  # Node.js + Express + TypeScript + Mongoose REST API
│   ├── src/
│   │   ├── config/           # Environment & MongoDB connection
│   │   ├── models/           # User, AwardCategory, Nomination, Counter, RevokedToken
│   │   ├── validators/       # Zod request validation schemas
│   │   ├── middleware/       # JWT auth, RBAC authorize, validate, global error handler
│   │   ├── services/         # Business logic & MongoDB queries
│   │   ├── controllers/      # Express HTTP controllers
│   │   ├── routes/           # Modular API routers (/api/auth, /awards, /nominations, /admin)
│   │   ├── seed/             # Fictional sample dataset & CLI seeder
│   │   └── utils/            # AppError, pagination, JWT helpers, Nomination ID generator
│   └── tests/                # Vitest + Supertest + mongodb-memory-server tests
├── frontend/                 # React 18 + TypeScript + Vite + Tailwind CSS
│   └── src/
│       ├── api/              # Typed Fetch API client
│       ├── context/          # AuthContext (JWT persistence & category quota)
│       ├── components/       # Layout, ProtectedRoute, reusable UI modals/badges/pagination
│       ├── pages/customer/   # AwardsPage, Login, Register, Dashboard, Nominate, MyNominations
│       ├── pages/admin/      # AdminDashboard, AdminNominations, AdminAwards, AdminUsers
│       └── tests/            # Vitest + React Testing Library tests
├── postman/                  # Postman Collection v2.1 & Local Environment JSON
├── docs/                     # DATABASE_SCHEMA.md, API_DOCUMENTATION.md, openapi.yaml, sample-data.json
├── .agents/                  # Antigravity workspace skills, hooks, and workflow scripts
└── AGENTS.md                 # Workspace engineering & business-rule guidelines
```

---

## Prerequisites

- **Node.js** `>= 18.0.0` (LTS recommended)
- **npm** `>= 9`
- **MongoDB** (local `mongod` on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

---

## Quick Start Installation

### 1. Configure & Start the Backend (`backend/`)

```bash
cd backend
npm install
copy .env.example .env   # On macOS/Linux: cp .env.example .env
npm run seed             # Seeds fictional sample users, awards, and nominations
npm run dev              # Starts Express API on http://localhost:5000
```

### 2. Configure & Start the Frontend (`frontend/`)

```bash
cd frontend
npm install
copy .env.example .env   # Optional: Vite proxies /api to http://localhost:5000 automatically
npm run dev              # Starts React app on http://localhost:5173
```

---

## Fictional Seed Credentials (Local Testing)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@ocaiawards-demo.example` | `Admin@2026` |
| **Customer** | `priya.nair@ocaiawards-demo.example` | `Demo@2026` |
| **Customer** | `rohan.kulkarni@ocaiawards-demo.example` | `Demo@2026` |

---

## Running Automated Tests & Typechecks

### Backend Tests
```bash
cd backend
npm run typecheck
npm test
npm run build
```

### Frontend Tests
```bash
cd frontend
npm run typecheck
npm test
npm run build
```

---

## Core Business Rules Implemented (Backend & Frontend)

1. **Max 2 Distinct Award Categories**: A registered user can nominate in at most 2 distinct award categories.
2. **Duplicate Prevention**: Blocked at both service logic and MongoDB compound unique index levels (`submittedBy + awardCategory`, and `awardCategory + email`).
3. **Minor Guardian Enforcement (`8-17` years)**: Parent/legal guardian fields appear conditionally on the frontend and are strictly required by backend validation when `ageGroup === "8-17"`.
4. **Unique Nomination ID**: Generated automatically on the backend using an atomic sequence counter (`OCAI-2026-0001`, ...).
5. **Server-Side Pagination, Search & Filtering**: Implemented across public awards, customer nominations, admin nominations, admin awards, and admin user listings.
6. **JWT Authentication & RBAC**: `bcryptjs` password hashing, token revocation on `POST /api/auth/logout`, and strict `admin` role guards on `/api/admin/*`.

---

## Postman & API Documentation

- Import `postman/OCAI_Awards_2026.postman_collection.json` and `postman/OCAI_Awards_2026.postman_environment.json` into Postman.
- Full endpoint reference: [docs/API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) & [docs/openapi.yaml](./docs/openapi.yaml).
- Database schema & sample JSON: [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) & [docs/sample-data.json](./docs/sample-data.json).
- Demo video walkthrough script: [docs/DEMO_WALKTHROUGH.md](./docs/DEMO_WALKTHROUGH.md).
