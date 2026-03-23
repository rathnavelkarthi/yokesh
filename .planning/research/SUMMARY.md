# Project Research Summary

**Project:** Yoki Vote - Supporter Verification & Response Collection
**Domain:** Election campaign supporter verification platform (India, Tamil Nadu, Aadhaar-based)
**Researched:** 2026-03-23
**Confidence:** HIGH (stack, architecture), MEDIUM (Aadhaar API provider, legal compliance)

## Executive Summary

Yoki Vote is a purpose-built web platform for an Indian election campaign that collects verified supporter responses using Aadhaar OTP-based identity verification. No existing product combines Aadhaar-verified identity with supporter response collection for Indian elections -- the major campaign CRM platforms (NGP VAN, NationBuilder) are US/EU-focused, and generic survey tools like Google Forms lack identity verification. The recommended approach is a Next.js 16 full-stack application deployed on Vercel, backed by Supabase PostgreSQL in the Mumbai region, with a mobile-first public form for voters and a password-protected admin dashboard for the campaign team. The stack is mature, well-documented, and can launch on a zero-cost infrastructure tier.

The highest-risk element is not the technology but the Aadhaar integration and its legal requirements. Three hard blockers must be resolved before or during Phase 1: (1) establishing a Sub-AUA legal arrangement with the Aadhaar API provider (Sandbox.co.in or Surepass), which can take up to 30 days, (2) implementing compliant Aadhaar data handling -- never store raw Aadhaar numbers, use only hashes for deduplication and masked values for display, and (3) meeting DPDP Act 2023 consent requirements with a bilingual (Tamil + English) consent notice. Failure on any of these three points exposes the campaign to criminal liability under the Aadhaar Act (up to 1 year imprisonment) or fines up to INR 250 crore under DPDP.

The recommended mitigation strategy is to begin the AUA/Sub-AUA onboarding process immediately while building the form and dashboard UI in parallel with mock data. The architecture is deliberately simple -- a monolith with clear internal boundaries -- because the campaign is time-sensitive and the expected scale (1K-10K responses) does not justify distributed systems. The critical path is: database schema with encryption from day one, Aadhaar API integration with rate limiting and CAPTCHA, then the admin dashboard consuming the collected data.

## Key Findings

### Recommended Stack

The stack centers on Next.js 16 with TypeScript, Supabase PostgreSQL (Mumbai region), and Prisma 7 ORM. This combination provides server-side rendering for the mobile-first public form (critical for 3G networks in rural Tamil Nadu), API routes that eliminate the need for a separate backend, and type-safe database access with middleware hooks for transparent Aadhaar encryption. The UI layer uses shadcn/ui (CLI v4) which bundles Recharts for dashboard charts and TanStack Table for the response data table -- no additional visualization libraries needed. Total MVP infrastructure cost is $0/month on free tiers.

**Core technologies:**
- **Next.js 16 + React 19:** Full-stack framework with App Router, Server Components for minimal client JS, Vercel-native deployment
- **Supabase PostgreSQL (Mumbai ap-south-1):** Hosted database with low latency for Indian users, free tier covers 500MB/50K MAU
- **Prisma 7:** Type-safe ORM with middleware for transparent Aadhaar encryption/decryption, version-controlled migrations
- **shadcn/ui + Tailwind CSS 4:** Copy-paste component system with built-in Chart and DataTable components
- **Node.js crypto (built-in):** AES-256-GCM encryption for Aadhaar PII, no external dependency
- **iron-session:** Lightweight encrypted cookie sessions for single-password admin auth
- **Sandbox.co.in:** Aadhaar OTP verification API (two-step: generate OTP, verify OTP) -- MEDIUM confidence, pending onboarding
- **Zod + React Hook Form:** Shared client/server validation, multi-step form state management

### Expected Features

**Must have (table stakes -- P1):**
- Mobile-responsive supporter form (90%+ traffic from WhatsApp on mobile)
- Aadhaar OTP verification flow (core value prop: one person, one verified response)
- Support response collection (Yes/No/Undecided -- single tap)
- Duplicate prevention via Aadhaar hash with database unique constraint
- Aadhaar encryption at rest (AES-256-GCM) and masked display (XXXX-XXXX-1234)
- DPDP-compliant consent collection (bilingual, unchecked checkbox, clear purpose statement)
- Password-protected admin dashboard with response data table
- Summary statistics, basic filters, CSV export
- Rate limiting and CAPTCHA on the public form (protects API costs and data integrity)
- HTTPS enforcement (non-negotiable for Aadhaar data)

**Should have (differentiators -- P2):**
- Tamil language support (bilingual toggle, critical for constituency adoption)
- WhatsApp Open Graph preview tags (professional sharing in WhatsApp groups)
- QR code generation for physical campaign materials
- Area-wise breakdown charts and response trend over time
- Auto-refresh dashboard during active campaign pushes
- Candidate branding polish

**Defer (v2+):**
- Geographic heatmap (requires structured geo data, high complexity)
- Response change tracking (undecided-to-supporter shifts)
- Individual admin accounts (only if team exceeds 5 people)
- Multi-language expansion beyond Tamil/English

**Anti-features (do not build):**
- Native mobile app (web link from WhatsApp is zero-friction)
- Social media login (Aadhaar IS the identity layer)
- Multi-candidate/multi-tenant support (premature abstraction for a single-candidate campaign)
- Offline mode (impossible -- Aadhaar OTP requires network)

### Architecture Approach

The architecture is a Next.js monolith with four clean layers: a public form layer (SSR pages for voter-facing UI), an API layer (server-side routes proxying Aadhaar calls and handling submissions), a data layer (PostgreSQL with encrypted Aadhaar storage and hash-based deduplication), and an admin dashboard layer (Server Components fetching aggregated data). The Aadhaar API is always server-proxied -- API keys never reach the client. A verification token (short-lived JWT or session) cryptographically links the OTP verification to the submission, preventing users from bypassing verification. The database schema is simple: one responses table with encrypted Aadhaar, hash index, masked display value, support response, area, and timestamps.

**Major components:**
1. **Public Form (multi-step):** Landing with branding/consent, Aadhaar input + OTP flow, support question, thank-you confirmation
2. **Aadhaar Verification Service:** Server-side proxy to Sandbox/Surepass, rate-limited, with reference_id caching (5-min TTL) between OTP steps
3. **Submission Pipeline:** Validate verification token, hash Aadhaar for dedup check, encrypt Aadhaar, store response in single transaction
4. **Admin Dashboard:** Password-gated, aggregation queries for charts (support distribution, area breakdown, trends), paginated response table, CSV export
5. **Security Layer:** Middleware for admin route protection, rate limiting per IP, CAPTCHA before Aadhaar API calls, encrypted session cookies

### Critical Pitfalls

1. **Storing raw Aadhaar numbers** -- Never store the full 12-digit number. Use only hashes (SHA-256 + pepper) for deduplication and masked values (last 4 digits) for display. The Aadhaar API provider handles the data vault compliance. Violation carries criminal penalties under the Aadhaar Act.
2. **Operating without AUA/Sub-AUA license** -- Having an API key does not equal legal authorization. The campaign must establish a formal Sub-AUA arrangement with the provider before launch. This takes up to 30 days and is a blocking dependency. If the timeline is too tight, fall back to offline Aadhaar verification (XML/QR).
3. **DPDP Act consent non-compliance** -- Consent must be bilingual (Tamil + English), specific, informed, and given via clear affirmative action (unchecked checkbox). Pre-checked boxes and bundled consent violate the law. Penalties reach INR 250 crore.
4. **Aadhaar OTP delivery failures** -- Many users have different current phone numbers than their UIDAI-registered number, or live in poor network areas. Build the OTP flow as primary but design fallback methods (offline XML, QR). Implement 30-second cooldown timers and map UIDAI error codes to user-friendly messages.
5. **Adversarial abuse of the public link** -- Bots can spam the form, exhaust API quota, and pollute data. Implement CAPTCHA (Cloudflare Turnstile), IP-based rate limiting, client-side Aadhaar format validation (including Verhoeff checksum) before any API call, and API budget alerts.
6. **WhatsApp viral traffic spike** -- When shared virally, thousands hit the form simultaneously. Use serverless hosting (Vercel auto-scales), CDN for static assets, connection pooling, and load test with 500+ concurrent users before distribution.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation and Form Shell
**Rationale:** Everything depends on the database schema and project structure. The form UI can be built with mock data while Aadhaar API access is being arranged. Aadhaar encryption and hash-based deduplication must be designed into the schema from day one -- retrofitting is dangerous.
**Delivers:** Deployable Next.js app with database schema, public form UI (multi-step without live Aadhaar), admin auth + dashboard shell, encryption utilities, consent flow
**Addresses:** Mobile-responsive form, password-protected admin, HTTPS, consent collection, Aadhaar encryption at rest, database schema with indexes
**Avoids:** Pitfall 1 (raw Aadhaar storage -- schema enforces encryption from start), Pitfall 3 (DPDP consent -- designed into form from day one)
**Stack elements:** Next.js 16, Prisma 7 + Supabase, shadcn/ui, Tailwind CSS 4, Node.js crypto, iron-session, Zod + React Hook Form

### Phase 2: Aadhaar Verification Integration
**Rationale:** This is the core differentiator and highest-risk component due to external API dependency. Must work before the system has value. Rate limiting and CAPTCHA must ship alongside -- not after -- the verification flow to protect API costs.
**Delivers:** Working two-step OTP flow, server-proxied API calls, verification token linking OTP to submission, full submission pipeline (validate, hash, encrypt, store), deduplication with unique constraint, rate limiting, CAPTCHA
**Addresses:** Aadhaar OTP verification, duplicate prevention, support response collection, rate limiting
**Avoids:** Pitfall 2 (no AUA license -- provider arrangement must be in place), Pitfall 4 (OTP failures -- error handling and cooldown timers ship with the flow), Pitfall 5 (adversarial abuse -- CAPTCHA and rate limiting are mandatory)
**Stack elements:** Sandbox.co.in API, Node.js crypto (hashing), Cloudflare Turnstile

### Phase 3: Admin Dashboard and Analytics
**Rationale:** Once data flows in via Phase 2, the dashboard consumes it. Server-side aggregation queries power charts. Pagination and streaming export prevent performance degradation at scale.
**Delivers:** Summary statistics (counts, percentages), area-wise breakdown, response trend charts, paginated/filterable response table, streaming CSV export
**Addresses:** Summary statistics, area breakdown, response trend charts, filters and search, CSV export, data table
**Avoids:** Performance traps (pagination from day one, streaming CSV, database indexes)
**Stack elements:** shadcn/ui Chart (Recharts), shadcn/ui DataTable (TanStack Table), PapaParse

### Phase 4: Distribution Optimization and Localization
**Rationale:** Ship the functional core first (Phases 1-3), then optimize for distribution and adoption. Tamil language support and WhatsApp optimization increase reach but do not block core functionality.
**Delivers:** Tamil/English bilingual form, WhatsApp Open Graph preview, QR code generation, candidate branding polish, auto-refresh dashboard, mobile UX polish on budget Android devices
**Addresses:** Tamil language support, WhatsApp OG tags, QR code, candidate branding, auto-refresh
**Avoids:** Pitfall 6 (viral traffic -- load test before WhatsApp distribution begins)
**Stack elements:** next-intl, Open Graph meta tags

### Phase 5: Hardening and Post-Launch
**Rationale:** Production hardening based on real-world usage data. Address edge cases discovered in the field. Prepare for post-election data lifecycle.
**Delivers:** Fallback verification methods (offline XML/QR), error handling improvements, admin security hardening (IP allowlisting), data retention policy and deletion mechanism, load testing validation, anomaly detection for submission patterns
**Addresses:** OTP fallback methods, data deletion/retention, admin security, performance at scale
**Avoids:** Pitfall 4 (OTP failures at scale -- fallback methods), security mistakes (admin brute force, data retention)

### Phase Ordering Rationale

- **Schema before code:** Aadhaar encryption and hash-based deduplication must be in the database schema from day one. The Pitfalls research is unambiguous: retrofitting encryption after plaintext storage creates legal liability.
- **Form before dashboard:** The dashboard consumes data collected by the form. Building them in order enables end-to-end testing with real data flow.
- **Verification before distribution:** The Aadhaar integration must work reliably before the form link is shared on WhatsApp. Sharing a broken verification flow destroys campaign credibility.
- **Localization after core:** Tamil support increases adoption but English-only is functional. Defer localization to avoid delaying the critical path.
- **Hardening last but before scale:** Security hardening and fallback methods ship before the campaign ramps up WhatsApp distribution, not after.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2 (Aadhaar Integration):** Highest risk. Aadhaar API provider onboarding, Sub-AUA legal arrangement, UIDAI error code handling, and real-world OTP failure rates all need hands-on investigation. Sandbox vs. production behavior may differ. Recommend `/gsd:research-phase` before implementation.
- **Phase 1 (Database Schema):** Aadhaar Data Vault (ADV) requirements need clarification -- the UIDAI 2025 Circular applies to Regulated Entities, but the campaign's exact obligations as a non-RE using a third-party provider should be confirmed with legal counsel.

Phases with standard patterns (skip research-phase):
- **Phase 3 (Dashboard):** Well-documented patterns. shadcn/ui provides Chart and DataTable components with documented examples. Standard PostgreSQL aggregation queries.
- **Phase 4 (Localization):** next-intl is the standard i18n library for Next.js App Router. Only two languages needed. Straightforward implementation.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All technologies are current stable releases with strong ecosystem support. Next.js 16, Prisma 7, shadcn/ui v4, Tailwind 4 are all verified against official sources. |
| Features | HIGH | Feature landscape well-defined by domain analysis and competitor comparison. Clear MVP vs. v2 boundary. No feature requires unproven technology. |
| Architecture | HIGH | Monolithic Next.js app is the standard pattern for this scale. Data flow and component boundaries are well-understood. Database schema is straightforward. |
| Pitfalls | HIGH (legal/compliance), MEDIUM (Aadhaar integration) | Legal pitfalls (DPDP Act, Aadhaar Act, ADV requirements) are well-documented in recent regulatory sources. Aadhaar API integration pitfalls are based on provider documentation and community experience but lack first-hand production data. |

**Overall confidence:** HIGH -- with one critical caveat: the Aadhaar API provider onboarding (pricing, Sub-AUA timeline, production behavior) is the primary unknown that could force architectural changes.

### Gaps to Address

- **Aadhaar API provider pricing:** Both Sandbox.co.in and Surepass require contacting sales for pricing. Per-verification cost is unknown and directly affects budget. Must be resolved in Phase 1 planning.
- **Sub-AUA onboarding timeline:** Surepass advertises "under 30 days" but this is unverified. If the campaign timeline is shorter, the offline Aadhaar verification fallback (OVSE framework) must be the primary path instead.
- **ADV applicability to non-Regulated Entities:** The UIDAI 2025 Circular mandates Aadhaar Data Vaults for Regulated Entities. A political campaign's exact classification is ambiguous. The safest approach (recommended) is to not store raw Aadhaar at all -- only hashes and masked values -- which sidesteps the ADV requirement entirely.
- **Tamil font rendering on budget Android:** Need hands-on testing with Noto Sans Tamil or Catamaran font on low-end devices (Redmi, etc.) running Android 8-10. No research source confirms rendering quality on these specific devices.
- **Aadhaar OTP failure rate in the field:** No reliable statistics on OTP delivery success rates in rural Tamil Nadu. The architecture accounts for fallback methods, but the actual proportion of users who will need them is unknown.

## Sources

### Primary (HIGH confidence)
- Next.js 16 release documentation -- framework capabilities, App Router
- Prisma 7.4.0 release -- ORM features, TypeScript rewrite performance
- shadcn/ui CLI v4 documentation -- component system, Chart and DataTable
- Supabase platform documentation -- Mumbai region, pricing tiers, PostgreSQL features
- OWASP Node.js cryptography practices -- AES-256-GCM implementation
- UIDAI 2025 Circular on Aadhaar Data Vault requirements -- compliance obligations
- DPDP Act 2023 and DPDP Rules 2025 -- consent requirements, penalties, data retention

### Secondary (MEDIUM confidence)
- Sandbox.co.in developer documentation -- Aadhaar OTP API endpoints, request/response format
- Surepass documentation -- alternative provider, Sub-AUA onboarding claims
- Vercel/Supabase pricing analysis -- free tier limits, scaling costs
- Campaign CRM competitor analysis (NGP VAN, NationBuilder, Qomon) -- feature gap validation

### Tertiary (LOW confidence)
- Aadhaar OTP failure rates and UIDAI error code behavior -- based on advisory documents and community reports, not first-hand measurement
- Rural Tamil Nadu network quality data -- based on academic research papers, not current measurement
- Adversarial attack patterns on public campaign forms -- inferred from general web security practices, no India-specific campaign case studies found

---
*Research completed: 2026-03-23*
*Ready for roadmap: yes*
