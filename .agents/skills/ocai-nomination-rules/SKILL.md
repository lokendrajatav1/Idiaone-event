---
name: ocai-nomination-rules
description: >-
  Specification and verification checklist for OCAI Awards 2026 nomination
  business rules. Use when implementing or reviewing nomination submission,
  validation, unique ID generation, or admin review logic.
---

# OCAI Awards 2026 – Business Rules Specification

Every rule below MUST be enforced on the **backend** (`backend/src/services/nomination.service.ts`, `backend/src/validators/nomination.validator.ts`, and Mongoose indexes) as well as reflected cleanly in the **frontend** UI.

## Rule 1: Maximum Two Distinct Award Categories Per User
- A registered user (`submittedBy`) may hold nominations in at most **2 distinct `awardCategory` IDs**.
- Implementation:
  - Query `Nomination.distinct('awardCategory', { submittedBy: userId })`.
  - If the submitted `awardCategory` is not already present AND `distinctCategories.length >= 2`, throw `AppError(400, 'CATEGORY_LIMIT_EXCEEDED', 'You can nominate in a maximum of two distinct award categories.')`.
  - NOTE: Even if an admin rejected a prior nomination, count distinct categories carefully (or document clearly; by default, count all submitted distinct categories for the user as stated: *"A registered user can nominate in a maximum of two distinct award categories"*).

## Rule 2: Prevent Duplicate Nominations
- A user cannot submit more than one nomination in the **same award category**.
- Implementation:
  - Check existing nomination for `{ submittedBy: userId, awardCategory: awardCategoryId }`.
  - Also enforce a MongoDB compound unique index: `{ submittedBy: 1, awardCategory: 1 }`.
  - Additionally, prevent duplicate nominee email within the same active category (`{ awardCategory: awardCategoryId, email: normalizedEmail }`) so two entries for the exact same person/email in one category are blocked with HTTP `409 CONFLICT` (`DUPLICATE_NOMINATION`).

## Rule 3: Active Award Category Verification
- Nominations can ONLY be submitted for an `AwardCategory` that exists AND has `isActive === true`.
- Inactive or unknown categories return HTTP `400` / `404`.

## Rule 4: Conditional Parent / Legal Guardian Information (`8-17` Age Group)
- Supported age groups: `'8-17' | '18-25' | '26-35' | '36-50' | '50+'`.
- When `ageGroup === '8-17'`:
  - `guardian` object MUST be present and include:
    - `fullName` (string, min 2 chars)
    - `relationship` (string, e.g., Mother, Father, Legal Guardian)
    - `mobile` (valid phone number, 10–15 digits)
    - `email` (valid email address)
  - Reject missing/incomplete guardian fields with HTTP `400 VALIDATION_ERROR`.
- When `ageGroup !== '8-17'`:
  - `guardian` is omitted/stripped (`undefined`) so stale form data is never saved accidentally.

## Rule 5: Automatic Unique Nomination ID Generation
- Format: `OCAI-2026-XXXX` (e.g., `OCAI-2026-0001`, `OCAI-2026-0002`, zero-padded 4+ digits).
- Generated server-side using an atomic MongoDB `Counter.findOneAndUpdate(..., { $inc: { seq: 1 } }, { new: true, upsert: true })` so concurrent submissions never collide.
- Indexed `unique: true` on `Nomination.nominationId`.

## Rule 6: Admin Review & Remarks
- Initial status on submission is strictly `'Pending'`.
- Admin `PATCH /api/admin/nominations/:id/status` accepts `{ status: 'Accepted' | 'Rejected', adminRemarks?: string }`.
- Require meaningful `adminRemarks` when rejecting (recommended min 3 chars) and record `reviewedBy` + `reviewedAt`.
