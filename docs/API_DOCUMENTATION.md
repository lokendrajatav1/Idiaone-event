# API Documentation – OCAI Awards 2026

Base URL (Local): `http://localhost:5000/api`

All responses follow a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Descriptive status message",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 12,
    "totalPages": 2,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

Error responses use `"success": false`, `"code"`, `"message"`, and optional `"errors"` array.

## Authentication Endpoints

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a customer account and receive JWT |
| `POST` | `/api/auth/login` | Public | Authenticate customer or admin and receive JWT |
| `POST` | `/api/auth/logout` | Bearer JWT | Revoke current JWT token |
| `GET` | `/api/auth/me` | Bearer JWT | Fetch current user profile and nomination quota |

## Public & Customer Endpoints

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check |
| `GET` | `/api/awards` | Public | List active award categories (`page`, `limit`, `search`, `track`, `sortBy`, `sortOrder`) |
| `POST` | `/api/nominations` | Bearer JWT | Submit nomination (`nominationType`, `nomineeName`, `awardCategory`, `ageGroup`, `mobile`, `email`, `socialProfileUrl`, `biography`, conditional `guardian` for `8-17`) |
| `GET` | `/api/nominations/me` | Bearer JWT | List current user's nominations (`page`, `limit`, `search`, `status`) |

### Backend Business Rules Enforced on `POST /api/nominations`
- `404 AWARD_NOT_FOUND` / `400 AWARD_INACTIVE`: Award must exist and be active.
- `409 DUPLICATE_NOMINATION`: Same user cannot nominate twice in the same category.
- `409 DUPLICATE_NOMINEE_IN_CATEGORY`: Same nominee email cannot be nominated twice in the same category.
- `400 CATEGORY_LIMIT_EXCEEDED`: User cannot nominate in more than 2 distinct award categories.
- `400 VALIDATION_ERROR`: `guardian` (`fullName`, `relationship`, `mobile`, `email`) required when `ageGroup === "8-17"`.

## Admin Endpoints (Requires `Bearer JWT` + `role === "admin"`)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Summary stats (users, total/pending/accepted/rejected nominations, award totals, breakdown) |
| `GET` | `/api/admin/nominations` | Filter/search/paginate all nominations (`status`, `awardCategory`, `ageGroup`, `nominationType`, `search`, `page`, `limit`) |
| `PATCH` | `/api/admin/nominations/:id/status` | Accept or Reject nomination with `adminRemarks` (remarks required when rejecting) |
| `GET` | `/api/admin/awards` | List all award categories including inactive (`isActive`, `track`, `search`, `page`, `limit`) |
| `POST` | `/api/admin/awards` | Create a new award category |
| `PATCH` | `/api/admin/awards/:id` | Edit award details, eligibility criteria, or activate/deactivate (`isActive`) |
| `GET` | `/api/admin/users` | Paginated registered users with nomination counts (`search`, `role`, `page`, `limit`) |
| `GET` | `/api/admin/users/:id` | Detailed user profile, category quota, and associated nominations |
