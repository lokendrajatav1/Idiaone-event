# OCAI Awards 2026 – Nomination & Management System (Workspace Rules)

You are working on the **OCAI Awards 2026 – Nomination & Management System** (IdiaOne Events Internal Assessment – Round 02).

## Repository Structure
- `frontend/`: React 18 + TypeScript + Vite + Tailwind CSS customer portal and admin dashboard.
- `backend/`: Node.js + Express + TypeScript + MongoDB/Mongoose REST API and automated tests.
- `postman/`: Postman Collection + Environment (`OCAI_Awards_2026.postman_collection.json`).
- `docs/`: Database schema, OpenAPI spec, API documentation, sample JSON data, and demo walkthrough.
- `.agents/`: Antigravity workspace skills, hooks, and workflow scripts for developing and verifying the project.

## Non-Negotiable Architecture & Business Rules

1. **Separate Frontend & Backend**: Keep `frontend/` and `backend/` strictly decoupled with their own `package.json`, `tsconfig.json`, `.env.example`, and test suites.
2. **Backend-Enforced Business Logic** (never rely on frontend validation alone):
   - **Maximum 2 Distinct Award Categories**: A registered user may submit nominations in at most **2 distinct** `awardCategory` IDs. Reject a 3rd distinct category with HTTP `400` / `409` and a clear error code.
   - **Duplicate Nomination Prevention**: Prevent duplicate nominations by the same user in the same award category (enforced both in service logic and via compound unique index `{ submittedBy: 1, awardCategory: 1 }` on `Nomination`).
   - **Minor Guardian Rule (`8-17` years)**: When `ageGroup === "8-17"`, `guardian` (`fullName`, `relationship`, `mobile`, `email`) MUST be required and validated on both frontend and backend. For adult age groups (`18-25`, `26-35`, `36-50`, `50+`), guardian details are optional/omitted.
   - **Auto-Generated Unique Nomination ID**: Generate a unique, human-readable `nominationId` (format: `OCAI-2026-XXXX`, backed by an atomic MongoDB sequence counter) on the server during creation; ignore any client-supplied ID.
3. **Authentication & RBAC**:
   - Hash passwords with `bcryptjs` (salt rounds >= 10); never return `passwordHash` in any API response.
   - Authenticate via JWT (`Authorization: Bearer <token>`); support explicit `POST /api/auth/logout` token invalidation/client revocation and role guards (`customer` vs `admin`).
   - All `/api/admin/*` endpoints MUST verify both valid JWT and `role === "admin"`.
4. **Required REST API Endpoints**:
   - `POST /api/auth/register`
   - `POST /api/auth/login`
   - `POST /api/auth/logout` & `GET /api/auth/me`
   - `GET /api/awards` (public active categories with search, filter, and server-side pagination)
   - `POST /api/nominations` (authenticated customer submission)
   - `GET /api/nominations/me` (authenticated user's nominations with search, filter, pagination)
   - `GET /api/admin/dashboard` (totals: users, nominations, pending, accepted, rejected)
   - `GET /api/admin/nominations` (all nominations with search, status/category/ageGroup filters, pagination)
   - `PATCH /api/admin/nominations/:id/status` (Accept/Reject + `adminRemarks`)
   - `GET /api/admin/awards`, `POST /api/admin/awards`, `PATCH /api/admin/awards/:id`
   - `GET /api/admin/users`, `GET /api/admin/users/:id` (registered users + user details & associated nominations)
5. **Server-Side Pagination & Filtering**:
   - List endpoints accept `page` (default `1`), `limit` (default `10`, max `100`), `search`, and resource-specific filters, returning structured `{ success, message, data, meta: { page, limit, total, totalPages } }`.
6. **Sample Data Constraint**:
   - Use strictly **fictional sample data** only. Never connect to any external production application or expose real credentials.
7. **Code Quality & Testing**:
   - Validate all incoming payloads with Zod middleware; centralize error handling via `AppError` and global Express error middleware.
   - Whenever modifying models, business logic, or endpoints, update corresponding backend tests (`backend/tests/`), Postman collection (`postman/`), and API docs (`docs/`).
