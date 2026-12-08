# Workspace `.agents` Customizations

This directory configures Antigravity customizations for the **OCAI Awards 2026** MERN assessment:

- `skills/ocai-orchestrator/SKILL.md` — End-to-end 6-phase assessment workflow (`/ocai-orchestrator`)
- `skills/ocai-backend-architecture/SKILL.md` — Express + TypeScript + Mongoose + JWT/RBAC conventions
- `skills/ocai-nomination-rules/SKILL.md` — Business rule specification (2-category cap, duplicates, 8–17 guardian, Nomination ID)
- `skills/ocai-frontend-portal/SKILL.md` — React + Vite + Tailwind Customer & Admin portal guide
- `skills/ocai-api-docs-postman/SKILL.md` — Synchronization between routes, OpenAPI, docs, and Postman collection
- `skills/ocai-qa-verification/SKILL.md` — Automated test suite & 100-mark evaluation rubric audit
- `workflows/develop_ocai_assessment.py` — Dynamic `run_workflow` script for parallel multi-agent review & QA
- `hooks.json` & `scripts/verify-sync.mjs` — Optional lifecycle integrity check (set `"enabled": true` to activate)
