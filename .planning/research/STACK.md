# Technology Stack

**Project:** Yoki Vote - Supporter Verification & Response Collection
**Researched:** 2026-03-23

## Recommended Stack

### Core Framework

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Next.js | 16.x (latest 16.0.10+) | Full-stack framework (SSR, API routes, React) | Current stable major version. App Router is the standard. Handles both the public form (SSR for SEO/performance) and admin dashboard. API routes eliminate need for separate backend. Vercel deployment is seamless. | HIGH |
| React | 19.x | UI library | Ships with Next.js 16. Server Components reduce client JS bundle for the public form (critical for mobile users on slow Indian networks). | HIGH |
| TypeScript | 5.x | Type safety | Non-negotiable for a project handling sensitive PII (Aadhaar). Catches encryption/decryption type errors at compile time. Prisma generates types from schema. | HIGH |

### Database & ORM

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Supabase (PostgreSQL) | Hosted (Mumbai region ap-south-1) | Database + auth infrastructure | Mumbai region (ap-south-1) = low latency for Indian users. Free tier covers 500MB storage (more than enough for 10K responses). Built-in Row Level Security. Generous free tier for MVP budget. | HIGH |
| Prisma ORM | 7.x (latest 7.4.0) | Database access layer, migrations, type-safe queries | Prisma 7 is the current major release (Nov 2025). Rebuilt in TypeScript -- 70% faster type checking, ~98% fewer types to evaluate. Works perfectly with Supabase's PostgreSQL. Schema-first approach generates type-safe client. Migrations are version-controlled SQL. | HIGH |

**Why Supabase over Neon:** Supabase provides auth, database, and edge functions in one platform. For this project, the bundled dashboard + free tier + Mumbai region is the right fit. Neon is a better pure-database choice, but we need the platform features. Supabase's free tier (50K monthly active users, 500MB storage) covers our scale of 1K-10K responses comfortably.

**Why Prisma over Supabase JS Client alone:** We need application-level encryption of Aadhaar numbers before they hit the database. Prisma's middleware/extensions let us intercept writes to encrypt and reads to decrypt transparently. The Supabase JS client bypasses this control. Prisma also gives us migration files we can version control.

### Aadhaar Verification API

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Sandbox.co.in (Primary) | REST API v1 | Aadhaar OTP verification | Well-documented REST API with clear 2-step flow: Generate OTP then Verify OTP. Returns verified name, DOB, address, gender, photo. Test environment available at test-api.sandbox.co.in. Tiered pricing, developer-friendly docs. Used by Amazon and Airbnb for verification. | MEDIUM |
| Surepass (Fallback) | REST API | Aadhaar OTP verification (alternative) | Backup provider if Sandbox onboarding is slow. Similar OTP-based flow. INR 73.5 Cr annual revenue -- established player. Requires sales contact for API key. | MEDIUM |

**Aadhaar API Flow (Sandbox.co.in):**
1. `POST /kyc/aadhaar/okyc/otp` -- Send Aadhaar number + consent -> OTP sent to registered mobile
2. `POST /kyc/aadhaar/okyc/otp/verify` -- Send reference_id + OTP -> Returns verified identity data (name, DOB, address, photo)

**Headers required:** `Authorization` (JWT), `x-api-key`, `Content-Type: application/json`

**Why MEDIUM confidence on Aadhaar providers:** Pricing is opaque (contact sales). Onboarding timeline unknown. API may require KYC/AUA registration. The provider choice may need to change based on who onboards fastest, given the campaign timeline pressure.

### UI Components & Styling

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| shadcn/ui | CLI v4 (March 2026) | UI component system | Industry standard for Next.js projects. Copy-paste components you own. Built on Radix UI + Tailwind CSS. Includes Chart component (built on Recharts) and Data Table component (built on TanStack Table) -- both critical for the admin dashboard. Latest v4 has component styles (Vega, Nova, etc.) for quick theming. | HIGH |
| Tailwind CSS | 4.x (4.1+) | Utility-first CSS | Ships with shadcn/ui. Rust-based Oxide engine = 5x faster builds. CSS-first config via @theme directive. No tailwind.config.js needed. | HIGH |
| Radix UI | Latest | Accessible primitives | Underlying primitives for shadcn/ui. Handles dialog, dropdown, tooltip accessibility automatically. | HIGH |

### Charts & Data Tables (Admin Dashboard)

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Recharts | 3.x (via shadcn/ui Chart) | Area-wise breakdowns, trends, pie charts | shadcn/ui has built-in Chart components powered by Recharts. 9.5M weekly downloads. SVG-based, responsive, dark/light mode via CSS variables. No separate chart library needed -- shadcn/ui wraps it. | HIGH |
| TanStack Table | 8.x (via shadcn/ui DataTable) | Response table with filters, sorting, pagination | shadcn/ui DataTable component uses TanStack Table. Headless -- full control over markup. Handles column visibility, sorting, filtering, pagination. Supports 10K+ rows with virtualization. | HIGH |

### Data Export

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| PapaParse | 5.x | CSV export of response data | Most robust CSV library in the JS ecosystem (11K+ GitHub stars, since 2014). `unparse()` converts JSON to CSV. BOM support for Excel compatibility. No need for react-papaparse wrapper -- use PapaParse directly with Blob download for minimal dependencies. | HIGH |

### Encryption (Aadhaar PII at Rest)

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Node.js crypto (built-in) | Node 20+ | AES-256-GCM encryption for Aadhaar numbers | Built into Node.js -- no external dependency. AES-256-GCM provides confidentiality + integrity + authenticity in one algorithm. NIST-approved. Use 96-bit random IV per encryption, 256-bit key, store IV + authTag alongside ciphertext. OWASP recommended. | HIGH |

**Encryption approach:**
- Aadhaar numbers encrypted with AES-256-GCM before database storage
- Encryption key stored in environment variable (Vercel encrypted env vars or similar)
- Each record gets unique IV (crypto.randomBytes(12))
- Store: encrypted_aadhaar, iv, authTag as separate database columns
- Hash Aadhaar separately (SHA-256) for duplicate detection without decryption
- Never log or expose raw Aadhaar numbers in API responses

### Authentication (Admin Dashboard)

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Next.js middleware + bcrypt | Next.js built-in | Simple password-protected admin | PROJECT.md specifies single shared password (not individual accounts). No need for full auth system. Hash the password with bcrypt, store hash in env var. Next.js middleware checks session cookie on /admin/* routes. Use `iron-session` for encrypted cookie sessions. | HIGH |
| iron-session | 8.x | Encrypted cookie sessions | Lightweight encrypted session cookies. No database session table needed. Perfect for single-password admin access. Stateless -- works with edge/serverless. | HIGH |

**Why not Supabase Auth:** Overkill for single shared password. Supabase Auth is designed for user registration/login flows. A campaign team sharing one password needs a simpler solution. If individual accounts are needed later, Supabase Auth can be added.

### Deployment & Infrastructure

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Vercel | Pro ($20/mo) or Hobby (free) | Hosting + CDN + edge | Native Next.js platform. Global CDN with edge caching. Git push to deploy. Hobby tier is free and includes 1M edge requests/month. Pro tier ($20/mo) for production with 40h function duration. Fluid Compute billing is cost-effective. | HIGH |
| Supabase (Mumbai) | Free tier -> Pro ($25/mo) | Database hosting | Same platform as database. Free tier: 500MB storage, 50K MAU, Nano compute. Pro tier if needed: 8GB storage, 100K MAU. Mumbai region = low latency for Indian users. | HIGH |

**Total MVP infrastructure cost: $0/month** (Vercel Hobby + Supabase Free tier). Scale to ~$45/month (Vercel Pro + Supabase Pro) if needed.

### Form Validation

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Zod | 3.x | Schema validation (shared client/server) | Type-safe schema validation that works on both client (form validation) and server (API route validation). Integrates with React Hook Form. Validates Aadhaar format (12 digits), phone number, constituency fields. | HIGH |
| React Hook Form | 7.x | Form state management | Minimal re-renders. Works with Zod via @hookform/resolvers. Handles the multi-step Aadhaar verification form (enter details -> OTP -> confirm). | HIGH |

### Internationalization (Tamil Support)

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| next-intl | 3.x | Tamil + English language support | PROJECT.md notes Tamil Nadu audience. next-intl is the standard i18n library for Next.js App Router. Message-based translations. Lightweight. Can defer to Phase 2 if timeline is tight. | MEDIUM |

**Why MEDIUM confidence:** Tamil language support is mentioned as a consideration, not a hard requirement. May not be needed for MVP if the audience is comfortable with English. Evaluate during Phase 1.

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Framework | Next.js 16 | Remix / SvelteKit | Next.js has the strongest ecosystem for this stack (Vercel, shadcn/ui, Prisma integration). Remix lacks the component ecosystem. SvelteKit is great but has fewer ready-made dashboard components. |
| Database | Supabase (PostgreSQL) | Neon / PlanetScale / MongoDB | Neon lacks auth/platform features. PlanetScale dropped free tier. MongoDB is wrong for relational data (responses linked to verified identities). Supabase gives Mumbai region + free tier + platform. |
| ORM | Prisma 7 | Drizzle ORM | Drizzle is lighter and faster for simple queries, but Prisma's middleware for transparent encryption and its migration tooling are more valuable for this PII-handling project. Prisma 7's TypeScript rewrite closes the performance gap. |
| UI | shadcn/ui | Material UI / Ant Design / Chakra UI | shadcn/ui is copy-paste (you own the code), works with Tailwind, has built-in Chart + DataTable components. MUI/Ant are heavier, opinionated, and harder to customize. Chakra UI has less momentum in 2025-2026. |
| Charts | Recharts (via shadcn/ui) | Chart.js / Tremor / ECharts | Recharts comes built into shadcn/ui Charts. Zero additional setup. Chart.js is canvas-based (harder to style with Tailwind). Tremor was acquired by Vercel and is built ON Recharts anyway. |
| Deployment | Vercel | Railway / Render / AWS Amplify | Vercel is the native platform for Next.js. Zero-config deployment. Other platforms require more configuration and lack Next.js-specific optimizations. |
| Aadhaar API | Sandbox.co.in | Surepass / Perfios / IDfy | Sandbox has the best-documented developer API (ReadMe-style docs). Two clear endpoints. Test environment available. Surepass requires sales contact. Perfios is enterprise-focused. |
| Auth | iron-session + bcrypt | NextAuth.js / Supabase Auth | Overkill. Single shared password does not need OAuth providers, user registration, or session database tables. iron-session is a 2KB library that encrypts cookies. |
| CSV Export | PapaParse | react-csv / xlsx | react-csv has limited maintenance. PapaParse's `unparse()` is battle-tested. xlsx is only needed for Excel-specific features we don't need. |

## Do NOT Use

| Technology | Why Not |
|------------|---------|
| MongoDB | Relational data (responses, verifications, areas). PostgreSQL is the right choice. |
| Firebase | No Mumbai region for Firestore. Vendor lock-in. Supabase is the better Firebase alternative with PostgreSQL. |
| Express.js (separate backend) | Next.js API routes handle everything. Separate backend adds deployment complexity, CORS issues, and doubles infrastructure cost. |
| NextAuth.js / Auth.js | Massive overhead for single-password admin. Designed for multi-provider OAuth flows. |
| Tailwind CSS v3 | v4 is stable since Jan 2025. Significantly faster. shadcn/ui CLI v4 targets v4. |
| Prisma 6.x | Prisma 7 is current. Major rewrite in TypeScript with 70% faster type checking. No reason to use deprecated version. |

## Installation

```bash
# Create Next.js 16 project with TypeScript + Tailwind CSS v4
npx create-next-app@latest yoki-vote --typescript --tailwind --eslint --app --src-dir

# Initialize shadcn/ui with CLI v4
npx shadcn@latest init

# Add shadcn/ui components needed
npx shadcn@latest add button card input label dialog table chart badge separator select tabs dropdown-menu toast form

# Core dependencies
npm install prisma @prisma/client iron-session zod react-hook-form @hookform/resolvers papaparse

# Dev dependencies
npm install -D @types/papaparse

# Aadhaar API -- no SDK, use built-in fetch()
# Encryption -- use built-in Node.js crypto module
# Charts -- included via shadcn/ui chart component (uses recharts)
# Data tables -- included via shadcn/ui table component (uses @tanstack/react-table)
```

```bash
# Initialize Prisma with PostgreSQL
npx prisma init --datasource-provider postgresql

# Set DATABASE_URL in .env to Supabase connection string
# Format: postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
```

## Version Summary

| Package | Version | Release Date | Status |
|---------|---------|-------------|--------|
| Next.js | 16.0.10+ | Dec 2025 | Current stable major |
| React | 19.x | 2024 | Current stable |
| TypeScript | 5.x | 2024-2025 | Current stable |
| Prisma | 7.4.0 | 2026 | Current stable major |
| Tailwind CSS | 4.1+ | Jan 2025 (4.0 GA) | Current stable major |
| shadcn/ui CLI | v4 | March 2026 | Latest |
| Recharts | 3.6+ | 2025 | Current stable |
| TanStack Table | 8.x | 2024-2025 | Current stable |
| iron-session | 8.x | 2024 | Current stable |
| Zod | 3.x | 2024-2025 | Current stable |
| React Hook Form | 7.x | 2024-2025 | Current stable |
| PapaParse | 5.x | 2024 | Current stable |

## Sources

- [Next.js 16 release](https://nextjs.org/blog) -- HIGH confidence
- [Next.js 15.5 release notes](https://nextjs.org/blog/next-15-5) -- HIGH confidence
- [Prisma 7 announcement](https://www.prisma.io/blog/announcing-prisma-orm-7-0-0) -- HIGH confidence
- [Prisma 7.4.0 release](https://www.prisma.io/blog) -- HIGH confidence
- [shadcn/ui CLI v4 changelog](https://ui.shadcn.com/docs/changelog/2026-03-cli-v4) -- HIGH confidence
- [shadcn/ui Chart component docs](https://ui.shadcn.com/docs/components/radix/chart) -- HIGH confidence
- [shadcn/ui Data Table docs](https://ui.shadcn.com/docs/components/radix/data-table) -- HIGH confidence
- [Tailwind CSS v4.0 release](https://tailwindcss.com/blog/tailwindcss-v4) -- HIGH confidence
- [Supabase available regions](https://supabase.com/docs/guides/platform/regions) -- HIGH confidence
- [Supabase Mumbai region confirmation](https://supabase.com/docs/guides/functions/regional-invocation) -- HIGH confidence
- [Sandbox.co.in Aadhaar OKYC Generate OTP](https://developer.sandbox.co.in/reference/aadhaar-okyc-generate-otp-api) -- MEDIUM confidence
- [Sandbox.co.in Aadhaar Verify OTP](https://developer.sandbox.co.in/api-reference/kyc/aadhaar/endpoints/verify_otp) -- MEDIUM confidence
- [Surepass Aadhaar Verification](https://surepass.io/aadhaar-verification-api/) -- MEDIUM confidence
- [Recharts npm trends](https://npmtrends.com/@tremor/react-vs-chart.js-vs-d3-vs-echarts-vs-plotly.js-vs-recharts) -- HIGH confidence
- [OWASP Node.js Cryptography Practices](https://www.nodejs-security.com/blog/owasp-nodejs-authentication-authorization-cryptography-practices) -- HIGH confidence
- [Node.js crypto documentation](https://nodejs.org/api/crypto.html) -- HIGH confidence
- [Vercel pricing breakdown](https://flexprice.io/blog/vercel-pricing-breakdown) -- MEDIUM confidence
- [Supabase vs Neon comparison](https://www.bytebase.com/blog/neon-vs-supabase/) -- MEDIUM confidence
- [Prisma + Supabase integration](https://supabase.com/partners/integrations/prisma) -- HIGH confidence
