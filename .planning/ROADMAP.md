# Roadmap: Yoki Vote

## Overview

Yoki Vote ships in four phases that follow the data flow: build the form and database foundation first (Phase 1), wire up the high-risk Aadhaar verification that gives responses their integrity (Phase 2), build the admin dashboard that consumes verified data (Phase 3), then optimize distribution and localization to maximize reach (Phase 4). Each phase delivers a coherent, testable capability. The critical path runs through Aadhaar integration -- everything before it prepares for it, everything after it consumes its output.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Foundation and Public Form** - Deployable app with database schema, encrypted storage, mobile-responsive form shell, admin auth, and consent flow
- [ ] **Phase 2: Aadhaar Verification and Submission** - Working OTP verification, duplicate detection, support response collection, and abuse prevention
- [ ] **Phase 3: Admin Dashboard and Analytics** - Full analytics dashboard with data table, filters, search, charts, and CSV export
- [ ] **Phase 4: Distribution and Localization** - Tamil/English bilingual support, WhatsApp sharing optimization, and QR code generation

## Phase Details

### Phase 1: Foundation and Public Form
**Goal**: Campaign team has a deployable app with a professional-looking mobile form, secure database schema, and password-protected admin shell -- ready for Aadhaar integration
**Depends on**: Nothing (first phase)
**Requirements**: FORM-01, FORM-02, FORM-04, RESP-02, RESP-04, VRFY-05, SECR-01, SECR-04, DASH-01
**Success Criteria** (what must be TRUE):
  1. Public form loads on a mobile device in under 3 seconds and displays candidate branding (name, photo, colors)
  2. User can fill out phone number and area/constituency fields and see a DPDP Act consent checkbox before submission
  3. Database stores Aadhaar numbers as AES-256 encrypted values with a separate SHA-256 hash column for deduplication
  4. Campaign team can log into the admin dashboard with a shared password; unauthenticated users are blocked
  5. All traffic is served over HTTPS
**Plans**: TBD
**UI hint**: yes

### Phase 2: Aadhaar Verification and Submission
**Goal**: Users can verify their identity via Aadhaar OTP and submit exactly one support response, with the system preventing duplicates and abuse
**Depends on**: Phase 1
**Requirements**: VRFY-01, VRFY-02, VRFY-03, VRFY-04, RESP-01, RESP-03, SECR-02, SECR-03
**Success Criteria** (what must be TRUE):
  1. User can enter their Aadhaar number and receive an OTP on their registered mobile number
  2. After entering the correct OTP, user's name is auto-populated from the Aadhaar API response
  3. User can answer "Do you support Yokeshraj Venkatesan?" with Yes, No, or Undecided and sees a confirmation screen after submitting
  4. A user who already submitted with the same Aadhaar is blocked from submitting again
  5. The OTP endpoint is rate-limited (max 5 attempts per IP per minute) and the form is protected by CAPTCHA
**Plans**: TBD
**UI hint**: yes

### Phase 3: Admin Dashboard and Analytics
**Goal**: Campaign team can view, filter, search, and export all verified supporter data with visual analytics
**Depends on**: Phase 2
**Requirements**: DASH-02, DASH-03, DASH-04, DASH-05, DASH-06, DASH-07, DASH-08
**Success Criteria** (what must be TRUE):
  1. Dashboard displays total response count and Yes/No/Undecided percentage breakdown
  2. Campaign team can view a sortable table of all submissions showing name, area, phone, response, and timestamp
  3. Campaign team can filter responses by response type, area, and date range, and search by name or phone number
  4. Campaign team can export all or filtered data to a CSV file
  5. Dashboard shows area/constituency breakdown charts and a response trend over time chart
**Plans**: TBD
**UI hint**: yes

### Phase 4: Distribution and Localization
**Goal**: The form reaches the widest possible audience through Tamil language support, professional WhatsApp sharing, and QR codes for physical materials
**Depends on**: Phase 2
**Requirements**: FORM-03, FORM-05, DIST-01
**Success Criteria** (what must be TRUE):
  1. User can toggle between Tamil and English on the public form, with all form text displayed in the selected language
  2. When the form link is shared on WhatsApp, it displays a professional Open Graph preview card with candidate branding
  3. Admin can generate and download a QR code that points to the public form
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation and Public Form | 0/TBD | Not started | - |
| 2. Aadhaar Verification and Submission | 0/TBD | Not started | - |
| 3. Admin Dashboard and Analytics | 0/TBD | Not started | - |
| 4. Distribution and Localization | 0/TBD | Not started | - |
