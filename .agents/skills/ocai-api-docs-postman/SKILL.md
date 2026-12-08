---
name: ocai-api-docs-postman
description: >-
  Maintains synchronized API documentation, OpenAPI 3.0 spec, database schema
  docs, sample seed JSON, and the Postman Collection & Environment in docs/ and
  postman/. Use after adding or modifying endpoints, DTOs, or schemas.
---

# API Documentation & Postman Workflow

## Authoritative Artifacts

- `docs/DATABASE_SCHEMA.md` — Collections, fields, types, constraints, and indexes.
- `docs/openapi.yaml` — OpenAPI 3.0.3 contract for all Customer, Auth, and Admin endpoints.
- `docs/API_DOCUMENTATION.md` — Human-readable endpoint guide with sample payloads and error codes.
- `docs/sample-data.json` — Strictly fictional sample dataset matching `backend/src/seed/sampleData.ts`.
- `postman/OCAI_Awards_2026.postman_collection.json` — Postman Collection v2.1 with automated test scripts (`pm.test(...)`) and auto-captured JWT/ID environment variables.
- `postman/OCAI_Awards_2026.postman_environment.json` — Local environment template (`baseUrl = http://localhost:5000/api`).

## Synchronization Checklist

1. Every endpoint in `backend/src/routes/` MUST appear in `docs/openapi.yaml`, `docs/API_DOCUMENTATION.md`, and `postman/OCAI_Awards_2026.postman_collection.json`.
2. Include automated Postman assertions for:
   - Auth register/login token extraction (`userToken`, `adminToken`)
   - Active awards fetch + pagination metadata validation
   - Minor (`8-17`) nomination rejection without guardian (400) & acceptance with guardian (201)
   - Duplicate category rejection (409) and 3rd distinct category rejection (400)
   - RBAC guard (customer blocked from `/api/admin/dashboard` with 403)
   - Admin accept/reject with remarks & award activate/deactivate
3. Never commit real secrets or production URLs in Postman files; keep fictional demo credentials documented clearly for local testing only.
