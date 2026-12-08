# Demo Video Walkthrough Script (3–5 Minutes)

1. **Introduction & Architecture (30s)**:
   - Show separate `backend/` and `frontend/` folders, plus `postman/`, `docs/`, and `.agents/` workflow skills.
2. **Customer Registration & Dynamic Award Listing (60s)**:
   - Browse public awards at `/`, demonstrate live search, track filter, and pagination.
   - Register or sign in (`priya.nair@ocaiawards-demo.example`), show protected Dashboard with `X / 2` category quota.
3. **Nomination Form & Business Rules (90s)**:
   - Select age group `8-17` -> show Parent/Legal Guardian section appearing automatically.
   - Submit nomination -> show auto-generated `OCAI-2026-XXXX` Nomination ID.
   - Demonstrate duplicate-category & 2-category limit enforcement in UI + Postman/backend response.
   - Open **My Nominations** to view ID, status, and remarks.
4. **Admin Dashboard & Management (90s)**:
   - Sign in as Admin (`admin@ocaiawards-demo.example`).
   - Show KPI stats (Total Users, Nominations, Pending, Accepted, Rejected).
   - Filter nominations, inspect nominee + guardian details, Accept/Reject with remarks.
   - Create an award category & toggle Active/Inactive in Award Management.
   - Open User Management -> inspect user details & associated nominations.
5. **Automated Tests & Postman (30s)**:
   - Show `npm test` passing in `backend/` and `frontend/`, and Postman collection import.
