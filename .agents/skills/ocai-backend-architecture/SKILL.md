---
name: ocai-backend-architecture
description: >-
  Guides Express, TypeScript, Mongoose, JWT, RBAC, and server-side pagination
  implementation inside backend/. Use when creating or modifying backend models,
  middleware, validators, services, controllers, or routes.
---

# Backend Architecture & Standards (`backend/`)

## Layered Folder Structure

```text
backend/src/
├── config/         # env validation & MongoDB connection
├── models/         # Mongoose schemas, virtuals, compound indexes
├── validators/     # Zod request schemas (body, query, params)
├── middleware/     # JWT protect, RBAC authorize, validate, errorHandler
├── services/       # Pure business logic & DB queries
├── controllers/    # HTTP request/response adapters
├── routes/         # Express routers mounted under /api
├── seed/           # Fictional sample data & CLI seeder
├── utils/          # AppError, apiResponse, pagination, jwt, nominationId
├── app.ts          # Express app setup (CORS, helmet, morgan, routes, errors)
└── server.ts       # DB connect + HTTP listen + graceful shutdown
```

## Mandatory Engineering Patterns

1. **Response Envelope**:
   Use `sendSuccess(res, statusCode, message, data, meta?)` and `AppError` so all responses follow:
   ```json
   {
     "success": true,
     "message": "Operation successful",
     "data": {},
     "meta": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 }
   }
   ```
   Error responses return `{ "success": false, "message": "...", "code": "...", "errors": [...] }`.

2. **Authentication & RBAC**:
   - Passwords hashed via `bcryptjs` (`SALT_ROUNDS = 12`) in `User` pre-save hook; `passwordHash` uses `select: false`.
   - `protect` middleware validates `Bearer <token>`, verifies JWT signature, checks `RevokedToken` blacklist (for `POST /api/auth/logout`), and attaches `req.user`.
   - `authorize('admin')` rejects non-admin roles with `403 FORBIDDEN`.

3. **Server-Side Pagination & Filtering**:
   - Parse `page` (`>= 1`, default `1`), `limit` (`1..100`, default `10`), `search`, and filter params using `parsePagination(req.query)`.
   - Escape regex metacharacters on `search` strings before building `$regex` queries to avoid ReDoS.
   - Return `meta: { page, limit, total, totalPages, hasNextPage, hasPrevPage }`.

4. **Validation**:
   - Validate `body`, `query`, and `params` via `validate(zodSchema)` middleware before reaching controllers.
   - Reject invalid MongoDB `ObjectId` route params cleanly with HTTP `400`.
