# Feature Research

**Domain:** Election campaign supporter verification and response collection platform (India, Tamil Nadu)
**Researched:** 2026-03-23
**Confidence:** HIGH (domain-specific with verified Aadhaar API patterns, DPDP compliance requirements, and campaign analytics best practices)

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete or untrustworthy.

#### Public Supporter Form

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Mobile-responsive supporter form | 90%+ of traffic will come from WhatsApp on mobile phones; non-responsive = immediate bounce | LOW | Design mobile-first, test on low-end Android devices common in Tamil Nadu |
| Aadhaar-based identity verification (OTP flow) | Core value prop -- one person, one verified response; without it, data is worthless to the campaign | HIGH | Requires third-party API integration (Surepass/Sandbox). Two-step flow: submit Aadhaar number -> receive OTP on registered mobile -> verify OTP -> pull verified name/address |
| Support response collection (Yes/No/Undecided) | The entire purpose of the platform; must be dead simple -- single tap after verification | LOW | Three large, clearly labeled buttons. No ambiguity. |
| Duplicate submission prevention (one response per Aadhaar) | Prevents ballot-stuffing; campaign team must trust each response is unique | MEDIUM | Hash Aadhaar number before storage, check hash against existing records before allowing submission |
| User detail capture (name, phone, area/constituency) | Campaign needs to know WHO supports them and WHERE; table stakes for any voter collection tool | LOW | Auto-populate name from Aadhaar API response where possible; phone number from Aadhaar-registered mobile; area/constituency via dropdown or free text |
| Confirmation/thank you screen | Users need closure that their response was recorded; reduces re-submissions and builds trust | LOW | Show clear "Your response has been recorded" with candidate branding |
| HTTPS/SSL encryption | Users are submitting Aadhaar numbers -- any hint of insecurity kills trust instantly | LOW | Mandatory. Free via Let's Encrypt. Non-negotiable for PII collection. |
| Fast page load (< 3 seconds on 3G) | Indian mobile users on varying network quality; slow load = abandonment, especially when opened from WhatsApp | MEDIUM | Minimal JS bundle, optimized images, no heavy frameworks on the public form |

#### Admin Dashboard

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Password-protected admin access | Campaign data is sensitive; any unauthorized access is a liability | LOW | Single shared password for MVP (per PROJECT.md scope) |
| Response data table with all submissions | Campaign team needs to see every response -- who, where, what they answered | LOW | Sortable table showing name, area, phone, response, timestamp |
| Filter and search responses | Team needs to quickly find responses by area, by response type, by date range | MEDIUM | Filter by: response (Yes/No/Undecided), area/constituency, date range. Search by name or phone. |
| Summary statistics (total responses, Yes/No/Undecided counts) | First thing any campaign manager looks at -- "how many people support us?" | LOW | Prominent counters at top of dashboard |
| Area/constituency-wise breakdown | Campaign strategy is geographic -- they need to know which areas are supportive vs hostile | MEDIUM | Grouped counts by area with percentage breakdowns |
| CSV/Excel export | Campaign team will want to share data offline, import into other tools, or print lists | LOW | Export all or filtered data to CSV |
| Response trend over time (chart) | Campaign needs to know if support is growing, stagnant, or declining; critical for timing decisions | MEDIUM | Line chart showing daily/weekly submission counts, optionally broken down by response type |

#### Data Security and Privacy

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Aadhaar number encryption at rest | Legal and ethical requirement under DPDP Act 2023; Aadhaar numbers are sensitive PII | MEDIUM | Encrypt Aadhaar numbers in database using AES-256 or similar. Store hash separately for duplicate detection. Never display full Aadhaar in dashboard (mask to last 4 digits). |
| Consent collection before data submission | DPDP Act 2023 mandates consent-based processing; user must explicitly agree before data is collected | LOW | Clear consent checkbox or statement before form submission: "I consent to sharing my details for this campaign purpose" |
| Data retention policy awareness | DPDP Rules 2025 require purpose limitation and data minimization | LOW | Internal policy decision, but the form should state data will be used only for campaign purposes |

### Differentiators (Competitive Advantage)

Features that set the product apart from generic survey tools (Google Forms, SurveyMonkey) and justify building a custom platform.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Tamil language support (bilingual Tamil/English) | Tamil Nadu audience -- many voters are more comfortable in Tamil than English. Generic survey tools have poor Tamil UX. This builds trust and increases completion rates. | MEDIUM | Use i18next or similar i18n library. Only two languages needed (Tamil + English). Key content: form labels, instructions, buttons, confirmation messages. Toggle at top of form. |
| WhatsApp-optimized link sharing with Open Graph preview | When shared in WhatsApp groups, the link should show a professional preview card (candidate photo, title, description) -- not a bare URL. Makes the link feel official and increases click-through. | LOW | Proper Open Graph meta tags (og:title, og:description, og:image). Candidate-branded preview image. |
| QR code generation for physical distribution | Posters and pamphlets need a QR code pointing to the form. Campaign team should not need a separate QR tool. | LOW | Generate QR code in dashboard pointing to the public form URL. Downloadable as PNG for print use. |
| Real-time dashboard updates (auto-refresh) | During active campaign pushes (WhatsApp viral sharing), the team wants to watch numbers climb without manual refresh | LOW | Auto-refresh dashboard every 30-60 seconds, or use simple polling. No need for WebSockets at this scale. |
| Geographic heatmap of responses | Visual representation of support concentration by area -- far more intuitive than a data table for campaign strategy | HIGH | Map visualization showing response density by area/constituency. Requires geo-mapping of areas. Defer unless area data is structured. |
| Response change tracking (allow supporters to update their response) | Undecided voters may become supporters over time; capturing this shift is valuable intelligence | MEDIUM | Allow re-submission from same Aadhaar with new response, but track history. Show latest response in dashboard with change indicator. |
| Rate limiting and bot protection | Open public links are susceptible to automated submissions; even with Aadhaar verification, rate limiting prevents API abuse and cost overruns | MEDIUM | Rate limit by IP (e.g., max 5 verification attempts per minute per IP). CAPTCHA as fallback if abuse detected. Critical for protecting Aadhaar API costs. |
| Candidate branding and trust indicators | A professional, branded experience (candidate photo, party colors, official-looking layout) increases completion rates and reduces perception of spam | LOW | Candidate photo, name prominently displayed, consistent color scheme, professional typography |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems for this specific use case.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Individual admin user accounts with roles | "We need to know who accessed what" | Adds authentication complexity, delays MVP. The campaign team is small and trusts each other. Role-based access is enterprise overhead for a campaign tool used by 3-5 people. | Single shared password for MVP. Log access by IP/timestamp if audit trail is needed later. |
| Native mobile app (iOS/Android) | "Everyone uses apps" | Distribution friction is massive -- app store submission, approval delays, users must install. A web link opened from WhatsApp is zero-friction. Building an app doubles development time for zero user benefit. | Mobile-responsive web app. Add to Home Screen (PWA) if needed. |
| Real-time push notifications to admin | "Alert me when someone submits" | At scale (thousands of responses), notifications become noise and are ignored. Creates unnecessary infrastructure complexity (push service, service worker). | Dashboard with auto-refresh. Team checks when they want to. |
| Voter education or campaign content on the form | "While they're here, show them our platform" | Increases form length, adds cognitive load, reduces completion rates. Users came to answer one question -- respect their time. Mixing content with data collection dilutes the verification/trust proposition. | Keep the form ruthlessly minimal. Campaign content belongs on a separate website or WhatsApp group. |
| Multi-candidate support / reusable platform | "Make it work for any candidate" | Premature abstraction. This is for one candidate, one election, one constituency. Multi-tenancy adds database complexity, routing logic, admin separation -- all unnecessary. Time-sensitive: ship fast. | Hardcode for Yokeshraj Venkatesan. If the platform is successful, generalize later as a separate project. |
| Social media login (Google/Facebook sign-in) | "Make it easier to sign in" | Aadhaar verification IS the identity layer. Adding social login creates a parallel identity system, confuses the UX flow, and does not add verification value. Many rural voters may not have Google accounts. | Aadhaar OTP is the only identity method. No accounts, no logins, no passwords for voters. |
| SMS-based OTP (separate from Aadhaar) | "Send our own OTP for phone verification" | Aadhaar OTP already verifies the registered mobile number. Adding a separate SMS OTP is redundant, adds cost (SMS gateway), and adds a confusing second verification step. | Rely on Aadhaar OTP alone. The phone number comes from Aadhaar-registered data. |
| Detailed demographic profiling (age, gender, occupation, caste) | "More data is better" | Asking too many questions kills completion rates. Sensitive demographic questions (especially caste) can feel intrusive and reduce trust. Aadhaar API may return some demographics anyway. | Capture only what is needed: name, area, phone, support response. Aadhaar API returns age/gender if configured -- store silently without asking. |
| Offline mode for the form | "What about areas with poor connectivity?" | The form REQUIRES Aadhaar OTP verification which is an online API call. Offline mode is impossible for the core flow. Building partial offline support adds massive complexity for a use case that cannot work offline. | Optimize for low-bandwidth (small page size, minimal assets) rather than offline. |
| Email notifications or reports | "Email me a daily summary" | Campaign teams in Indian politics communicate via WhatsApp, not email. Building email infrastructure (SMTP, templates, scheduling) for a feature that won't be used. | Dashboard is the report. If needed, manual CSV export and share via WhatsApp. |

## Feature Dependencies

```
[Aadhaar API Integration]
    |
    +--requires--> [Aadhaar OTP Verification Flow]
    |                   |
    |                   +--enables--> [Duplicate Detection (hash-based)]
    |                   |
    |                   +--enables--> [Auto-populated User Details]
    |
    +--enables--> [Support Response Collection]
                      |
                      +--feeds--> [Admin Dashboard: Data Table]
                      |               |
                      |               +--enables--> [Filters & Search]
                      |               |
                      |               +--enables--> [CSV Export]
                      |
                      +--feeds--> [Summary Statistics]
                      |               |
                      |               +--enables--> [Area-wise Breakdown]
                      |               |
                      |               +--enables--> [Response Trend Charts]
                      |
                      +--feeds--> [Geographic Heatmap] (future)

[Password Protection]
    +--enables--> [Admin Dashboard Access]

[Tamil/English i18n]
    +--enhances--> [Public Supporter Form]

[WhatsApp OG Tags]
    +--enhances--> [Link Distribution]

[QR Code Generation]
    +--enhances--> [Physical Distribution (posters/pamphlets)]

[Rate Limiting]
    +--protects--> [Aadhaar API Integration] (cost + abuse prevention)

[Aadhaar Encryption at Rest]
    +--required-by--> [DPDP Act Compliance]

[Consent Collection]
    +--required-by--> [DPDP Act Compliance]
```

### Dependency Notes

- **Aadhaar API Integration is the critical path:** Everything else depends on this working. The form cannot collect verified responses without it. API provider selection and integration is the highest-risk, highest-priority task.
- **Dashboard depends on data collection:** Cannot build meaningful dashboard features until the form is collecting data. Build form first, dashboard second.
- **Tamil i18n enhances the form but does not block it:** English-only form is functional. Tamil support increases adoption but can be added after the core flow works.
- **Rate limiting protects API costs:** Each Aadhaar verification costs money. Without rate limiting, a bad actor could trigger thousands of OTP requests and run up the API bill. Implement before going public.
- **Encryption is a MUST before any Aadhaar data hits the database:** Not a "nice to have" -- it is a legal requirement and must be in place from day one.

## MVP Definition

### Launch With (v1)

Minimum viable product -- what is needed to start collecting verified supporter responses.

- [ ] **Public supporter form (mobile-first)** -- Single page, clean UX, candidate branding
- [ ] **Aadhaar OTP verification flow** -- Enter Aadhaar -> Receive OTP -> Verify -> Proceed
- [ ] **User detail capture** -- Name (from Aadhaar), phone, area/constituency
- [ ] **Support question (Yes/No/Undecided)** -- Three buttons, single tap
- [ ] **Duplicate prevention** -- One response per Aadhaar (hash-based check)
- [ ] **Aadhaar encryption at rest** -- AES-256, masked display in admin
- [ ] **Consent collection** -- Clear consent statement before submission
- [ ] **Confirmation screen** -- "Response recorded" with candidate branding
- [ ] **Password-protected admin dashboard** -- Single shared password
- [ ] **Response data table** -- All submissions, sortable
- [ ] **Summary statistics** -- Total count, Yes/No/Undecided counts
- [ ] **Basic filters** -- By response type, by area
- [ ] **CSV export** -- Download all or filtered data
- [ ] **HTTPS/SSL** -- Non-negotiable for Aadhaar data
- [ ] **Rate limiting** -- Protect against API abuse

### Add After Validation (v1.x)

Features to add once core is working and responses are flowing in.

- [ ] **Tamil language support** -- Add when Tamil Nadu outreach begins at scale; bilingual toggle on form
- [ ] **WhatsApp Open Graph preview** -- Add before major WhatsApp distribution push
- [ ] **QR code generation** -- Add when physical materials (posters/pamphlets) are being designed
- [ ] **Area-wise breakdown charts** -- Add once enough geographic data is collected to be meaningful
- [ ] **Response trend over time (line chart)** -- Add once collection has been running for 1+ weeks
- [ ] **Auto-refresh dashboard** -- Add when team is actively monitoring during campaign pushes
- [ ] **Candidate branding polish** -- Professional design pass once core functionality is proven

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] **Geographic heatmap** -- Requires structured area/geo data; high complexity for visualization
- [ ] **Response change tracking** -- Allow undecided voters to update; adds history tracking complexity
- [ ] **Individual admin accounts** -- Only if team grows beyond 5 people or security audit requires it
- [ ] **API analytics (cost tracking)** -- Monitor Aadhaar API usage and costs
- [ ] **Multi-language expansion** -- If platform is reused in other states (Hindi, Telugu, etc.)

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Aadhaar OTP verification flow | HIGH | HIGH | P1 |
| Support response collection (Yes/No/Undecided) | HIGH | LOW | P1 |
| Duplicate prevention (hash-based) | HIGH | MEDIUM | P1 |
| Aadhaar encryption at rest | HIGH | MEDIUM | P1 |
| Consent collection | HIGH | LOW | P1 |
| Mobile-responsive form | HIGH | LOW | P1 |
| HTTPS/SSL | HIGH | LOW | P1 |
| Password-protected admin | HIGH | LOW | P1 |
| Response data table | HIGH | LOW | P1 |
| Summary statistics | HIGH | LOW | P1 |
| CSV export | MEDIUM | LOW | P1 |
| Basic filters & search | MEDIUM | MEDIUM | P1 |
| Rate limiting | HIGH | MEDIUM | P1 |
| Confirmation screen | MEDIUM | LOW | P1 |
| Tamil language support | HIGH | MEDIUM | P2 |
| WhatsApp OG preview tags | MEDIUM | LOW | P2 |
| QR code generation | MEDIUM | LOW | P2 |
| Area-wise breakdown charts | MEDIUM | MEDIUM | P2 |
| Response trend charts | MEDIUM | MEDIUM | P2 |
| Auto-refresh dashboard | LOW | LOW | P2 |
| Candidate branding polish | MEDIUM | LOW | P2 |
| Geographic heatmap | MEDIUM | HIGH | P3 |
| Response change tracking | LOW | MEDIUM | P3 |
| Individual admin accounts | LOW | MEDIUM | P3 |

**Priority key:**
- P1: Must have for launch -- form is non-functional or non-compliant without these
- P2: Should have, add when possible -- improves adoption, UX, and campaign utility
- P3: Nice to have, future consideration -- only if campaign scales or reuse is planned

## Competitor Feature Analysis

| Feature | Generic Survey (Google Forms, SurveyMonkey) | Full Campaign CRM (NGP VAN, NationBuilder, Qomon) | Our Approach (Yoki Vote) |
|---------|----------------------------------------------|---------------------------------------------------|--------------------------|
| Identity verification | None -- anyone can submit anything | Voter file matching (US-specific) | Aadhaar OTP -- government-grade identity verification per response |
| Duplicate prevention | IP-based (easily bypassed) or Google account (not universal) | Voter file deduplication | Aadhaar hash -- one person, one response, cryptographically enforced |
| Data collection | Flexible forms, any question type | Complex voter profiles, multi-touch | Minimal: name, area, phone, Yes/No/Undecided |
| Analytics | Basic charts, limited dashboard | Full CRM analytics, voter scoring, predictive models | Focused dashboard: counts, area breakdown, trends, export |
| Mobile UX | Adequate but generic | App-based, requires download | Purpose-built mobile-first web form, zero install |
| Regional language support | Limited (machine translation) | None for Indian languages | Native Tamil/English bilingual support |
| Distribution | Link sharing | Canvassing apps, phone banking, SMS | WhatsApp-optimized link + QR code for physical media |
| Cost | Free (Google Forms) to $25+/mo | $99-$10,500+/month | Low-cost: Aadhaar API per-verification fee + hosting |
| India/Aadhaar specific | Not applicable | Not applicable (US/EU focused) | Built specifically for Indian elections with Aadhaar integration |
| Compliance | General terms of service | FEC compliance (US-specific) | DPDP Act 2023 compliance, Aadhaar data protection |

**Key insight:** No existing platform combines Aadhaar-verified identity with supporter response collection for Indian elections. The major campaign CRM platforms (NGP VAN, NationBuilder, Pulsar) are US/EU-focused with voter file integrations that do not apply to India. Generic survey tools lack identity verification. This is a genuine gap.

## Sources

- [GoodParty.org - 13 Political Campaign Software Solutions for 2026](https://goodparty.org/blog/article/political-campaign-management-software)
- [Pulsar - Best Political Campaign Software](https://pulsar.vote/political-campaign-software/)
- [Solidarity Tech - Best CRM for Political Campaigns](https://www.solidarity.tech/best-crm-for-political-campaigns)
- [NGP VAN - CRM for Political Campaigns Guide](https://www.ngpvan.com/blog/crm-for-political-campaigns/)
- [Surepass - Aadhaar Verification API](https://surepass.io/aadhaar-verification-api/)
- [Surepass - Aadhaar Authentication API](https://surepass.io/aadhaar-authentication-api/)
- [Surepass - Best Aadhaar Verification API Provider 2026](https://surepass.io/blog/best-aadhaar-verification-api-provider/)
- [Sandbox - Aadhaar OKYC Generate OTP API](https://developer.sandbox.co.in/reference/aadhaar-okyc-generate-otp-api)
- [PoliticalEdge.in - Dashboard Analytics in Election Campaigns](https://www.politicaledge.in/blog/dashboard-analytics-election-campaigns/)
- [Dev3lop - Political Campaign Analytics: Voter Behavior Visualization](https://dev3lop.com/political-campaign-analytics-voter-behavior-visualization-systems/)
- [PIB India - DPDP Rules 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190655)
- [India Briefing - DPDP Rules 2025 Compliance](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html/)
- [Right2Vote - Aadhaar-based Online Election Voting](https://right2vote.in/online-election-using-a-secure-digital-voting-system/)
- [IJRASET - Digital Voting Systems using Aadhaar Authentication](https://www.ijraset.com/research-paper/digital-voting-systems-using-aadhar-authentication)
- [SurveyCTO - WhatsApp for Surveys](https://www.surveycto.com/data-collection-quality/whatsapp-for-surveys/)
- [Noble Web Studio - Best Aadhaar Verification API 2026](https://www.noblewebstudio.com/blog/aadhaar-verification-api/)

---
*Feature research for: Election campaign supporter verification and response collection (India/Tamil Nadu)*
*Researched: 2026-03-23*
