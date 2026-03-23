---
phase: 1
slug: foundation-and-public-form
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (via Next.js 16 integration) |
| **Config file** | vitest.config.ts (Wave 0 installs) |
| **Quick run command** | `npx vitest run --reporter=verbose` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --reporter=verbose`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 1 | SECR-01 | unit | `npx vitest run src/lib/__tests__/encryption.test.ts` | ❌ W0 | ⬜ pending |
| 01-02-01 | 02 | 1 | FORM-01 | manual | Mobile viewport test in browser | N/A | ⬜ pending |
| 01-02-02 | 02 | 1 | FORM-02 | unit | `npx vitest run src/lib/__tests__/validation.test.ts` | ❌ W0 | ⬜ pending |
| 01-03-01 | 03 | 2 | DASH-01 | integration | `npx vitest run src/app/admin/__tests__/auth.test.ts` | ❌ W0 | ⬜ pending |
| 01-03-02 | 03 | 2 | SECR-04 | unit | `npx vitest run src/lib/__tests__/session.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `vitest` + `@vitejs/plugin-react` — install test framework
- [ ] `vitest.config.ts` — configure test runner for Next.js
- [ ] `src/lib/__tests__/encryption.test.ts` — stubs for SECR-01 (AES-256-GCM encrypt/decrypt)
- [ ] `src/lib/__tests__/validation.test.ts` — stubs for FORM-02 (Zod schema validation)

*Existing infrastructure: none — greenfield project.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Mobile form loads under 3s with candidate branding | FORM-01 | Visual + performance check requires browser | Open form on mobile viewport, verify branding, check Lighthouse |
| DPDP Act consent checkbox visible before submission | FORM-04 | Visual layout verification | Open form, verify checkbox present and unchecked by default |
| HTTPS enforced on all traffic | VRFY-05 | Deployment config, not unit-testable | Deploy to Vercel, verify HTTPS redirect |

*All other behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
