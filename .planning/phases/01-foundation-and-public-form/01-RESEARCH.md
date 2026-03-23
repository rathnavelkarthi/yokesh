# Phase 1: Foundation and Public Form - Research

**Researched:** 2026-03-23
**Domain:** Next.js 16 greenfield setup, Prisma 7 + Supabase schema, AES-256-GCM encryption, admin auth, mobile-first form UI
**Confidence:** HIGH

## Summary

Phase 1 is a greenfield setup phase that bootstraps the entire application: Next.js 16 project scaffolding, database schema with encryption-ready columns, a mobile-first multi-step public form, and a password-protected admin dashboard shell. The technology stack is well-established and all locked decisions from the project research are HIGH confidence. However, several critical findings from this research deviate from the original STACK.md assumptions and must be accounted for in planning.

**Three findings that change the plan:**
1. **Next.js 16 renamed `middleware.ts` to `proxy.ts`** -- the admin route protection approach documented in ARCHITECTURE.md references `middleware.ts`, which is now deprecated. The file must be `proxy.ts` with an exported `proxy()` function. Furthermore, there is a **confirmed open bug on Windows 11** where `proxy.ts` does not work with `next start` (production builds). The workaround is to use `middleware.ts` until the bug is fixed. Since development is on Windows, the plan must use `middleware.ts` as the filename for now.
2. **Zod has jumped to v4 (4.3.6 is latest)** -- the STACK.md documents Zod 3.x, but the current latest is 4.3.6. The `@hookform/resolvers` v5.2.2 supports both Zod 3 and Zod 4 with automatic runtime detection. However, Zod 4 has known type issues with generic helper functions. Recommendation: **use Zod 3 (3.25.76)** for stability in Phase 1 since the resolvers auto-detect and Zod 3 is battle-tested.
3. **`prisma-field-encryption` does NOT support Prisma 7** -- the third-party transparent encryption library tops out at Prisma 6.13.0. Encryption must be handled manually using Node.js crypto with Prisma `$extends` query component, which is the approach already recommended in STACK.md.

**Primary recommendation:** Bootstrap with `create-next-app@latest`, install dependencies in batches (core framework, then shadcn/ui components, then Prisma + auth + validation), set up Supabase with dual connection strings (transaction mode for queries, session mode for migrations), and build encryption utilities as a standalone lib module before touching the database layer.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FORM-01 | Form is mobile-responsive and works on low-end Android devices | UI-SPEC defines 320px minimum width, max-width 480px centered form, 44px touch targets, single-column layout. Tailwind CSS 4 with mobile-first approach. |
| FORM-02 | Form loads in under 3 seconds on 3G networks | Next.js 16 Server Components reduce client JS. Inter font subsetted to Latin < 20KB. Minimal JS bundle. shadcn/ui components are tree-shakeable. |
| FORM-04 | Form displays candidate branding (name, photo, colors) | UI-SPEC defines CandidateHeader component: 64px rounded photo, blue-800 accent, "Yokeshraj Venkatesan" display text. |
| RESP-02 | User can enter phone number and area/constituency | UI-SPEC Step 1: tel input with +91 prefix, area/constituency select dropdown from static JSON. Validated with Zod (10 digits, starts 6-9). |
| RESP-04 | User must provide DPDP Act consent before submitting data | UI-SPEC Step 2: unchecked checkbox (DPDP requirement), bilingual-ready consent text, mandatory before proceeding. |
| VRFY-05 | Aadhaar number encrypted at rest using AES-256, only last 4 digits in admin | Database schema: `aadhaar_encrypted` (AES-256-GCM), `aadhaar_hash` (SHA-256 + pepper), `aadhaar_masked` (XXXX-XXXX-1234). Node.js crypto built-in. |
| SECR-01 | All traffic served over HTTPS | Vercel enforces HTTPS by default. HSTS headers in proxy/middleware config. |
| SECR-04 | Aadhaar numbers stored as encrypted values with separate SHA-256 hash for dedup | Prisma schema with separate columns. Encryption via `$extends` query component. UNIQUE constraint on `aadhaar_hash`. |
| DASH-01 | Campaign team can access dashboard with a shared password | iron-session 8.x for encrypted cookie sessions. bcrypt for password hashing. Admin layout with auth check. Rate limiting on login endpoint. |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- **Framework:** Next.js 16.x with App Router, TypeScript, React 19
- **Database:** Supabase PostgreSQL (Mumbai region ap-south-1)
- **ORM:** Prisma 7.x
- **UI:** shadcn/ui CLI v4 + Tailwind CSS 4.x
- **Encryption:** Node.js crypto built-in (AES-256-GCM)
- **Admin auth:** iron-session + bcrypt (single shared password)
- **Validation:** Zod + React Hook Form
- **Deployment target:** Vercel
- **Budget:** $0/month MVP (free tiers)
- **Do NOT use:** MongoDB, Firebase, Express.js, NextAuth.js, Tailwind v3, Prisma 6.x
- **GSD Workflow:** Do not make direct repo edits outside a GSD workflow unless explicitly asked

## Standard Stack

### Core (Phase 1 dependencies)

| Library | Version | Purpose | Verified |
|---------|---------|---------|----------|
| Next.js | 16.2.1 | Full-stack framework | `npm view next version` = 16.2.1 |
| React | 19.x | UI library (ships with Next.js 16) | Bundled |
| TypeScript | 5.x | Type safety | Bundled |
| Prisma | 7.5.0 | ORM, migrations, type-safe queries | `npm view prisma version` = 7.5.0 |
| @prisma/client | 7.5.0 | Database client | `npm view @prisma/client version` = 7.5.0 |
| iron-session | 8.0.4 | Encrypted cookie sessions | `npm view iron-session version` = 8.0.4 |
| bcryptjs | 3.0.3 | Password hashing (pure JS, no native deps) | `npm view bcryptjs version` = 3.0.3 |
| Zod | 3.25.76 | Schema validation (use v3, NOT v4 -- see pitfalls) | Latest 3.x verified |
| react-hook-form | 7.72.0 | Form state management | `npm view react-hook-form version` = 7.72.0 |
| @hookform/resolvers | 5.2.2 | Zod integration for RHF | `npm view @hookform/resolvers version` = 5.2.2 |
| Tailwind CSS | 4.2.2 | Utility-first CSS | `npm view tailwindcss version` = 4.2.2 |
| sonner | 2.0.7 | Toast notifications (shadcn sonner component) | `npm view sonner version` = 2.0.7 |

### Dev Dependencies

| Library | Version | Purpose |
|---------|---------|---------|
| @types/bcryptjs | latest | TypeScript types for bcryptjs |

### shadcn/ui Components (Phase 1)

Install via `npx shadcn@latest add {name}`:

| Component | Where Used |
|-----------|------------|
| button | Form CTA, admin login, admin logout |
| card | Form container, admin login card, dashboard empty state |
| input | Phone number, password field |
| label | Form field labels |
| select | Area/constituency dropdown |
| checkbox | DPDP consent checkbox |
| sheet | Mobile admin sidebar drawer |
| separator | Section dividers |
| form | React Hook Form integration wrapper |
| sonner | Toast notifications |

### NOT Needed in Phase 1

| Library | Phase | Reason |
|---------|-------|--------|
| recharts / chart | Phase 3 | Analytics charts |
| @tanstack/react-table / data-table | Phase 3 | Response table |
| papaparse | Phase 3 | CSV export |
| next-intl | Phase 4 | Tamil i18n |
| dialog | Phase 2 | OTP entry |

### Installation Commands

```bash
# 1. Create Next.js 16 project
npx create-next-app@latest yoki-vote --typescript --tailwind --eslint --app --src-dir

# 2. Initialize shadcn/ui
npx shadcn@latest init

# 3. Add shadcn/ui components for Phase 1
npx shadcn@latest add button card input label select checkbox sheet separator form sonner

# 4. Core dependencies
npm install prisma @prisma/client iron-session bcryptjs zod@3 react-hook-form @hookform/resolvers

# 5. Dev dependencies
npm install -D @types/bcryptjs

# 6. Initialize Prisma
npx prisma init --datasource-provider postgresql
```

**Important:** Use `zod@3` (not `zod@latest` which installs v4) to avoid compatibility issues with React Hook Form resolvers.

## Architecture Patterns

### Recommended Project Structure

```
src/
  app/
    (public)/                  # Route group -- no auth required
      page.tsx                 # Multi-step supporter form
      layout.tsx               # Public layout (minimal, mobile-optimized)
    admin/
      login/
        page.tsx               # Admin password login page
      dashboard/
        page.tsx               # Dashboard shell (empty state in Phase 1)
      layout.tsx               # Admin layout with auth check + sidebar
    api/
      admin/
        login/
          route.ts             # POST: verify password, set session cookie
        logout/
          route.ts             # POST: clear session cookie
    layout.tsx                 # Root layout (Inter font, metadata)
  components/
    form/
      step-indicator.tsx       # Multi-step progress dots
      candidate-header.tsx     # Photo + name + subtitle
      form-shell.tsx           # Wraps steps with header + indicator + CTA
      personal-details-step.tsx # Phone + area fields
      consent-step.tsx         # DPDP consent checkbox
      placeholder-step.tsx     # Aadhaar placeholder for Phase 2
    admin/
      admin-sidebar.tsx        # Collapsible nav sidebar
      admin-header.tsx         # Top bar with page title
    ui/                        # shadcn/ui generated components
  lib/
    crypto/
      encrypt.ts               # AES-256-GCM encrypt/decrypt functions
      hash.ts                  # SHA-256 + pepper hashing for Aadhaar dedup
    db/
      client.ts                # Prisma client singleton with encryption extension
      schema.prisma            # (actually at prisma/schema.prisma)
    auth/
      session.ts               # iron-session config and helpers
      password.ts              # bcrypt hash/verify helpers
    validators/
      form-schemas.ts          # Zod schemas (phone, area, consent)
      admin-schemas.ts         # Zod schemas (login)
    constants/
      areas.ts                 # Static constituency/area list
  middleware.ts                # Admin route protection (use middleware.ts, NOT proxy.ts -- Windows bug)
prisma/
  schema.prisma                # Database schema
  migrations/                  # Version-controlled SQL migrations
```

### Pattern 1: Admin Auth with iron-session + proxy/middleware

**What:** Single shared password authentication using bcrypt for hashing and iron-session for encrypted cookie sessions. The middleware (proxy.ts on non-Windows, middleware.ts on Windows) performs an optimistic session cookie check on `/admin/*` routes and redirects to login if missing.

**When to use:** All admin route protection in this project.

**Critical Windows note:** Next.js 16 renamed `middleware.ts` to `proxy.ts`, but there is a confirmed open bug (vercel/next.js#85243) where `proxy.ts` does not work with `next start` on Windows 11. **Use `middleware.ts` until this is fixed.** The middleware API itself is identical -- only the filename and export name differ.

**Example:**

```typescript
// src/middleware.ts (use middleware.ts on Windows, proxy.ts elsewhere)
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // Optimistic cookie check -- full validation in layout/server component
  const sessionCookie = request.cookies.get('yoki-admin-session');

  if (request.nextUrl.pathname.startsWith('/admin') &&
      !request.nextUrl.pathname.startsWith('/admin/login')) {
    if (!sessionCookie) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // Redirect logged-in users away from login page
  if (request.nextUrl.pathname === '/admin/login' && sessionCookie) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
```

```typescript
// src/lib/auth/session.ts
import { getIronSession, type SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';

export interface SessionData {
  isLoggedIn: boolean;
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET!, // min 32 characters
  cookieName: 'yoki-admin-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'strict' as const,
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}
```

### Pattern 2: AES-256-GCM Encryption for Aadhaar (Manual, Not Library)

**What:** Application-level encryption of Aadhaar numbers using Node.js built-in crypto module. Each record gets a unique 12-byte IV. The encrypted value, IV, and auth tag are concatenated into a single base64 string for storage.

**Why manual:** The `prisma-field-encryption` package does NOT support Prisma 7 (max Prisma 6.13.0). Must use Node.js crypto directly.

**Example:**

```typescript
// src/lib/crypto/encrypt.ts
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;   // 96-bit IV for GCM
const TAG_LENGTH = 16;  // 128-bit auth tag

function getKey(): Buffer {
  const key = process.env.AADHAAR_ENCRYPTION_KEY;
  if (!key) throw new Error('AADHAAR_ENCRYPTION_KEY not set');
  return Buffer.from(key, 'hex'); // 32 bytes = 256 bits
}

export function encryptAadhaar(aadhaarNumber: string): string {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(aadhaarNumber, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  // Concatenate: IV (12) + authTag (16) + ciphertext (variable)
  return Buffer.concat([iv, authTag, encrypted]).toString('base64');
}

export function decryptAadhaar(encryptedData: string): string {
  const data = Buffer.from(encryptedData, 'base64');
  const iv = data.subarray(0, IV_LENGTH);
  const authTag = data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const ciphertext = data.subarray(IV_LENGTH + TAG_LENGTH);
  const decipher = createDecipheriv(ALGORITHM, getKey(), iv);
  decipher.setAuthTag(authTag);
  return decipher.update(ciphertext) + decipher.final('utf8');
}

export function maskAadhaar(aadhaarNumber: string): string {
  return `XXXX-XXXX-${aadhaarNumber.slice(-4)}`;
}
```

```typescript
// src/lib/crypto/hash.ts
import { createHash } from 'crypto';

export function hashAadhaar(aadhaarNumber: string): string {
  const pepper = process.env.AADHAAR_HASH_PEPPER;
  if (!pepper) throw new Error('AADHAAR_HASH_PEPPER not set');
  return createHash('sha256')
    .update(pepper + aadhaarNumber)
    .digest('hex');
}
```

### Pattern 3: Prisma Client Extension for Transparent Encryption

**What:** Use Prisma 7's `$extends` query component to automatically encrypt Aadhaar on writes and decrypt on reads, so application code never handles raw encryption logic.

**Example:**

```typescript
// src/lib/db/client.ts
import { PrismaClient } from '@prisma/client';
import { encryptAadhaar, decryptAadhaar, maskAadhaar } from '../crypto/encrypt';
import { hashAadhaar } from '../crypto/hash';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

const basePrisma = globalForPrisma.prisma || new PrismaClient();

export const prisma = basePrisma.$extends({
  query: {
    response: {
      async create({ args, query }) {
        if (args.data.aadhaarRaw) {
          const raw = args.data.aadhaarRaw;
          args.data.aadhaarEncrypted = encryptAadhaar(raw);
          args.data.aadhaarHash = hashAadhaar(raw);
          args.data.aadhaarMasked = maskAadhaar(raw);
          delete args.data.aadhaarRaw;
        }
        return query(args);
      },
    },
  },
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = basePrisma;
```

### Pattern 4: Supabase + Prisma Dual Connection Strings

**What:** Supabase requires two connection strings for Prisma: transaction mode (port 6543) for runtime queries and session mode (port 5432) for migrations.

**Example:**

```prisma
// prisma/schema.prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")      // Transaction mode (port 6543, with pgbouncer=true)
  directUrl = env("DIRECT_URL")        // Session mode (port 5432, for migrations)
}
```

```env
# .env
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"
```

### Anti-Patterns to Avoid

- **Using `proxy.ts` on Windows:** Confirmed open bug (vercel/next.js#85243). Use `middleware.ts` until fixed.
- **Installing Zod 4 (default `npm install zod`):** Has known type issues with `@hookform/resolvers` generic wrappers. Pin to `zod@3`.
- **Using `prisma-field-encryption`:** Does not support Prisma 7. Use manual Node.js crypto encryption.
- **Storing raw Aadhaar numbers anywhere:** Not in logs, not in error messages, not in API responses. Only store encrypted, hashed, and masked values.
- **Heavy auth logic in middleware/proxy:** Next.js 16 guidance says proxy is for routing/redirects only. Full session validation should happen in server components or route handlers.
- **Synchronous request API access:** Next.js 16 fully removes sync access to `cookies()`, `headers()`, `params`, `searchParams`. All must be awaited.

## Database Schema

### Prisma Schema (Phase 1)

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model Response {
  id               String   @id @default(uuid())
  name             String?                          // From Aadhaar API (Phase 2)
  phone            String                           // User-entered phone number
  area             String                           // Constituency/area
  aadhaarEncrypted String   @map("aadhaar_encrypted") // AES-256-GCM
  aadhaarHash      String   @unique @map("aadhaar_hash") // SHA-256 for dedup
  aadhaarMasked    String   @map("aadhaar_masked")  // XXXX-XXXX-1234
  support          String?                          // 'yes' | 'no' | 'undecided' (Phase 2)
  verifiedName     String?  @map("verified_name")   // Name from Aadhaar API (Phase 2)
  verifiedAt       DateTime? @map("verified_at")    // When OTP verified (Phase 2)
  consentGiven     Boolean  @default(false) @map("consent_given")
  consentTimestamp DateTime? @map("consent_timestamp")
  ipAddress        String?  @map("ip_address")
  userAgent        String?  @map("user_agent")
  createdAt        DateTime @default(now()) @map("created_at")
  updatedAt        DateTime @updatedAt @map("updated_at")

  @@index([support])
  @@index([area])
  @@index([createdAt])
  @@map("responses")
}
```

**Notes:**
- `aadhaarHash` has `@unique` constraint -- this is the atomic deduplication guard (race-condition proof)
- `support` is nullable in Phase 1 (the support question is Phase 2)
- `name` is nullable in Phase 1 (auto-populated from Aadhaar API in Phase 2)
- `verifiedAt` is nullable in Phase 1 (no live verification yet)
- `aadhaarEncrypted`, `aadhaarHash`, `aadhaarMasked` columns exist from day one to enforce encryption-first design

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Encrypted cookie sessions | Custom JWT + cookie signing | iron-session 8.x | Edge cases in cookie size limits, encryption, rotation. iron-session handles all of this in 2KB. |
| Password hashing | Custom hash function | bcryptjs | Bcrypt has built-in salt, cost factor, timing-safe comparison. Rolling your own is a security risk. |
| Form state management | Custom useState chains | React Hook Form 7.x | Multi-step forms need field persistence across steps, validation on demand, and error mapping. RHF handles all of this with minimal re-renders. |
| Schema validation | Manual if/else validation | Zod 3.x | Shared client/server validation schemas. Type inference. Integration with RHF via resolvers. |
| Input formatting (phone) | Custom regex + masking | HTML `type="tel"` + Zod regex | Browser-native tel keyboard on mobile. Zod validates the format. No masking library needed for this simple case. |
| Admin sidebar collapse | Custom breakpoint detection | shadcn Sheet component | Responsive drawer with proper focus trap, keyboard navigation, and accessibility built in. |

## Common Pitfalls

### Pitfall 1: Next.js 16 Async Request APIs

**What goes wrong:** Code uses `const cookieStore = cookies()` synchronously. Next.js 16 fully removes synchronous access to request APIs.
**Why it happens:** Most online tutorials and code examples are for Next.js 14/15 which supported sync access.
**How to avoid:** Always `await` cookies(), headers(), params, and searchParams. Use `async` functions in all server components and route handlers that access these APIs.
**Warning signs:** Build errors mentioning "Dynamic server usage" or runtime errors about synchronous access.

### Pitfall 2: Zod 4 Auto-Install

**What goes wrong:** Running `npm install zod` installs Zod 4.3.6 (latest). Some Zod 4 features break generic helper types used with `@hookform/resolvers`.
**Why it happens:** Zod 4 is the default `latest` tag on npm as of early 2026. STACK.md says "Zod 3.x" but doesn't pin the major version in install commands.
**How to avoid:** Always `npm install zod@3` to pin to the 3.x line. Verify with `npm ls zod` after install.
**Warning signs:** Type errors like `Type 'Resolver<input<T>, any, output<T>>' is not assignable to type 'Resolver<output<T>, any, output<T>>'`.

### Pitfall 3: Supabase Connection String Without pgbouncer Flag

**What goes wrong:** Prisma connects to Supabase transaction pooler (port 6543) without `?pgbouncer=true`, causing prepared statement errors.
**Why it happens:** Supabase connection strings from the dashboard may not include this parameter. Developers copy-paste without modification.
**How to avoid:** Always append `?pgbouncer=true&connection_limit=1` to the transaction mode URL. Use `directUrl` for migrations.
**Warning signs:** Errors about prepared statements, connection timeouts, or "Max client connections reached".

### Pitfall 4: Windows proxy.ts Bug

**What goes wrong:** On Windows 11, `proxy.ts` does not execute when running `next start` (production builds).
**Why it happens:** Confirmed Next.js bug (vercel/next.js#85243) related to Windows file path handling.
**How to avoid:** Use `middleware.ts` (the deprecated name) on Windows. It works identically -- same API, same behavior.
**Warning signs:** Admin routes accessible without authentication in production but work fine in development.

### Pitfall 5: Prisma Client Not Singleton in Development

**What goes wrong:** Hot module reload in Next.js creates multiple Prisma client instances, exhausting the database connection pool.
**Why it happens:** Every HMR cycle re-imports the module, creating a new PrismaClient. Supabase free tier has limited connections.
**How to avoid:** Store the Prisma client on `globalThis` and reuse it in development. See Pattern 3 code example above.
**Warning signs:** "Max client connections reached" errors during development, especially after saving files rapidly.

### Pitfall 6: Missing Encryption Key Environment Variables

**What goes wrong:** Application starts but crashes on the first database write because `AADHAAR_ENCRYPTION_KEY` or `AADHAAR_HASH_PEPPER` are not set.
**Why it happens:** `.env.local` is not committed to git. Developer forgets to set variables after cloning.
**How to avoid:** Add startup validation that checks for required env vars and fails fast with a clear error message. Include `.env.example` with placeholder values.
**Warning signs:** Runtime `Error: AADHAAR_ENCRYPTION_KEY not set` on first form submission attempt.

## Code Examples

### Environment Variables (.env.example)

```env
# Supabase Database
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"

# Aadhaar Encryption (generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
AADHAAR_ENCRYPTION_KEY=""
AADHAAR_HASH_PEPPER=""

# Admin Auth
ADMIN_PASSWORD_HASH=""  # Generate with: node -e "require('bcryptjs').hash('your-password', 12).then(console.log)"
SESSION_SECRET=""       # Minimum 32 characters (generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")

# Next.js
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Admin Login Route Handler

```typescript
// src/app/api/admin/login/route.ts
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSession } from '@/lib/auth/session';
import { loginSchema } from '@/lib/validators/admin-schemas';

// Rate limiting: simple in-memory store (sufficient for single-password admin)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown';

  // Rate limit check
  const now = Date.now();
  const attempts = loginAttempts.get(ip);
  if (attempts && attempts.count >= 5 && now < attempts.resetAt) {
    return NextResponse.json(
      { error: 'Too many attempts. Please try again in 5 minutes.' },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const isValid = await bcrypt.compare(
    parsed.data.password,
    process.env.ADMIN_PASSWORD_HASH!
  );

  if (!isValid) {
    // Track failed attempt
    const current = loginAttempts.get(ip) || { count: 0, resetAt: 0 };
    loginAttempts.set(ip, {
      count: current.count + 1,
      resetAt: now + 5 * 60 * 1000, // 5 minutes
    });
    return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 });
  }

  // Clear rate limit on success
  loginAttempts.delete(ip);

  // Set session
  const session = await getSession();
  session.isLoggedIn = true;
  await session.save();

  return NextResponse.json({ success: true });
}
```

### Zod Form Schemas

```typescript
// src/lib/validators/form-schemas.ts
import { z } from 'zod';

export const personalDetailsSchema = z.object({
  phone: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    .regex(/^[6-9]\d{9}$/, 'Enter a valid Indian mobile number'),
  area: z
    .string()
    .min(1, 'Please select your area'),
});

export const consentSchema = z.object({
  consent: z
    .boolean()
    .refine(val => val === true, 'You must provide consent to continue'),
});

export type PersonalDetailsInput = z.infer<typeof personalDetailsSchema>;
export type ConsentInput = z.infer<typeof consentSchema>;
```

## State of the Art

| Old Approach (STACK.md / pre-research) | Current Approach (verified) | Impact |
|---|---|---|
| `middleware.ts` for route protection | `proxy.ts` (Next.js 16), but use `middleware.ts` on Windows due to bug | Must use old filename on Windows; document migration plan for when bug is fixed |
| Zod 3.x | Zod 4.x is latest (4.3.6), but Zod 3.x (3.25.76) recommended for stability | Pin `zod@3` in install commands |
| Prisma middleware (`$use`) for encryption | Prisma `$extends` query component (middleware removed in Prisma 7) | Different API surface; extension-based, not global middleware |
| `prisma-field-encryption` for transparent encryption | Manual Node.js crypto (library does not support Prisma 7) | Must write encrypt/decrypt functions manually |
| `next lint` command for linting | ESLint CLI directly (`next lint` removed in Next.js 16) | Need to configure ESLint independently |
| Sync `cookies()` / `headers()` | Must `await` all request APIs (sync access fully removed in Next.js 16) | Every server component / route handler that reads cookies or headers must be async |

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js 16 (requires 20.9+) | Yes | 25.0.0 | -- |
| npm | Package management | Yes | 11.6.2 | -- |
| npx | create-next-app, shadcn CLI | Yes | 11.6.2 | -- |
| git | Version control | Yes | 2.51.1 | -- |
| PostgreSQL (Supabase) | Database | Remote (Mumbai) | Hosted | -- |

**Missing dependencies with no fallback:** None -- all required tools are available.

**Note:** Supabase project must be created manually in the Supabase dashboard before database commands work. This is a one-time setup step that should be a prerequisite task in the plan.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest (recommended for Next.js 16 + Turbopack) |
| Config file | `vitest.config.ts` (needs creation in Wave 0) |
| Quick run command | `npx vitest run --reporter=verbose` |
| Full suite command | `npx vitest run` |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| VRFY-05 | AES-256-GCM encryption produces valid ciphertext; decryption returns original | unit | `npx vitest run src/lib/crypto/__tests__/encrypt.test.ts` | Wave 0 |
| SECR-04 | SHA-256 hash is deterministic; same input = same hash; different input = different hash | unit | `npx vitest run src/lib/crypto/__tests__/hash.test.ts` | Wave 0 |
| SECR-04 | Unique constraint on aadhaar_hash prevents duplicate inserts | integration | `npx vitest run src/lib/db/__tests__/dedup.test.ts` | Wave 0 |
| RESP-02 | Phone schema rejects non-10-digit, non-6-9-start inputs; accepts valid | unit | `npx vitest run src/lib/validators/__tests__/form-schemas.test.ts` | Wave 0 |
| RESP-04 | Consent schema requires true; rejects false/undefined | unit | `npx vitest run src/lib/validators/__tests__/form-schemas.test.ts` | Wave 0 |
| DASH-01 | Login route returns 401 for wrong password; sets session cookie for correct | integration | `npx vitest run src/app/api/admin/__tests__/login.test.ts` | Wave 0 |
| DASH-01 | Login rate limiting blocks after 5 failed attempts | integration | `npx vitest run src/app/api/admin/__tests__/login.test.ts` | Wave 0 |
| FORM-01 | Form renders at 320px width without horizontal overflow | manual-only | Visual inspection on mobile viewport | -- |
| FORM-02 | Page loads under 3s on throttled 3G | manual-only | Lighthouse audit with 3G throttle | -- |
| FORM-04 | Candidate branding visible (photo, name, colors) | manual-only | Visual inspection | -- |
| SECR-01 | HTTPS enforced | manual-only | Verify on Vercel deployment (automatic) | -- |

### Sampling Rate

- **Per task commit:** `npx vitest run --reporter=verbose`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before verification

### Wave 0 Gaps

- [ ] `vitest.config.ts` -- Vitest configuration with path aliases matching tsconfig
- [ ] `src/lib/crypto/__tests__/encrypt.test.ts` -- Covers VRFY-05 (encrypt/decrypt roundtrip, unique IVs)
- [ ] `src/lib/crypto/__tests__/hash.test.ts` -- Covers SECR-04 (deterministic hash, pepper requirement)
- [ ] `src/lib/validators/__tests__/form-schemas.test.ts` -- Covers RESP-02, RESP-04
- [ ] `src/app/api/admin/__tests__/login.test.ts` -- Covers DASH-01 (auth + rate limit)
- [ ] Framework install: `npm install -D vitest @vitejs/plugin-react`

## Open Questions

1. **Supabase project creation**
   - What we know: A Supabase project in Mumbai region (ap-south-1) is needed. Free tier is sufficient.
   - What's unclear: Whether the project has already been created, or if the plan should include a task for it.
   - Recommendation: Include a prerequisite task that documents the Supabase setup steps and expected connection string format. The actual creation happens manually in the Supabase dashboard.

2. **Candidate photo asset**
   - What we know: UI-SPEC requires a 64x64 rounded candidate photo in the form header.
   - What's unclear: Whether a photo of Yokeshraj Venkatesan is available as a digital asset.
   - Recommendation: Use a placeholder image in Phase 1. Add a `public/candidate-photo.jpg` placeholder. Real photo can be swapped in without code changes.

3. **Area/constituency list**
   - What we know: The form needs a dropdown of areas/constituencies.
   - What's unclear: The exact list of constituencies/areas relevant to the campaign.
   - Recommendation: Hardcode a representative list of Tamil Nadu assembly constituencies in a static JSON file. Easy to update without code changes.

4. **When to migrate middleware.ts to proxy.ts**
   - What we know: Next.js 16 wants `proxy.ts`, but Windows 11 has a confirmed bug.
   - What's unclear: When the fix will ship.
   - Recommendation: Use `middleware.ts` now. Add a TODO comment. When deploying to Vercel (Linux), it may work -- but keep `middleware.ts` for local dev consistency. Test `proxy.ts` on Vercel after deployment.

## Sources

### Primary (HIGH confidence)
- [Next.js 16 Upgrade Guide](https://nextjs.org/docs/app/guides/upgrading/version-16) -- proxy.ts migration, async APIs, Turbopack
- [Next.js 16.2 Release](https://nextjs.org/blog/next-16-2) -- Latest version details
- [Prisma Client Extensions: Query](https://www.prisma.io/docs/orm/prisma-client/client-extensions/query) -- $extends replacement for middleware
- [Prisma 7 Upgrade Guide](https://www.prisma.io/docs/orm/more/upgrade-guides/upgrading-versions/upgrading-to-prisma-7) -- Middleware removal
- [Supabase + Prisma Integration](https://supabase.com/docs/guides/database/prisma) -- Connection strings, pgbouncer
- [iron-session GitHub](https://github.com/vvo/iron-session) -- Session library
- npm registry version verification (all packages verified 2026-03-23)

### Secondary (MEDIUM confidence)
- [Zod v4 + hookform/resolvers Issue #4992](https://github.com/colinhacks/zod/issues/4992) -- Type compatibility issues
- [@hookform/resolvers npm](https://www.npmjs.com/package/@hookform/resolvers) -- Zod 3/4 auto-detection
- [vercel/next.js#85243](https://github.com/vercel/next.js/issues/85243) -- Windows proxy.ts bug
- [prisma-field-encryption](https://github.com/47ng/prisma-field-encryption) -- Confirmed max Prisma 6.13.0
- [Supabase Connection String Guide 2026](https://www.weweb.io/blog/supabase-connection-string-guide-ports-pooling) -- Pooler configuration

### Tertiary (LOW confidence)
- [Next.js proxy.ts Auth Migration Guide](https://medium.com/@securestartkit/next-js-proxy-ts-auth-migration-guide-ff7489ec8735) -- Community patterns for auth in proxy

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- All versions verified against npm registry on 2026-03-23
- Architecture: HIGH -- Next.js 16 patterns verified against official upgrade guide
- Pitfalls: HIGH -- Windows bug confirmed via GitHub issue, Zod 4 issues confirmed via GitHub issue, Prisma 7 encryption gap confirmed via npm page
- Database schema: HIGH -- Standard Prisma + Supabase pattern verified via official docs

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable ecosystem, 30-day window)
