---
name: ocai-frontend-portal
description: >-
  Guides React 18, TypeScript, Vite, and Tailwind CSS UI/UX development for the
  OCAI Awards 2026 Customer Portal and Admin Dashboard inside frontend/. Use when
  building or updating pages, forms, filters, protected routes, or API clients.
---

# Frontend Customer & Admin Portal (`frontend/`)

## Architecture

```text
frontend/src/
├── api/            # Axios/fetch client, JWT interceptor, endpoint wrappers
├── context/        # AuthContext (token persistence, user profile, logout)
├── types/          # TypeScript contracts matching backend responses
├── components/
│   ├── common/     # Navbar, ProtectedRoute, Pagination, Modal, StatusBadge, Toast
│   ├── awards/     # AwardCard, AwardFilters
│   ├── nominations/# NominationDetailModal
│   └── admin/      # StatCard, AdminNominationModal, AwardFormModal, UserDetailModal
└── pages/
    ├── customer/   # AwardsPage, LoginPage, RegisterPage, DashboardPage, NominatePage, MyNominationsPage
    └── admin/      # AdminDashboardPage, AdminNominationsPage, AdminAwardsPage, AdminUsersPage
```

## Customer Portal Requirements Checklist

1. **Authentication**:
   - `RegisterPage`: fullName, email, mobile, password, confirmPassword with client-side + API field validation.
   - `LoginPage`: email, password, role-aware redirect (`admin` -> `/admin`, `customer` -> `/dashboard`).
   - `Logout`: calls `POST /api/auth/logout`, clears local token/state, redirects cleanly.
   - `ProtectedRoute`: blocks unauthenticated users from `/dashboard`, `/nominate`, `/my-nominations`, and blocks non-admins from `/admin/*`.

2. **Award Listing (`/`, `/awards`)**:
   - Dynamic fetch from `GET /api/awards` with debounced search + eligibility/status query + server-side pagination.
   - Displays Award Title, Description, Eligibility Criteria, and **Nominate Now** button (links to `/nominate?awardId=<id>` or prompts login with redirect).

3. **Nomination Form (`/nominate`)**:
   - Shows remaining distinct category quota (`X of 2 categories used`).
   - Fields: Nominate for (`Self` / `Someone` — pre-fills nominee name/email/mobile when `Self` is selected), Nominee Name, Award Category dropdown (only active categories), Age Group (`8-17`, `18-25`, `26-35`, `36-50`, `50+`), Mobile, Email, Social Media Profile URL, Introduction / Short Biography.
   - **Conditional UI**: When `ageGroup === '8-17'`, smoothly reveals and requires **Parent / Legal Guardian Information** (`fullName`, `relationship`, `mobile`, `email`).

4. **My Nominations (`/my-nominations`)**:
   - Displays `nominationId`, Award Title, Nominee info (`nomineeName`, `nominationType`, `ageGroup`), Submission Date, Status badge (`Pending` / `Accepted` / `Rejected`), Admin Remarks (when reviewed), plus search/filter/pagination.

## Admin Dashboard Requirements Checklist (`/admin/*`)

1. **Dashboard (`/admin`)**: KPI cards for Total Registered Users, Total Nominations, Pending, Accepted, Rejected.
2. **Nomination Management (`/admin/nominations`)**: Search & filter by status/category/ageGroup, server-side pagination, detailed Nominee + Guardian modal, Accept/Reject actions with Admin Remarks.
3. **Award Management (`/admin/awards`)**: Create category modal, Edit details & eligibility criteria, Activate/Deactivate toggle (`PATCH /api/admin/awards/:id`).
4. **User Management (`/admin/users`)**: Searchable/paginated table of registered users; clicking a user opens User Detail modal showing profile info and all associated nominations.
