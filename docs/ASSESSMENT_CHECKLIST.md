# Assessment Evaluation Rubric & Submission Checklist

## 100-Mark Rubric Coverage

| Parameter | Marks | Implemented Evidence |
| :--- | :---: | :--- |
| Application functionality | 20 | Customer Portal (Auth, Awards search/filter, Nomination form, My Nominations) + Admin Portal (Dashboard, Nominations, Awards, Users) |
| Backend development & API architecture | 20 | Modular `backend/src/` (`models/`, `controllers/`, `routes/`, `services/`, `validators/`, `middleware/`) with pagination & consistent envelopes |
| Database design & business logic | 15 | Mongoose schemas, compound unique indexes, max 2 distinct categories, duplicate prevention, conditional `8-17` guardian validation, atomic `OCAI-2026-XXXX` ID |
| Frontend development & UI/UX | 15 | React 18 + TypeScript + Tailwind CSS responsive UI, clean tables, modals, quota tracker, conditional minor-guardian fields |
| Code quality & architecture | 15 | Strict TypeScript, Zod schemas, centralized `AppError` handler, no dead wrappers or bloated abstractions |
| Authentication & authorization | 10 | `bcryptjs` hashing, JWT bearer auth, `RevokedToken` logout blacklist, `customer` vs `admin` RBAC |
| Testing & documentation | 5 | Backend unit + Supertest/`mongodb-memory-server` tests, Frontend Vitest/RTL tests, Postman collection, OpenAPI, DB schema, README |

## Submission Deliverables
- [x] Separate `backend/` and `frontend/` folders
- [x] `docs/DATABASE_SCHEMA.md` and `docs/sample-data.json`
- [x] `postman/OCAI_Awards_2026.postman_collection.json` & environment
- [x] `docs/openapi.yaml` and `docs/API_DOCUMENTATION.md`
- [x] `README.md` with setup, seed, and test commands
- [ ] Run `npm install` and tests locally + record demonstration video ([DEMO_WALKTHROUGH.md](./DEMO_WALKTHROUGH.md))
