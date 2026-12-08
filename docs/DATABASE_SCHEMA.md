# Database Schema – OCAI Awards 2026 (MongoDB & Mongoose)

All collections live in the `ocai_awards_2026` MongoDB database using strictly **fictional sample data**.

## 1. `users` (`backend/src/models/User.ts`)

| Field | Type | Required | Constraints / Index |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | Primary key |
| `fullName` | String | Yes | Trimmed, 2–100 chars |
| `email` | String | Yes | Unique, lowercase, indexed |
| `mobile` | String | Yes | Trimmed phone number |
| `passwordHash` | String | Yes | Bcrypt hash (`select: false`, omitted in JSON) |
| `role` | String | Yes | `'customer' \| 'admin'`, default `'customer'`, indexed |
| `isActive` | Boolean | Yes | Default `true` |
| `createdAt` / `updatedAt` | Date | Auto | Mongoose timestamps |

## 2. `awardcategories` (`backend/src/models/AwardCategory.ts`)

| Field | Type | Required | Constraints / Index |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | Primary key |
| `title` | String | Yes | Unique, trimmed, 3–120 chars |
| `slug` | String | Yes | Unique, lowercase kebab-case, indexed |
| `track` | String | Yes | Default `'General'`, indexed |
| `description` | String | Yes | 10–2000 chars |
| `eligibilityCriteria` | String | Yes | 10–2000 chars |
| `isActive` | Boolean | Yes | Default `true`, indexed |
| `createdBy` | ObjectId | No | Ref `User` |
| `createdAt` / `updatedAt` | Date | Auto | Mongoose timestamps |

Compound Index: `{ isActive: 1, track: 1, title: 1 }`

## 3. `nominations` (`backend/src/models/Nomination.ts`)

| Field | Type | Required | Constraints / Index |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | Primary key |
| `nominationId` | String | Yes | Unique, auto-generated `OCAI-2026-XXXX`, indexed |
| `submittedBy` | ObjectId | Yes | Ref `User`, indexed |
| `awardCategory` | ObjectId | Yes | Ref `AwardCategory`, indexed |
| `nominationType` | String | Yes | `'Self' \| 'Someone'` |
| `nomineeName` | String | Yes | 2–120 chars |
| `ageGroup` | String | Yes | `'8-17' \| '18-25' \| '26-35' \| '36-50' \| '50+'`, indexed |
| `mobile` | String | Yes | Trimmed phone number |
| `email` | String | Yes | Lowercase email |
| `socialProfileUrl` | String | Yes | HTTP/HTTPS URL |
| `biography` | String | Yes | 20–2000 chars |
| `guardian` | Object | Conditional | Required when `ageGroup === '8-17'`: `{ fullName, relationship, mobile, email }` |
| `status` | String | Yes | `'Pending' \| 'Accepted' \| 'Rejected'`, default `'Pending'`, indexed |
| `adminRemarks` | String | No | Default `''`, required on rejection |
| `reviewedBy` | ObjectId | No | Ref `User` |
| `reviewedAt` | Date | No | Timestamp of admin review |
| `createdAt` / `updatedAt` | Date | Auto | Mongoose timestamps |

Compound Unique Indexes:
- `{ submittedBy: 1, awardCategory: 1 }` (prevents a user from nominating twice in the same category)
- `{ awardCategory: 1, email: 1 }` (prevents duplicate nominee email in the same category)

## 4. `counters` (`backend/src/models/Counter.ts`)
- `key` (String, unique): `'ocai_nomination_2026'`
- `seq` (Number): incremented atomically via `findOneAndUpdate($inc)` to generate unique `OCAI-2026-XXXX` IDs.

## 5. `revokedtokens` (`backend/src/models/RevokedToken.ts`)
- `tokenHash` (String, unique): SHA-256 hash of logged-out JWT
- `expiresAt` (Date, TTL index `{ expires: 0 }`): auto-expires once JWT lifetime ends.
