# Architecture Research

**Domain:** Election campaign supporter verification and response collection platform
**Researched:** 2026-03-23
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     PUBLIC FORM LAYER                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Landing /   │  │   Aadhaar    │  │   Support    │          │
│  │  Form Page   │──│  OTP Flow    │──│   Question   │          │
│  └──────────────┘  └──────┬───────┘  └──────┬───────┘          │
│                           │                  │                  │
├───────────────────────────┴──────────────────┴──────────────────┤
│                     API LAYER (Server)                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Aadhaar     │  │  Submission  │  │  Admin Auth  │          │
│  │  Verification│  │  Handler     │  │  Handler     │          │
│  │  Service     │  │              │  │              │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                  │                  │                  │
├─────────┴──────────────────┴──────────────────┴─────────────────┤
│                     DATA LAYER                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Responses   │  │  Aadhaar     │  │  Session /   │          │
│  │  Table       │  │  Hash Index  │  │  Auth Store  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
├─────────────────────────────────────────────────────────────────┤
│                     ADMIN DASHBOARD LAYER                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Analytics   │  │  Response    │  │  Export /    │          │
│  │  Charts      │  │  Table +     │  │  Filters     │          │
│  │              │  │  Filters     │  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
├─────────────────────────────────────────────────────────────────┤
│                     EXTERNAL SERVICES                            │
│  ┌──────────────────────────────────────────┐                   │
│  │  Aadhaar API Provider (Surepass/Sandbox) │                   │
│  │  Two-step: Generate OTP -> Verify OTP    │                   │
│  └──────────────────────────────────────────┘                   │
└─────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Landing/Form Page | Collect user info (name, Aadhaar, phone, area), initiate verification | Next.js page with form, mobile-responsive, bilingual (English/Tamil) |
| Aadhaar OTP Flow | Two-step verification: request OTP, then verify OTP | Client-side multi-step form + server-side API proxy to Aadhaar provider |
| Support Question | Collect Yes/No/Undecided response after verification succeeds | Simple radio/button selection, shown only after verified |
| Aadhaar Verification Service | Proxy to third-party Aadhaar API, never expose API keys to client | Next.js API route / Server Action calling Surepass/Sandbox REST API |
| Submission Handler | Validate, deduplicate (check Aadhaar hash), encrypt PII, store response | Server-side logic with hash-based duplicate check before insert |
| Admin Auth Handler | Password-based gating for dashboard access | Simple shared password check, session cookie |
| Responses Table | Store all verified supporter responses | PostgreSQL table with encrypted Aadhaar column |
| Aadhaar Hash Index | Unique index on hashed Aadhaar for deduplication | SHA-256 hash of Aadhaar number, unique constraint |
| Analytics Charts | Area-wise breakdowns, support distribution, trend over time | Recharts/Tremor components consuming server-fetched aggregates |
| Response Table + Filters | Paginated, filterable list of all responses | Server-side filtered queries, DataTable component |
| Export | CSV/Excel download of response data | Server-side CSV generation endpoint |

## Recommended Project Structure

```
src/
├── app/                        # Next.js App Router
│   ├── (public)/               # Public-facing routes (no auth)
│   │   ├── page.tsx            # Landing / supporter form
│   │   ├── verify/             # OTP verification step
│   │   │   └── page.tsx
│   │   └── thank-you/          # Post-submission confirmation
│   │       └── page.tsx
│   ├── admin/                  # Admin dashboard (password-protected)
│   │   ├── layout.tsx          # Auth check wrapper
│   │   ├── page.tsx            # Dashboard overview with charts
│   │   ├── responses/          # Response table with filters
│   │   │   └── page.tsx
│   │   └── export/             # Export functionality
│   │       └── route.ts        # API route for CSV download
│   ├── api/                    # API routes
│   │   ├── aadhaar/
│   │   │   ├── generate-otp/
│   │   │   │   └── route.ts    # Step 1: Send OTP via provider
│   │   │   └── verify-otp/
│   │   │       └── route.ts    # Step 2: Verify OTP, return data
│   │   ├── submit/
│   │   │   └── route.ts        # Store verified response
│   │   └── admin/
│   │       ├── login/
│   │       │   └── route.ts    # Admin password auth
│   │       └── analytics/
│   │           └── route.ts    # Aggregated stats endpoint
│   └── layout.tsx              # Root layout
├── components/
│   ├── form/                   # Multi-step form components
│   │   ├── aadhaar-input.tsx
│   │   ├── otp-input.tsx
│   │   ├── personal-info.tsx
│   │   └── support-question.tsx
│   ├── admin/                  # Dashboard components
│   │   ├── stats-cards.tsx
│   │   ├── support-chart.tsx
│   │   ├── area-breakdown.tsx
│   │   ├── trend-chart.tsx
│   │   └── response-table.tsx
│   └── ui/                     # Shared UI primitives (shadcn/ui)
├── lib/
│   ├── aadhaar/
│   │   ├── provider.ts         # Aadhaar API client (Surepass/Sandbox)
│   │   ├── encrypt.ts          # Aadhaar number encryption utilities
│   │   └── hash.ts             # SHA-256 hashing for dedup
│   ├── db/
│   │   ├── schema.ts           # Database schema (Drizzle/Prisma)
│   │   ├── queries.ts          # Database query functions
│   │   └── client.ts           # Database client initialization
│   ├── auth/
│   │   └── admin.ts            # Admin password verification
│   └── utils/
│       ├── rate-limit.ts       # Rate limiting for API routes
│       └── validators.ts       # Zod schemas for form validation
├── types/
│   └── index.ts                # Shared TypeScript types
└── middleware.ts               # Admin route protection middleware
```

### Structure Rationale

- **app/(public)/:** Route group for public form pages. No layout auth wrapper. These are the pages voters see.
- **app/admin/:** Separate route group with auth layout. Every page under this path requires the shared password.
- **app/api/aadhaar/:** Isolated Aadhaar API proxy routes. Two endpoints matching the two-step OTP flow. API keys never reach the client.
- **lib/aadhaar/:** All Aadhaar-related logic (API client, encryption, hashing) in one module. If the provider changes from Surepass to Sandbox, only this folder changes.
- **lib/db/:** Database abstraction. Schema, queries, and client in one place. Queries return plain objects, not ORM-specific types.
- **components/form/ vs components/admin/:** Clean separation between public form UI and admin dashboard UI. They share nothing except base UI primitives.

## Architectural Patterns

### Pattern 1: Two-Step Aadhaar OTP Verification (Server-Proxied)

**What:** The Aadhaar OTP flow requires two sequential API calls to the provider. The client never talks to the Aadhaar provider directly -- all calls route through our server API routes, which hold the API keys.

**When to use:** Always. This is the only secure way to integrate Aadhaar verification.

**Trade-offs:** Adds one network hop (client -> our server -> provider), but protects API keys and enables server-side logging/rate-limiting.

**Flow:**

```
Client                    Our Server                  Aadhaar Provider
  │                           │                            │
  │  POST /api/aadhaar/       │                            │
  │  generate-otp             │                            │
  │  {aadhaar_number,         │                            │
  │   consent: "Y"}           │                            │
  │ ─────────────────────────>│                            │
  │                           │  POST /kyc/aadhaar/okyc/   │
  │                           │  otp                       │
  │                           │  {aadhaar_number,          │
  │                           │   consent, reason}         │
  │                           │ ──────────────────────────>│
  │                           │                            │
  │                           │  {reference_id,            │
  │                           │   transaction_id,          │
  │                           │   message: "OTP sent"}     │
  │                           │ <──────────────────────────│
  │                           │                            │
  │  {reference_id,           │                            │
  │   message: "OTP sent"}    │                            │
  │ <─────────────────────────│                            │
  │                           │                            │
  │  (User receives OTP       │                            │
  │   on registered mobile)   │                            │
  │                           │                            │
  │  POST /api/aadhaar/       │                            │
  │  verify-otp               │                            │
  │  {reference_id, otp}      │                            │
  │ ─────────────────────────>│                            │
  │                           │  POST /kyc/aadhaar/okyc/   │
  │                           │  verify                    │
  │                           │  {reference_id, otp}       │
  │                           │ ──────────────────────────>│
  │                           │                            │
  │                           │  {verified: true,          │
  │                           │   name, dob, gender,       │
  │                           │   address, photo}          │
  │                           │ <──────────────────────────│
  │                           │                            │
  │  {verified: true,         │                            │
  │   name (from Aadhaar)}    │                            │
  │ <─────────────────────────│                            │
```

**Key detail:** The `reference_id` from Step 1 connects to Step 2. Store it server-side in a short-lived session/cache (5-minute TTL) to prevent tampering. The `transaction_id` stays server-side only.

### Pattern 2: Hash-Based Deduplication (One Person, One Response)

**What:** Store a SHA-256 hash of the Aadhaar number with a unique database constraint. Before inserting a new response, hash the incoming Aadhaar and check against the index. This prevents duplicate submissions without needing to decrypt stored Aadhaar numbers.

**When to use:** Always. This is the core integrity mechanism.

**Trade-offs:** Hashing is one-way -- you cannot reverse it to find the Aadhaar number. But that is a feature, not a bug. The hash exists solely for deduplication.

**Example:**

```typescript
import { createHash } from 'crypto';

function hashAadhaar(aadhaarNumber: string): string {
  // Use a pepper (server-side secret) to prevent rainbow table attacks
  const pepper = process.env.AADHAAR_HASH_PEPPER;
  return createHash('sha256')
    .update(pepper + aadhaarNumber)
    .digest('hex');
}

// In submission handler:
const aadhaarHash = hashAadhaar(aadhaarNumber);
const existing = await db.query(
  'SELECT id FROM responses WHERE aadhaar_hash = $1',
  [aadhaarHash]
);
if (existing.rows.length > 0) {
  return { error: 'You have already submitted a response.' };
}
```

### Pattern 3: Application-Level Encryption for Aadhaar PII

**What:** Encrypt the Aadhaar number with AES-256-GCM at the application layer before storing it in the database. The encryption key lives in environment variables, never in the database. The database column stores a `text` (base64-encoded ciphertext). Decryption only happens server-side when an authorized admin explicitly requests it.

**When to use:** For any column containing raw Aadhaar numbers or other sensitive PII.

**Trade-offs:** Encrypted columns cannot be searched or filtered by the database. That is why we use the separate hash column for deduplication and never query by the encrypted Aadhaar value directly.

**Example:**

```typescript
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const ENCRYPTION_KEY = Buffer.from(process.env.AADHAAR_ENCRYPTION_KEY!, 'hex'); // 32 bytes

function encryptAadhaar(aadhaarNumber: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  const encrypted = Buffer.concat([
    cipher.update(aadhaarNumber, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  // Store iv + authTag + ciphertext as base64
  return Buffer.concat([iv, authTag, encrypted]).toString('base64');
}

function decryptAadhaar(encryptedData: string): string {
  const data = Buffer.from(encryptedData, 'base64');
  const iv = data.subarray(0, 12);
  const authTag = data.subarray(12, 28);
  const ciphertext = data.subarray(28);
  const decipher = createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  decipher.setAuthTag(authTag);
  return decipher.update(ciphertext) + decipher.final('utf8');
}
```

## Data Flow

### Supporter Submission Flow (Primary)

```
Voter clicks link (WhatsApp/QR/Poster)
    |
    v
Landing Page: Enter name, phone, area/constituency
    |
    v
Enter Aadhaar number + consent checkbox
    |
    v
[Client] POST /api/aadhaar/generate-otp
    |
    v
[Server] Validate Aadhaar format (12 digits) + rate limit check
    |
    v
[Server] Call Aadhaar provider -> OTP sent to registered mobile
    |
    v
[Server] Store reference_id in short-lived cache (5 min TTL)
    |
    v
OTP Input Screen: User enters OTP received on phone
    |
    v
[Client] POST /api/aadhaar/verify-otp {reference_id, otp}
    |
    v
[Server] Call Aadhaar provider -> Verified name returned
    |
    v
[Server] Set verification token in session/cookie (short-lived)
    |
    v
Support Question Page: "Do you support Yokeshraj Venkatesan?"
    |
    v
[Client] POST /api/submit {support_response, personal_info, verification_token}
    |
    v
[Server] Validate verification token (prevents skipping OTP)
    |
    v
[Server] Hash Aadhaar -> Check uniqueness in DB
    |
    v
[Server] If unique: Encrypt Aadhaar -> Store response -> Return success
[Server] If duplicate: Return "already submitted" error
    |
    v
Thank You Page (with masked Aadhaar confirmation)
```

### Admin Dashboard Flow

```
Campaign team visits /admin
    |
    v
Password prompt -> POST /api/admin/login
    |
    v
[Server] Verify password hash -> Set admin session cookie
    |
    v
Dashboard: Server-side fetches aggregated data
    |
    v
[Server] SELECT count(*) GROUP BY support_response  -> Pie chart
[Server] SELECT count(*) GROUP BY area              -> Area breakdown
[Server] SELECT count(*) GROUP BY date              -> Trend line
[Server] SELECT * with pagination + filters         -> Response table
    |
    v
Export: GET /admin/export?format=csv&filters=...
    |
    v
[Server] Stream CSV of filtered responses (Aadhaar masked by default)
```

### Key Data Flows

1. **Aadhaar verification:** Client -> Our API -> Aadhaar Provider -> Our API -> Client. Two round trips. API keys never leave server.
2. **Response submission:** Client -> Our API -> Hash check -> Encrypt -> Database. Single transaction with uniqueness constraint as safety net.
3. **Admin analytics:** Admin browser -> Server -> Database aggregation queries -> Pre-computed JSON -> Charts. No raw PII in analytics queries.
4. **Export:** Admin browser -> Server -> Filtered query with Aadhaar decryption (only when explicitly requested) -> CSV stream.

## Database Schema (Conceptual)

```sql
-- Core responses table
CREATE TABLE responses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,               -- Voter's name
  phone         TEXT NOT NULL,               -- Phone number
  area          TEXT NOT NULL,               -- Constituency/area
  aadhaar_encrypted TEXT NOT NULL,           -- AES-256-GCM encrypted
  aadhaar_hash  TEXT NOT NULL UNIQUE,        -- SHA-256 hash (dedup)
  aadhaar_masked TEXT NOT NULL,              -- "XXXX-XXXX-1234" for display
  support       TEXT NOT NULL                -- 'yes' | 'no' | 'undecided'
    CHECK (support IN ('yes', 'no', 'undecided')),
  verified_name TEXT,                        -- Name returned by Aadhaar API
  verified_at   TIMESTAMPTZ NOT NULL,        -- When Aadhaar OTP was verified
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address    TEXT,                        -- For abuse detection
  user_agent    TEXT                         -- For abuse detection
);

-- Indexes for dashboard queries
CREATE INDEX idx_responses_support ON responses(support);
CREATE INDEX idx_responses_area ON responses(area);
CREATE INDEX idx_responses_created ON responses(created_at);
-- aadhaar_hash already has unique index

-- Admin sessions (simple approach)
CREATE TABLE admin_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token       TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL
);
```

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1K responses | Monolith is perfect. Single Supabase/PostgreSQL instance. No caching needed. Dashboard queries run fast on small tables. |
| 1K-10K responses | Add database indexes (already in schema). Consider server-side pagination for response table. Rate limiting on OTP endpoint to control Aadhaar API costs. Still single instance. |
| 10K+ responses | Unlikely for single constituency campaign. If reached: add connection pooling, consider materialized views for dashboard aggregates, add Redis for OTP reference_id cache instead of in-memory. |

### Scaling Priorities

1. **First bottleneck: Aadhaar API rate limits and cost.** The provider (Surepass/Sandbox) will have per-second and per-day limits. During viral WhatsApp sharing, many voters may hit the form simultaneously. Mitigation: Client-side form validation first (reduce bad requests), server-side rate limiting per IP (e.g., 3 OTP requests per IP per 10 minutes), and queuing if needed.

2. **Second bottleneck: Concurrent database writes during campaign push.** When a WhatsApp message goes viral, hundreds may submit within minutes. PostgreSQL handles this fine at this scale. The unique constraint on aadhaar_hash prevents race conditions for duplicate submissions without application-level locking.

3. **Third bottleneck: Dashboard query performance.** With 10K rows, even unoptimized GROUP BY queries return in milliseconds. Only matters if queries get complex. Pre-aggregate with materialized views if needed.

## Anti-Patterns

### Anti-Pattern 1: Exposing Aadhaar API Keys to Client

**What people do:** Call the Aadhaar provider directly from browser JavaScript, embedding API keys in frontend code.
**Why it's wrong:** API keys can be extracted from browser dev tools. Anyone could make unlimited verification calls at your expense, or worse, harvest Aadhaar data.
**Do this instead:** Always proxy through server-side API routes. The client sends the Aadhaar number to YOUR server, your server calls the provider.

### Anti-Pattern 2: Storing Raw Aadhaar Numbers

**What people do:** Store the 12-digit Aadhaar number as plaintext in the database.
**Why it's wrong:** Violates UIDAI guidelines. A database breach exposes millions of identity numbers. Even for non-regulated entities, this is reckless with sensitive PII.
**Do this instead:** Encrypt at application level (AES-256-GCM) before storage. Store a separate hash for deduplication. Store a masked version (XXXX-XXXX-1234) for display.

### Anti-Pattern 3: Client-Side Deduplication

**What people do:** Check for duplicate Aadhaar on the client side, or rely solely on application-level checks without a database constraint.
**Why it's wrong:** Race conditions. Two browser tabs submitting the same Aadhaar simultaneously could both pass the application check and create duplicates. Client-side checks can be bypassed entirely.
**Do this instead:** UNIQUE constraint on aadhaar_hash column in PostgreSQL. This is atomic and race-condition proof. The application-level check is a UX convenience (nicer error message), not the real guard.

### Anti-Pattern 4: Skipping Verification Token Between OTP and Submission

**What people do:** After OTP verification succeeds, immediately show the support question and submit the form without cryptographically linking the verified session to the submission.
**Why it's wrong:** A technically savvy user could skip OTP verification entirely by directly POSTing to the submission endpoint. The "verified" state exists only in the client.
**Do this instead:** After successful OTP verification, issue a short-lived, signed verification token (JWT or server-side session). The submission endpoint validates this token before accepting the response.

### Anti-Pattern 5: Building Admin Auth from Scratch When a Shared Password Suffices

**What people do:** Implement full user management (accounts, roles, password reset, email verification) for the admin dashboard of a single-candidate campaign tool.
**Why it's wrong:** Over-engineering. The project scope explicitly states single shared password. Building more delays launch of a time-sensitive campaign tool.
**Do this instead:** Server-side bcrypt comparison of the shared password. Set an httpOnly session cookie. Protect admin routes via middleware. Ship it.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Aadhaar Provider (Surepass or Sandbox) | REST API with API key auth. Two endpoints: generate-otp and verify-otp. | Pricing is contact-sales. Sandbox env available for testing. ~33% of failures are UIDAI server issues -- build retry/fallback UX. Provider choice is pending. |
| Database (Supabase PostgreSQL or self-hosted) | Direct connection via Prisma/Drizzle ORM. | Supabase provides built-in AES-256 at-rest encryption, RLS, and hosted PostgreSQL. Good fit for MVP speed. |
| Hosting (Vercel) | Deploy Next.js app. Serverless functions for API routes. | Free tier handles this scale. Edge functions for middleware (admin auth check). |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Public Form <-> API Routes | HTTP (fetch/axios). Form submits to /api/* routes. | All form data validated with Zod on both client and server. |
| API Routes <-> Aadhaar Provider | HTTPS REST. Server-to-server only. | API keys in env vars. Never in client bundle. Timeout handling critical (provider may be slow). |
| API Routes <-> Database | ORM queries (Prisma/Drizzle). | Connection pooling important for serverless. Supabase handles this if used. |
| Admin Dashboard <-> API Routes | HTTP (fetch). Server Components can query DB directly. | Use React Server Components for dashboard to avoid unnecessary API routes where possible. |
| Middleware <-> Admin Routes | Next.js middleware checks session cookie. | Redirects to login if no valid session. Runs at edge. |

## Suggested Build Order

Based on component dependencies, this is the recommended implementation sequence:

### Phase 1: Foundation + Form Shell
- Database schema setup (responses table, indexes)
- Basic Next.js project with App Router structure
- Public form UI (multi-step without Aadhaar integration)
- Admin password auth + dashboard shell

**Rationale:** Everything else depends on the database schema and project structure. The form UI can be built with mock data while Aadhaar API access is being arranged.

### Phase 2: Aadhaar Verification Integration
- Aadhaar provider account setup and API key acquisition
- Generate-OTP and Verify-OTP server-side API routes
- Encryption and hashing utilities
- Two-step OTP flow wired into the form
- Deduplication logic with unique constraint

**Rationale:** This is the core differentiator and the highest-risk component (external API dependency). Must work before the system has value.

### Phase 3: Submission Pipeline + Dashboard
- Full submission handler (validate -> hash -> encrypt -> store)
- Verification token flow (link OTP to submission)
- Admin dashboard analytics (charts, area breakdown, trends)
- Response table with pagination and filters
- CSV export

**Rationale:** Once data flows in via Phase 2, the dashboard consumes it. Building them together allows end-to-end testing.

### Phase 4: Polish + Hardening
- Rate limiting on OTP endpoint
- Tamil language support
- Mobile-responsive polish
- Error handling for Aadhaar API failures (retry UX, timeout handling)
- Consent capture and audit logging
- Load testing under concurrent submissions

**Rationale:** Ship the functional core first, then harden. Campaign is time-sensitive.

## Sources

- [Surepass Aadhaar Verification API](https://surepass.io/aadhaar-verification-api/) -- Provider overview, verification methods
- [Surepass Aadhaar Authentication API](https://surepass.io/aadhaar-authentication-api/) -- AUA/KUA licensing requirements
- [Sandbox Aadhaar OKYC Generate OTP API](https://developer.sandbox.co.in/reference/aadhaar-okyc-generate-otp-api) -- Exact API endpoint, request/response format for OTP flow
- [UIDAI Aadhaar OTP Request API v2.5](https://uidai.gov.in/images/resource/aadhaar_otp_request_api_2_5.pdf) -- Official UIDAI OTP specification
- [UIDAI 2025 Guidelines: Aadhaar Data Compliance through Secure Data Vaults](https://www.csm.tech/blog-details/uidai-2025-guidelines-ensuring-aadhaar-data-compliance-through-secure-data-vaults) -- ADV requirements, encryption standards, RE vs non-RE scope
- [Lexology: UIDAI Clarifications on Aadhaar Data Vault Requirements](https://www.lexology.com/library/detail.aspx?g=391c2c88-0ab3-4d29-b88d-1a53c68e45c9) -- ADV applies to Regulated Entities; demographic data can be stored locally with safeguards
- [DPDPA and Aadhaar Compliance (Law.asia)](https://law.asia/aadhaar-dpdpa-compliance/) -- Consent requirements, overlap between DPDPA and Aadhaar Act
- [Deepvue Aadhaar Verification Compliance Guide](https://deepvue.tech/aadhaar-verification/) -- End-to-end compliance checklist
- [BeFiSc Step-by-Step Aadhaar API Guide](https://web.befisc.com/fintechsherlock/implement-aadhaar-verification-api/) -- Two-step OTP flow explained, reference_id linking
- [Supabase Column Level Security Docs](https://supabase.com/docs/guides/database/postgres/column-level-security) -- Column-level access control
- [Supabase Vault Docs](https://supabase.com/docs/guides/database/vault) -- Transparent Column Encryption with pgsodium
- [Supabase Security Overview](https://supabase.com/security) -- AES-256 at-rest encryption by default
- [Next.js Full Stack Architecture Guide (Arno)](https://arno.surfacew.com/posts/nextjs-architecture) -- Layered architecture patterns
- [Modern Full Stack Architecture with Next.js 15+ (SoftwareMill)](https://softwaremill.com/modern-full-stack-application-architecture-using-next-js-15/) -- Server Actions, Drizzle ORM patterns
- [Vercel Next.js + shadcn/ui Admin Dashboard Template](https://vercel.com/templates/next.js/next-js-and-shadcn-ui-admin-dashboard) -- Colocation-based dashboard architecture

---
*Architecture research for: Election campaign supporter verification and response collection platform*
*Researched: 2026-03-23*
