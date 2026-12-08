---
name: ocai-orchestrator
description: >-
  End-to-end development workflow for the OCAI Awards 2026 MERN Stack
  assessment (IdiaOne Events Round 02). Use when planning, scaffolding,
  implementing, verifying, or preparing submission artifacts across backend/,
  frontend/, postman/, and docs/.
---

# OCAI Awards 2026 – End-to-End Development Workflow

Follow this 6-phase workflow to deliver and verify all requirements from the
**Internal Assessment – Round 02 (OCAI Awards – Nomination & Management System)**.

## Repository Layout

- `backend/` — Node.js, Express, TypeScript, Mongoose, JWT, Zod, Jest/Vitest + Supertest
- `frontend/` — React 18, TypeScript, Vite, Tailwind CSS, React Router, Vitest + RTL
- `postman/` — Importable Postman Collection v2.1 + Environment JSON
- `docs/` — Database schema, OpenAPI 3.0 spec, API guide, sample JSON, demo script

## Phases

### Phase 1: Foundation & Database Modeling (`ocai-backend-architecture`)
1. Verify environment configuration (`backend/.env.example`, `frontend/.env.example`).
2. Define Mongoose schemas with indexes:
   - `User` (`fullName`, `email`, `mobile`, `passwordHash`, `role`: `'customer' | 'admin'`, `isActive`)
   - `AwardCategory` (`title`, `slug`, `description`, `eligibilityCriteria`, `isActive`, `createdBy`)
   - `Nomination` (`nominationId`, `submittedBy`, `awardCategory`, `nominationType`, `nomineeName`, `ageGroup`, `mobile`, `email`, `socialProfileUrl`, `biography`, `guardian`, `status`, `adminRemarks`, `reviewedBy`, `reviewedAt`)
   - `Counter` (atomic sequence for `OCAI-2026-XXXX` Nomination IDs)
   - `RevokedToken` (TTL-indexed JWT revocation records for explicit `POST /api/auth/logout`)

### Phase 2: Backend APIs & Business Rules (`ocai-nomination-rules`)
1. Implement all required endpoints plus supporting admin/session routes:
   - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
   - `GET /api/awards` (active categories, server-side search, filter, pagination)
   - `POST /api/nominations`, `GET /api/nominations/me`
   - `GET /api/admin/dashboard`
   - `GET /api/admin/nominations`, `PATCH /api/admin/nominations/:id/status`
   - `GET /api/admin/awards`, `POST /api/admin/awards`, `PATCH /api/admin/awards/:id`
   - `GET /api/admin/users`, `GET /api/admin/users/:id`
2. Enforce every nomination business rule in `nomination.service.ts` AND Mongoose indexes:
   - Active award category check
   - Duplicate nomination check (`submittedBy + awardCategory`)
   - Maximum **2 distinct award categories** per registered user
   - Required `guardian` details (`fullName`, `relationship`, `mobile`, `email`) when `ageGroup === '8-17'`
   - Server-generated unique `nominationId` (`OCAI-2026-0001`, ...)

### Phase 3: Seed Data & Sample Dataset
1. Maintain fictional-only seed records in `backend/src/seed/sampleData.ts` and `docs/sample-data.json`.
2. Include 1 Admin, 4 Customers, 8 OCAI Awards 2026 categories (7 active, 1 inactive), and sample nominations covering `Pending`, `Accepted`, `Rejected`, `Self`, `Someone`, and `8-17` minor guardian flows.

### Phase 4: Frontend Customer & Admin Portals (`ocai-frontend-portal`)
1. Customer Portal:
   - Public Award Listing with search, category status/eligibility preview, pagination, and "Nominate Now" action
   - Register / Login / Logout with form validation and error banner feedback
   - Protected Customer Dashboard (`X / 2` nomination category quota tracker)
   - Dynamic Nomination Form (conditional Minor Guardian section for `8-17`)
   - My Nominations table/cards with Nomination ID, Award Title, Nominee info, Submission Date, Status, and Admin Remarks
2. Admin Dashboard:
   - KPI summary cards (Users, Total Nominations, Pending, Accepted, Rejected)
   - Nomination Management (search, status/category/ageGroup filters, pagination, detail drawer, Accept/Reject + remarks)
   - Award Management (Create, Edit, Eligibility Criteria, Activate/Deactivate)
   - User Management (Registered users list, User detail modal with associated nominations)

### Phase 5: API Documentation & Postman (`ocai-api-docs-postman`)
1. Keep `docs/openapi.yaml`, `docs/API_DOCUMENTATION.md`, `docs/DATABASE_SCHEMA.md`, and `postman/OCAI_Awards_2026.postman_collection.json` aligned with code.
2. Include automated Postman test assertions for happy paths AND negative business-rule checks (duplicate category, 3rd distinct category, missing guardian for `8-17`, non-admin calling `/api/admin/*`).

### Phase 6: Automated Verification & Submission (`ocai-qa-verification`)
1. Run backend TypeScript typecheck and Vitest/Supertest suite (`npm run typecheck && npm test` inside `backend/`).
2. Run frontend TypeScript typecheck, Vitest component tests, and Vite production build (`npm run typecheck && npm test && npm run build` inside `frontend/`).
3. Verify against the 100-mark evaluation rubric in [ASSESSMENT_CHECKLIST.md](../../../docs/ASSESSMENT_CHECKLIST.md).
