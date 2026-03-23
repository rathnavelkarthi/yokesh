# Yoki Vote

## What This Is

A supporter verification and response collection platform for Yokeshraj Venkatesan's election campaign. The public visits a shared link, verifies their identity via Aadhaar, answers whether they support the candidate (Yes/No/Undecided), and the campaign team views all results in a full analytics dashboard.

## Core Value

Every response is tied to a verified Aadhaar identity — one person, one verified vote of support. The data must be trustworthy.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Public supporter form accessible via open link (WhatsApp, posters, QR codes)
- [ ] Aadhaar-based identity verification via third-party API (Surepass/Sandbox/similar)
- [ ] User details captured: name, Aadhaar number, area/constituency, phone number
- [ ] Support question: "Do you support Yokeshraj Venkatesan?" — Yes / No / Undecided
- [ ] One response per Aadhaar — duplicate submissions blocked
- [ ] Password-protected admin dashboard for campaign team
- [ ] Full analytics: response table with filters, export, area-wise breakdowns, charts, trends
- [ ] Trustworthy, clean UX that feels official and verified

### Out of Scope

- Individual team member accounts — single shared password is sufficient for MVP
- Mobile app — web-only, mobile-responsive
- Real-time notifications — team checks dashboard manually
- Unique/pre-distributed links — open link shared publicly
- Multi-candidate support — this is for Yokeshraj Venkatesan only
- Voter education or campaigning content — purely collection tool

## Context

- **Election campaign tool** — time-sensitive, needs to ship fast
- **Target audience:** Public voters in Yokeshraj Venkatesan's constituency
- **Distribution:** Link shared via WhatsApp groups, printed on posters/pamphlets
- **Scale:** Expecting thousands of responses (1,000–10,000 range)
- **Aadhaar API:** No provider selected yet — need to integrate with Surepass, Sandbox, or similar
- **Language:** Likely needs to work for Tamil Nadu audience (consider Tamil language support)
- **Trust factor:** The form must feel legitimate and official — not like spam

## Constraints

- **Aadhaar API:** Requires third-party provider setup — API keys, possibly KYC compliance
- **Data privacy:** Aadhaar numbers are sensitive PII — must store securely, encrypt at rest
- **Scale:** Must handle concurrent submissions during campaign pushes (WhatsApp viral sharing)
- **Timeline:** MVP — ship fast, iterate later
- **Budget:** Keep infrastructure costs low — thousands of records, not millions

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Aadhaar API verification (not just format check) | Campaign needs trustworthy, verified data — format check alone is gameable | — Pending (provider TBD) |
| One response per Aadhaar (block duplicates) | Prevents ballot-stuffing and ensures data integrity | — Pending |
| Single shared password for admin | MVP simplicity — individual accounts add complexity without immediate value | — Pending |
| Open public link (not unique links) | Easier distribution via WhatsApp/posters, lower friction for voters | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd:transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-03-23 after initialization*
