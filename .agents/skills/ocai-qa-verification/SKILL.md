---
name: ocai-qa-verification
description: >-
  Automated testing, build verification, and 100-mark assessment rubric check
  for the OCAI Awards 2026 project. Use before submitting or after completing a
  feature across backend/ or frontend/.
---

# QA Verification & Assessment Rubric Audit

## Test Commands

Run from each folder independently:

### Backend (`backend/`)
1. `npm install`
2. `npm run typecheck` — verifies TypeScript types (`tsc --noEmit`)
3. `npm test` — executes Vitest + Supertest integration & business-rule tests
4. `npm run build` — compiles production JS to `backend/dist/`

### Frontend (`frontend/`)
1. `npm install`
2. `npm run typecheck` — verifies React + TypeScript types (`tsc -b --noEmit`)
3. `npm test` — executes Vitest + React Testing Library component & form tests
4. `npm run build` — verifies Vite production bundle (`frontend/dist/`)

## Mandatory Test Coverage

- **Auth & RBAC**: Register, duplicate email rejection, login, logout token revocation, `/api/auth/me`, 401 without token, 403 for customer accessing `/api/admin/*`.
- **Business Logic**:
  - Max 2 distinct award categories per user (3rd distinct category fails)
  - Duplicate nomination in same category fails
  - Age group `8-17` fails without guardian and succeeds with guardian
  - Unique `OCAI-2026-XXXX` Nomination ID generated automatically
  - Inactive award category cannot receive nominations
- **Admin Operations**: Dashboard counts, search/filter/pagination, accept/reject with remarks, create/edit/toggle award category, view user details + associated nominations.
- **Frontend**: Login/register validation, award search/filter, conditional guardian fields toggling on `8-17`, My Nominations rendering, Admin review modal.

## Assessment Rubric Mapping (100 Marks)
- Application functionality (20)
- Backend development and API architecture (20)
- Database design and business logic (15)
- Frontend development and UI/UX (15)
- Code quality and architecture (15)
- Authentication and authorization (10)
- Testing and documentation (5)

Check every row in [docs/ASSESSMENT_CHECKLIST.md](../../../docs/ASSESSMENT_CHECKLIST.md) before preparing the demo video and submission zip/repo.
