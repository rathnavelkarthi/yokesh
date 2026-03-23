# Requirements: Yoki Vote

**Defined:** 2026-03-23
**Core Value:** Every response is tied to a verified Aadhaar identity — one person, one verified vote of support. The data must be trustworthy.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Verification

- [ ] **VRFY-01**: User can enter Aadhaar number and receive OTP on registered mobile
- [ ] **VRFY-02**: User can verify identity by entering the OTP received
- [ ] **VRFY-03**: User's name is auto-populated from Aadhaar API response after verification
- [ ] **VRFY-04**: User is blocked from submitting if Aadhaar was already used (duplicate detection via hash)
- [x] **VRFY-05**: Aadhaar number is encrypted at rest using AES-256 and only last 4 digits displayed in admin

### Response Collection

- [ ] **RESP-01**: User can answer "Do you support Yokeshraj Venkatesan?" with Yes, No, or Undecided
- [ ] **RESP-02**: User can enter their phone number and area/constituency
- [ ] **RESP-03**: User sees a confirmation screen after submitting their response
- [ ] **RESP-04**: User must provide DPDP Act consent before submitting data

### Public Form UX

- [ ] **FORM-01**: Form is mobile-responsive and works on low-end Android devices
- [x] **FORM-02**: Form loads in under 3 seconds on 3G networks
- [ ] **FORM-03**: Form supports Tamil/English bilingual toggle
- [ ] **FORM-04**: Form displays candidate branding (name, photo, colors) to feel official
- [ ] **FORM-05**: Shared link shows professional WhatsApp Open Graph preview card

### Admin Dashboard

- [ ] **DASH-01**: Campaign team can access dashboard with a shared password
- [ ] **DASH-02**: Dashboard shows total response count and Yes/No/Undecided breakdown
- [ ] **DASH-03**: Dashboard displays sortable table of all submissions (name, area, phone, response, timestamp)
- [ ] **DASH-04**: Campaign team can filter responses by response type, area, and date range
- [ ] **DASH-05**: Campaign team can search responses by name or phone number
- [ ] **DASH-06**: Campaign team can export all or filtered data to CSV
- [ ] **DASH-07**: Dashboard shows area/constituency-wise breakdown charts
- [ ] **DASH-08**: Dashboard shows response trend over time chart

### Security & Infrastructure

- [x] **SECR-01**: All traffic served over HTTPS
- [ ] **SECR-02**: Rate limiting on Aadhaar OTP endpoint (max 5 attempts per IP per minute)
- [ ] **SECR-03**: CAPTCHA protection on the public form to prevent bot submissions
- [x] **SECR-04**: Aadhaar numbers stored as encrypted values with separate SHA-256 hash for dedup

### Distribution

- [ ] **DIST-01**: Admin can generate and download a QR code pointing to the public form

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Dashboard Enhancements

- **DASH-09**: Dashboard auto-refreshes during active campaign pushes
- **DASH-10**: Geographic heatmap of responses by area
- **DASH-11**: Response change tracking (allow supporters to update their answer)

### Admin

- **ADMN-01**: Individual admin user accounts with login
- **ADMN-02**: API usage and cost tracking dashboard

### Localization

- **LOCL-01**: Support for additional Indian languages beyond Tamil/English

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Native mobile app (iOS/Android) | Web link from WhatsApp is zero-friction; app store delays and installs add friction |
| Social media login (Google/Facebook) | Aadhaar OTP is the identity layer; social login is redundant and confusing |
| SMS-based OTP (separate from Aadhaar) | Aadhaar OTP already verifies registered mobile; separate SMS is redundant cost |
| Voter education / campaign content on form | Increases cognitive load, reduces completion rates; keep form minimal |
| Multi-candidate support | This is for Yokeshraj Venkatesan only; premature abstraction |
| Real-time push notifications | At scale, notifications become noise; dashboard with manual check is sufficient |
| Detailed demographic profiling | Asking too many questions kills completion; sensitive questions reduce trust |
| Offline mode | Aadhaar OTP requires internet; offline is impossible for the core flow |
| Email notifications/reports | Campaign teams communicate via WhatsApp, not email |
| Individual admin accounts | Small team, single shared password sufficient for MVP |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| VRFY-01 | Phase 2 | Pending |
| VRFY-02 | Phase 2 | Pending |
| VRFY-03 | Phase 2 | Pending |
| VRFY-04 | Phase 2 | Pending |
| VRFY-05 | Phase 1 | Complete |
| RESP-01 | Phase 2 | Pending |
| RESP-02 | Phase 1 | Pending |
| RESP-03 | Phase 2 | Pending |
| RESP-04 | Phase 1 | Pending |
| FORM-01 | Phase 1 | Pending |
| FORM-02 | Phase 1 | Complete |
| FORM-03 | Phase 4 | Pending |
| FORM-04 | Phase 1 | Pending |
| FORM-05 | Phase 4 | Pending |
| DASH-01 | Phase 1 | Pending |
| DASH-02 | Phase 3 | Pending |
| DASH-03 | Phase 3 | Pending |
| DASH-04 | Phase 3 | Pending |
| DASH-05 | Phase 3 | Pending |
| DASH-06 | Phase 3 | Pending |
| DASH-07 | Phase 3 | Pending |
| DASH-08 | Phase 3 | Pending |
| SECR-01 | Phase 1 | Complete |
| SECR-02 | Phase 2 | Pending |
| SECR-03 | Phase 2 | Pending |
| SECR-04 | Phase 1 | Complete |
| DIST-01 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 27 total
- Mapped to phases: 27
- Unmapped: 0

---
*Requirements defined: 2026-03-23*
*Last updated: 2026-03-23 after roadmap creation*
