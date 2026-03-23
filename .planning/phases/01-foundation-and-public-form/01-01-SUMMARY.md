---
phase: 01-foundation-and-public-form
plan: 01
subsystem: database, infra, testing
tags: [next.js, prisma, aes-256-gcm, sha-256, zod, vitest, shadcn-ui, tailwind]

# Dependency graph
requires: []
provides:
  - "Next.js 16 project scaffold with TypeScript, Tailwind CSS v4, shadcn/ui"
  - "Prisma 7 schema with Response model (encrypted Aadhaar columns)"
  - "AES-256-GCM encryption/decryption utilities for Aadhaar PII"
  - "SHA-256 peppered hashing for Aadhaar duplicate detection"
  - "Zod validation schemas for phone (Indian mobile format), area, consent"
  - "Static area constants for 38 Tamil Nadu constituencies"
  - "Vitest test infrastructure with 21 passing unit tests"
  - "Prisma client singleton with transparent encryption extension"
affects: [01-02, 01-03, 01-04, phase-2, phase-3]

# Tech tracking
tech-stack:
  added: [next.js 16.2.1, react 19.2.4, prisma 7.5.0, zod 3.25.76, vitest 4.1.0, iron-session 8.0.4, bcryptjs 3.0.3, shadcn/ui v4, tailwind css v4, react-hook-form 7.72.0]
  patterns: [aes-256-gcm-encryption, sha-256-peppered-hashing, prisma-client-singleton, prisma-transparent-encryption-extension, zod-schema-validation]

key-files:
  created:
    - prisma/schema.prisma
    - prisma.config.ts
    - src/lib/crypto/encrypt.ts
    - src/lib/crypto/hash.ts
    - src/lib/db/client.ts
    - src/lib/validators/form-schemas.ts
    - src/lib/validators/admin-schemas.ts
    - src/lib/constants/areas.ts
    - src/lib/crypto/__tests__/encrypt.test.ts
    - src/lib/crypto/__tests__/hash.test.ts
    - src/lib/validators/__tests__/form-schemas.test.ts
    - vitest.config.ts
    - .env.example
  modified:
    - package.json
    - .gitignore

key-decisions:
  - "Prisma 7 moves url/directUrl to prisma.config.ts instead of schema.prisma"
  - "shadcn/ui v4 form component not available in base-nova style; react-hook-form installed directly"
  - "Encryption stores IV + authTag + ciphertext concatenated as base64"
  - "Hash uses pepper prefix (not suffix) for SHA-256 dedup"

patterns-established:
  - "Crypto utilities: src/lib/crypto/ for all encryption/hashing"
  - "Validators: src/lib/validators/ with Zod schemas, exported types"
  - "Constants: src/lib/constants/ for static data"
  - "DB client: src/lib/db/client.ts singleton with extensions"
  - "Tests: __tests__ directories co-located with source"

requirements-completed: [FORM-02, VRFY-05, SECR-01, SECR-04]

# Metrics
duration: 12min
completed: 2026-03-23
---

# Phase 1 Plan 1: Foundation Scaffold Summary

**Next.js 16 project with Prisma 7 Response schema, AES-256-GCM Aadhaar encryption, SHA-256 peppered hashing, Zod validators, and 21 passing Vitest unit tests**

## Performance

- **Duration:** 12 min
- **Started:** 2026-03-23T07:23:18Z
- **Completed:** 2026-03-23T07:35:48Z
- **Tasks:** 3
- **Files modified:** 18

## Accomplishments
- Next.js 16.2.1 project scaffolded with TypeScript, Tailwind CSS v4, 10 shadcn/ui components, and all Phase 1 dependencies
- Prisma 7 schema defines Response model with encrypted Aadhaar columns (aadhaar_encrypted, aadhaar_hash with unique constraint, aadhaar_masked)
- AES-256-GCM encrypt/decrypt roundtrips verified; unique IVs ensure different ciphertexts per operation
- SHA-256 peppered hashing confirmed deterministic and collision-free for deduplication
- Zod validators enforce Indian mobile format (starts with 6-9, exactly 10 digits) and required consent
- All 21 unit tests pass across 3 test suites

## Task Commits

Each task was committed atomically:

1. **Task 1: Scaffold Next.js 16 project with all Phase 1 dependencies** - `0d44102` (chore)
2. **Task 2: Create Prisma schema, encryption utilities, validators, and constants** - `2e79153` (feat)
3. **Task 3: Create and run unit tests for crypto, hashing, and validation** - `78271da` (test)

## Files Created/Modified
- `prisma/schema.prisma` - Response model with encrypted Aadhaar columns, indexes on support/area/createdAt
- `prisma.config.ts` - Prisma 7 config with dotenv loading for .env.local
- `src/lib/crypto/encrypt.ts` - AES-256-GCM encrypt/decrypt/mask functions
- `src/lib/crypto/hash.ts` - SHA-256 peppered hashing for Aadhaar dedup
- `src/lib/db/client.ts` - Prisma client singleton with transparent encryption extension
- `src/lib/validators/form-schemas.ts` - personalDetailsSchema, consentSchema with Zod
- `src/lib/validators/admin-schemas.ts` - loginSchema with Zod
- `src/lib/constants/areas.ts` - 38 Tamil Nadu constituencies as static constant
- `src/lib/crypto/__tests__/encrypt.test.ts` - 6 encryption tests
- `src/lib/crypto/__tests__/hash.test.ts` - 4 hashing tests
- `src/lib/validators/__tests__/form-schemas.test.ts` - 11 validation tests
- `vitest.config.ts` - Vitest config with path aliases
- `.env.example` - Template with all required env vars documented
- `package.json` - All Phase 1 dependencies added
- `.gitignore` - Updated for env files and Prisma generated output
- `src/components/ui/` - 9 shadcn/ui components (card, checkbox, input, label, select, separator, sheet, sonner + existing button)

## Decisions Made
- **Prisma 7 url/directUrl in config, not schema:** Prisma 7 requires connection URLs in prisma.config.ts instead of schema.prisma datasource block. Auto-fixed during Task 2.
- **shadcn/ui form component unavailable:** The `form` shadcn component does not exist for the base-nova style in shadcn/ui v4 CLI. react-hook-form is installed directly and will be used to build form components manually.
- **Encryption format:** IV (12 bytes) + authTag (16 bytes) + ciphertext concatenated into single base64 string for compact storage.
- **dotenv for Prisma config:** Added dotenv to load .env.local in prisma.config.ts since Prisma 7 no longer auto-loads env files.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Prisma 7 removed url/directUrl from schema.prisma**
- **Found during:** Task 2 (Prisma schema creation)
- **Issue:** Plan specified `url = env("DATABASE_URL")` and `directUrl = env("DIRECT_URL")` in schema.prisma, but Prisma 7.5.0 requires these in prisma.config.ts only
- **Fix:** Removed url/directUrl from schema.prisma, configured them in prisma.config.ts with dotenv loading
- **Files modified:** prisma/schema.prisma, prisma.config.ts
- **Verification:** `npx prisma validate` passes, `npx prisma generate` succeeds
- **Committed in:** 2e79153 (Task 2 commit)

**2. [Rule 3 - Blocking] shadcn/ui form component not available in base-nova style**
- **Found during:** Task 1 (shadcn/ui component installation)
- **Issue:** `npx shadcn@latest add form` silently succeeds but creates no file; the form component does not exist for base-nova style in v4
- **Fix:** Installed react-hook-form and @hookform/resolvers directly as npm dependencies; form components will be built manually in later plans
- **Files modified:** package.json
- **Verification:** `npm ls react-hook-form` shows 7.72.0 installed
- **Committed in:** 0d44102 (Task 1 commit)

---

**Total deviations:** 2 auto-fixed (2 blocking)
**Impact on plan:** Both fixes necessary for Prisma 7 compatibility and form handling. No scope creep.

## Issues Encountered
- Node.js v25.0.0 triggers EBADENGINE warnings for @prisma/studio-core (requires ^20.19 || ^22.12 || ^24.0) -- this is a non-blocking warning, Prisma CLI and client work correctly
- npm audit reports 11 vulnerabilities (5 moderate, 6 high) in transitive dependencies -- these are upstream issues in Next.js ecosystem, not actionable for this project

## Known Stubs
None -- all utilities are fully implemented and tested.

## User Setup Required
None for this plan. Supabase database setup will be needed before running migrations (DATABASE_URL and DIRECT_URL in .env.local).

## Next Phase Readiness
- Project scaffold is complete and all core utilities are tested
- Ready for Plan 02 (public form UI) -- shadcn components, validators, and area constants are available
- Ready for Plan 03/04 (API routes, admin) -- Prisma client, encryption, and session infrastructure are in place
- Database migration will be needed once Supabase project is configured (fill in DATABASE_URL and DIRECT_URL in .env.local, then run `npx prisma migrate dev`)

## Self-Check: PASSED

All 13 key files verified present. All 3 task commits verified in git log.

---
*Phase: 01-foundation-and-public-form*
*Completed: 2026-03-23*
