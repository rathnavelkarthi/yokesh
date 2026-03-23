# Pitfalls Research

**Domain:** Election campaign supporter verification and response collection (India, Aadhaar-based)
**Researched:** 2026-03-23
**Confidence:** HIGH (legal/compliance), MEDIUM (integration/UX), LOW (adversarial attack patterns)

## Critical Pitfalls

### Pitfall 1: Storing Raw Aadhaar Numbers Without Compliant Data Vault Architecture

**What goes wrong:**
The development team stores Aadhaar numbers as plaintext or with basic application-level encryption in a standard database (e.g., a Supabase/Postgres column with application-side AES). This violates UIDAI's 2025 Circular No. 8 which mandates an Aadhaar Data Vault (ADV) with AES-256 encryption, FIPS 140-2 Level 3 HSM key management, and tokenization. Storing raw Aadhaar numbers in open databases is explicitly prohibited by UIDAI. Under the Aadhaar Act, unauthorized storage is punishable with imprisonment up to one year and fines up to INR 1 lakh for companies.

**Why it happens:**
Developers treat Aadhaar numbers like any other form field. The MVP mindset says "encrypt later" but Aadhaar compliance is not a post-launch concern -- it is a legal prerequisite. Most web developers have never worked with UIDAI's specific data vault requirements.

**How to avoid:**
- Never store the full 12-digit Aadhaar number in any application database. Store only the last 4 digits (masked) plus a reference token from the verification API provider.
- Use the third-party Aadhaar API provider's (Surepass/Sandbox) tokenization -- they handle the ADV compliance so you do not have to.
- The duplicate check (one response per Aadhaar) should use a one-way hash (SHA-256 of the Aadhaar number + salt) rather than storing the actual number. This lets you detect duplicates without possessing the raw Aadhaar data.
- Encrypt any demographic data (name, address) at rest with AES-256 in the database.

**Warning signs:**
- Database schema has a column like `aadhaar_number VARCHAR(12)` without encryption wrapper
- No tokenization layer between the API response and your database
- Developers can see full Aadhaar numbers in admin panels or logs
- No data retention/deletion policy documented

**Phase to address:**
Phase 1 (Foundation/Database Design) -- this must be baked into the schema from day one. Retrofitting encryption and tokenization after data is already stored in plaintext is far harder and creates a window of legal liability.

---

### Pitfall 2: Operating Without AUA/KUA License or Sub-AUA Arrangement

**What goes wrong:**
A political campaign launches a tool that collects Aadhaar numbers and calls a verification API, but the campaign entity itself has no Authentication User Agency (AUA) or KYC User Agency (KUA) license from UIDAI, nor any formal Sub-AUA agreement with the API provider. This means the entire verification flow has no legal basis. UIDAI requires every entity using Aadhaar authentication services to be onboarded as an AUA/KUA or operate under a licensed entity.

**Why it happens:**
Third-party providers like Surepass make the API integration feel like a simple REST call with an API key. Developers assume that having an API key = having legal authorization. But the API provider's license does not automatically extend to the consuming application. The campaign must either hold its own license or be formally registered as a Sub-AUA.

**How to avoid:**
- Before writing any code, confirm with the chosen API provider (Surepass, Sandbox, etc.) exactly what legal arrangement is required. Surepass advertises helping organizations achieve Sub-AUA status in under 30 days.
- Document the Sub-AUA arrangement in writing before launch.
- If Sub-AUA onboarding takes too long for the campaign timeline, consider using only Aadhaar offline verification methods (offline XML, QR code) which have different (lighter) compliance requirements under the new OVSE (Offline Verification Seeking Entity) framework.

**Warning signs:**
- No written agreement with the API provider beyond an API key
- Cannot answer "Under whose AUA/KUA license is this application operating?"
- No mention of UIDAI compliance in project documentation

**Phase to address:**
Pre-Phase 1 (Planning/Provider Selection) -- this is a blocking dependency. If the legal arrangement cannot be established in time, the entire Aadhaar verification approach may need to change to offline methods.

---

### Pitfall 3: DPDP Act Non-Compliance on Consent Collection

**What goes wrong:**
The form collects Aadhaar numbers, names, phone numbers, and constituency data (all digital personal data) without meeting the Digital Personal Data Protection Act 2023 and DPDP Rules 2025 consent requirements. Under the Act, consent must be free, specific, informed, unconditional, and given through clear affirmative action. Pre-checked boxes, bundled consents, and implied consent all violate DPDP standards. The law also requires a standalone, plain language notice detailing what data is collected and why -- in English or any Eighth Schedule language (Tamil qualifies).

**Why it happens:**
Campaign tools are built with speed as the priority. The consent notice is either missing entirely, buried in a terms-of-service link nobody reads, or written in legalese English when the target audience speaks Tamil. Developers do not realize that DPDP Act penalties can reach INR 250 crore (approximately USD 30 million) for serious violations.

**How to avoid:**
- Add a clear, bilingual (Tamil + English) consent notice on the form page itself -- not behind a link. State exactly: what data you collect, why you collect it (supporter verification for the campaign), how it will be used, how long it will be stored, and the right to withdraw consent.
- Use a mandatory, unchecked checkbox with clear affirmative text like "I consent to providing my Aadhaar and personal data for supporter verification."
- Implement a mechanism for users to withdraw consent and request data deletion.
- Add a privacy policy page accessible from the form.

**Warning signs:**
- No consent text on the form
- Consent checkbox is pre-checked
- No Tamil language option for the consent notice
- No data deletion mechanism planned
- No privacy policy document

**Phase to address:**
Phase 1 (Form Design) -- consent UX must be designed into the form from the start. The privacy policy and data handling documentation should be drafted before launch.

---

### Pitfall 4: Aadhaar OTP Delivery Failure Causing Mass User Drop-Off

**What goes wrong:**
The verification flow relies solely on Aadhaar OTP-based eKYC. The OTP is sent to the UIDAI-registered mobile number, not the number the user enters on the form. Many users in rural Tamil Nadu constituencies have: (a) a different current mobile number than what is registered with UIDAI, (b) poor mobile network causing OTP delivery delays or failures, (c) no mobile number linked to Aadhaar at all (UIDAI error code 111). The OTP also has a strict rate limit -- maximum one OTP per 30 seconds, and exceeding the generation limit locks the user out for 30 minutes. On a high-traffic campaign day, UIDAI servers themselves may be under heavy load.

**Why it happens:**
Developers build the happy path (user enters Aadhaar, gets OTP, enters OTP, done) and assume it works reliably. They do not realize that Aadhaar OTP failure rates are substantial in the field. There is no fallback path, so users who fail OTP simply leave.

**How to avoid:**
- Build the OTP flow as the primary path but design a fallback verification method:
  - Offline XML upload (user downloads from mAadhaar app or UIDAI portal)
  - QR code scan from physical Aadhaar card
- Show clear, user-friendly error messages mapped from UIDAI error codes -- not raw API errors
- Implement a 30-second cooldown timer in the UI before allowing OTP resend (prevents the 952 rate limit error)
- Warn users upfront: "OTP will be sent to the mobile number registered with your Aadhaar"
- Disable the submit button until 6 digits are entered (prevents incomplete OTP submissions)
- If the user's Aadhaar has no linked mobile (error 111), show a helpful message directing them to the fallback method

**Warning signs:**
- Only one verification method implemented
- No error message mapping for UIDAI error codes
- No cooldown timer between OTP requests
- No analytics tracking OTP success/failure rates
- Testing only done on fast urban networks

**Phase to address:**
Phase 2 (Aadhaar Integration) -- primary OTP flow in first iteration, fallback methods in immediate follow-up. The error handling and rate limit UX must ship with the OTP flow, not after.

---

### Pitfall 5: Adversarial Abuse of the Open Public Link

**What goes wrong:**
Since the form is distributed via an open public link (WhatsApp groups, QR codes on posters), opposition actors or mischief-makers can: (a) spam the form with thousands of automated submissions using bot scripts, (b) submit using other people's Aadhaar numbers to inflate/deflate supporter counts, (c) exhaust the Aadhaar API quota/budget by triggering thousands of verification calls, (d) DDoS the form endpoint, (e) scrape the form to understand data being collected and use it for counter-campaigning. Aadhaar verification alone does not prevent a malicious actor with access to someone else's Aadhaar number and registered phone.

**Why it happens:**
Campaign tools optimize for easy access (anyone with the link can submit). The assumption is that Aadhaar verification = bulletproof identity, but it only verifies that the Aadhaar number is real and the phone holder received the OTP. It does not prove the person submitting is the Aadhaar holder (unless using biometric auth, which is far more complex). And bot protection is often an afterthought.

**How to avoid:**
- Implement rate limiting per IP address and per device fingerprint
- Add CAPTCHA or invisible CAPTCHA (e.g., Cloudflare Turnstile -- free, privacy-friendly) before the Aadhaar verification step to block bots
- The one-response-per-Aadhaar check (via hashed duplicate detection) prevents repeat submissions for the same Aadhaar
- Set API budget alerts with the Aadhaar provider -- if verification call volume spikes abnormally, trigger an alert
- Consider adding a phone number verification step (OTP to the number they enter) as a lightweight pre-filter before the more expensive Aadhaar API call
- Monitor submission patterns: sudden spikes from single IP ranges, submissions at 3 AM, identical device fingerprints

**Warning signs:**
- No CAPTCHA or bot protection on the form
- No rate limiting on the form submission endpoint
- No API budget monitoring or alerts
- No anomaly detection in submission patterns
- Aadhaar API call is the first step (expensive) rather than after cheaper pre-filters

**Phase to address:**
Phase 2 (Form + Verification) -- CAPTCHA and rate limiting must ship with the form. API budget monitoring should be set up during integration. Anomaly detection can come in Phase 3 (Dashboard/Analytics).

---

### Pitfall 6: WhatsApp Viral Traffic Spike Crashing the Application

**What goes wrong:**
The campaign shares the form link in a WhatsApp group. WhatsApp has over 500 million users in India. The link goes viral -- forwarded across dozens of groups in minutes. Suddenly thousands of concurrent users hit the form. The server cannot handle the load: pages fail to load, form submissions time out, the database hits max connections, the Aadhaar API rate limit is exceeded. Users get errors, trust the form less ("this looks like a scam"), and leave. The campaign loses its window of momentum.

**Why it happens:**
Developers provision for expected steady-state traffic (a few hundred users per day) rather than burst traffic. WhatsApp viral sharing creates exponential, unpredictable spikes -- not gradual ramps. Every system in the chain (web server, database, Aadhaar API, DNS) has a concurrency limit.

**How to avoid:**
- Use a serverless/auto-scaling hosting approach (Vercel, Cloudflare Pages + Workers, or similar) that scales to zero when idle but can handle bursts
- Put the static form page behind a CDN -- only the submission endpoint needs to hit the server
- Implement a submission queue: accept the form data immediately (fast response to user), then process Aadhaar verification asynchronously. Show "Verification in progress" status
- Set database connection pooling limits appropriately
- Load test before launch: simulate 500+ concurrent form submissions
- If using a managed Aadhaar API, understand their rate limits and request higher limits before campaign launch

**Warning signs:**
- Hosting on a single VPS or shared hosting
- No CDN for static assets
- Aadhaar verification is synchronous (user waits on the page for API response)
- No load testing performed
- Database connection pool size is default/unconfigured

**Phase to address:**
Phase 1 (Infrastructure) for hosting and CDN. Phase 2 (Integration) for async verification queue. Load testing before launch.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Single shared admin password | Faster MVP, no auth system to build | No audit trail, no access revocation if a team member leaves, brute force target | MVP only -- implement IP allowlisting and rate limiting on the admin endpoint as mitigation. Replace with individual logins before the campaign ends if the team grows beyond 2 people |
| Storing full Aadhaar in DB | Simpler duplicate detection | Legal liability under Aadhaar Act, data breach severity multiplied | Never -- use hashed duplicate detection from day one |
| Skipping Tamil localization | Ship English-only faster | Excludes large portion of the target constituency, reduces trust | Never for the public form. Acceptable temporarily for the admin dashboard only |
| Synchronous Aadhaar verification | Simpler architecture | Slow UX on poor networks, cascading failures under load | Phase 1 only if traffic is guaranteed low. Must switch to async before WhatsApp distribution begins |
| No data retention policy | Nothing to implement | DPDP Act requires defined retention periods; post-election data sitting in a database is a liability | Never -- define retention period at launch even if deletion automation comes later |
| Skipping CAPTCHA | Slightly less friction in UX | Bot abuse, API cost explosion, polluted data | Never on a publicly distributed form link |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Aadhaar OTP API (via Surepass/Sandbox) | Sending two OTP requests within 30 seconds, triggering error 952 and 30-minute lockout | Implement a mandatory 30-second cooldown timer in the UI. Disable the "Resend OTP" button during cooldown. Show a countdown |
| Aadhaar OTP API | Not handling error code 111 (no mobile linked to Aadhaar) | Check for this error specifically and route user to a fallback verification method with a helpful message |
| Aadhaar API provider | Assuming sandbox/test API behavior matches production | Test with real (consented, team member) Aadhaar numbers in production mode before launch. Sandbox may return mock data that hides real-world failure modes |
| Aadhaar API provider | Not understanding API pricing -- each verification call costs money | Put the Aadhaar API call behind CAPTCHA and client-side validation to prevent wasted calls on bots or invalid inputs. Validate Aadhaar number format (12 digits, Verhoeff checksum) client-side before calling API |
| Aadhaar API provider | Not handling API downtime or slow responses | Implement circuit breaker pattern with timeout (e.g., 15-second max wait). Show "Service temporarily unavailable, please try again" rather than hanging indefinitely |
| Cloudflare/CDN | Not configuring proper cache headers, serving stale form pages | Cache static assets aggressively but set `no-cache` on the form submission endpoint and any dynamic content |
| Database (Supabase/Postgres) | Relying on default connection pool (often 10-20 connections) for burst traffic | Configure connection pooling via PgBouncer or Supabase's built-in pooler. Set pool size to match expected concurrent users |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Synchronous Aadhaar verification on form submit | Users on slow networks see 10-30 second loading spinner. Many abandon. Under load, the server blocks waiting for API responses and runs out of threads/connections | Accept submission immediately, verify asynchronously, show verification status on a separate page or via polling | Breaks at 50+ concurrent submissions if Aadhaar API response times are 3-5 seconds each |
| No pagination on admin dashboard response table | Dashboard loads fine with 100 records but grinds to a halt at 5,000+ | Implement server-side pagination from day one. Never load all records into the client | Breaks at 2,000-5,000 records depending on data per row |
| CSV export loading entire dataset into server memory | Works at 1,000 records, OOM crash at 10,000+ | Use streaming CSV export (generate row-by-row, pipe to response) | Breaks at 5,000-10,000 records on a small server |
| Unindexed queries on the responses table | Filters (by area, by support status) are fast initially | Add database indexes on: aadhaar_hash (for duplicate check), constituency/area, support_status, created_at | Breaks at 5,000+ records when filter queries start scanning full table |
| Large JavaScript bundle on form page | Page loads fine on 4G urban networks, takes 15+ seconds on 3G rural networks | Keep form page under 100KB total. No heavy frameworks on the public form. Use vanilla JS or minimal framework. Lazy-load non-critical scripts | Breaks on 2G/3G networks where TCP timeouts cause page load failure |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Admin dashboard accessible without rate limiting | Brute force attack cracks the single shared password. Attacker gains access to thousands of Aadhaar-linked personal records -- names, phone numbers, areas, support preferences. This is a data breach of sensitive PII with criminal liability | Rate limit login to 5 attempts per 15 minutes per IP. Add account lockout after 10 failed attempts. Use a long (16+ char) password. Add IP allowlisting if the team uses fixed IPs. Consider Cloudflare Access or similar zero-trust gateway |
| Aadhaar numbers visible in server logs or error messages | Log files often end up in plaintext on disk, in cloud logging services, or in error tracking tools. A log leak exposes thousands of Aadhaar numbers | Never log Aadhaar numbers. Sanitize all logs to mask PII. Use structured logging with PII fields excluded. Audit logging config before launch |
| No HTTPS on the form page | Aadhaar numbers and OTPs transmitted in plaintext over the network. Man-in-the-middle attacks trivial on public WiFi. Also: browsers show "Not Secure" warning, destroying user trust | Enforce HTTPS everywhere. Use HSTS headers. Free via Cloudflare or Let's Encrypt. This is non-negotiable for any page handling Aadhaar data |
| Admin dashboard served on same domain as public form | If the public form has any XSS vulnerability, an attacker can steal the admin session cookie and access the dashboard | Serve admin dashboard on a separate subdomain (admin.yourdomain.com) with its own CSP headers. Alternatively, use httpOnly + secure + SameSite=Strict cookies |
| No data deletion capability | After the election, Aadhaar-linked data sits in the database indefinitely. This violates DPDP Act's storage limitation principle and makes the stale database a high-value target for breaches | Build a data purge mechanism. Define a retention period (e.g., 90 days post-election). Automate deletion or at minimum document the manual process and timeline |
| Exposing Aadhaar API keys in client-side code | API keys leaked in JavaScript source code allow anyone to make Aadhaar verification calls on your account, burning your API credits and potentially violating your Sub-AUA terms | All Aadhaar API calls must go through your backend server. Never expose API keys in frontend code. Use environment variables on the server |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| English-only form in a Tamil Nadu constituency | Large portion of the target audience cannot read the form, does not trust it (feels like a scam), or fills it incorrectly. Massive drop-off | Build bilingual (Tamil + English) from day one. Use a language toggle at the top. Default to Tamil for the target constituency. Use Google Fonts Noto Sans Tamil or Catamaran for proper Unicode rendering |
| Asking for Aadhaar number first without context | Users see "Enter your Aadhaar number" with no explanation. This is extremely sensitive data. Users think it is a phishing scam and close the page immediately | Lead with campaign branding, candidate name/photo, and a clear explanation of why Aadhaar verification is needed ("to ensure one person, one response"). Show the consent notice before the Aadhaar field |
| No visual feedback during Aadhaar verification | User clicks submit, nothing happens for 5-15 seconds on a slow network. They click again (causing duplicate API calls), or assume the form is broken and leave | Show a prominent loading state with a message like "Verifying your identity..." Include a progress animation. Disable the submit button during processing |
| Form does not work on older Android phones with small screens | Many voters in rural areas use budget Android phones (Android 8-10, small screens, older browsers). If the form uses modern CSS features or heavy JS, it breaks | Test on Chrome Android with throttled 3G. Use responsive design with min-width 320px. Avoid CSS grid in favor of flexbox for wider compatibility. Test on BrowserStack or similar with older Android devices |
| No confirmation after successful submission | User submits, sees a blank page or a redirect. They are unsure if their response was recorded. They may try to submit again (duplicate attempt) | Show a clear "Thank you" page with: confirmation that their response was recorded, a summary of what they submitted (without showing Aadhaar number), and a "share with friends" option to help with campaign distribution |
| Requiring Aadhaar number input without format guidance | Users may enter spaces, dashes, or partial numbers. Invalid submissions waste Aadhaar API calls | Use an input mask (XXXX XXXX XXXX) with automatic formatting. Validate the 12-digit format and run Verhoeff checksum on the client side before allowing submission. Show inline validation errors |

## "Looks Done But Isn't" Checklist

- [ ] **Aadhaar storage:** Verify that NO raw Aadhaar numbers exist in the database, logs, error tracking, or analytics -- only hashes and masked values
- [ ] **Consent flow:** Verify that the consent notice appears in Tamil AND English, is a standalone notice (not buried in ToS), and requires an unchecked checkbox to proceed
- [ ] **Duplicate detection:** Verify that submitting the same Aadhaar twice returns a clear "already submitted" message rather than a generic error
- [ ] **OTP rate limit:** Verify that clicking "Resend OTP" twice quickly does NOT trigger two API calls (UI cooldown enforced)
- [ ] **Admin password security:** Verify that the admin login has rate limiting, lockout, and the password is not a common/short string
- [ ] **HTTPS enforcement:** Verify that HTTP requests redirect to HTTPS and HSTS headers are set
- [ ] **Mobile testing:** Verify the form works on a budget Android phone (e.g., Redmi) on a throttled 3G connection
- [ ] **Tamil rendering:** Verify Tamil text renders correctly on Android Chrome, iOS Safari, and at least one budget phone
- [ ] **Error states:** Verify that Aadhaar API timeout, API down, invalid number, and no-mobile-linked scenarios all show user-friendly messages (not raw errors)
- [ ] **Data export:** Verify that CSV export works at 10,000 records without OOM crash
- [ ] **API keys:** Verify that Aadhaar provider API keys are not visible in the browser's Network tab or page source
- [ ] **Load test:** Verify the form survives 500 concurrent users (simulated before WhatsApp distribution)

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Raw Aadhaar numbers stored in DB | HIGH | Stop accepting new submissions. Hash all existing Aadhaar numbers. Replace stored numbers with masked versions + tokens. Audit all logs/backups for raw numbers. Delete any plaintext copies. Document the incident for DPDP compliance |
| No AUA/KUA arrangement discovered post-launch | HIGH | Immediately suspend Aadhaar verification. Switch to a simpler identity check (phone OTP only) while establishing Sub-AUA arrangement. Consult legal counsel on exposure |
| Admin dashboard breached | HIGH | Rotate admin password immediately. Audit access logs. Assess what data was accessed. If Aadhaar data was compromised, this is a notifiable breach under DPDP Act. Engage legal counsel. Notify affected individuals |
| Viral traffic crashes the application | MEDIUM | Switch to maintenance page with "back shortly" message. Scale up infrastructure. Enable CDN caching. Deploy async verification queue. Re-launch |
| Bot spam pollutes response data | MEDIUM | Add CAPTCHA retroactively. Analyze submission patterns to identify and flag/remove bot submissions (identical timestamps, sequential IPs, no OTP completion). Clean the dataset |
| OTP failure rate too high in the field | LOW | Add fallback verification methods (offline XML, QR). Communicate to users via the form that OTP goes to Aadhaar-registered mobile. This is additive, not a rewrite |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Raw Aadhaar storage | Phase 1 (DB schema design) | Query DB directly: `SELECT * FROM responses WHERE length(aadhaar_number) = 12` should return 0 rows. Only hashes and masked values present |
| No AUA/KUA license | Pre-Phase 1 (Provider selection) | Written Sub-AUA agreement or equivalent documentation exists before first API call |
| DPDP consent non-compliance | Phase 1 (Form design) | Consent notice visible on form in Tamil + English. Checkbox is unchecked by default. Privacy policy page exists |
| OTP delivery failures | Phase 2 (Aadhaar integration) | Test with a real Aadhaar on a slow network. Error handling for codes 111, 952, and timeout all produce friendly messages. Fallback method exists |
| Adversarial abuse of public link | Phase 2 (Form deployment) | CAPTCHA present. Rate limiting active. Aadhaar format validation runs client-side before API call. API budget alerts configured |
| WhatsApp traffic spike crash | Phase 1 (Infrastructure) + Pre-launch testing | Load test with 500 concurrent users passes. CDN active. Auto-scaling configured or serverless architecture in use |
| Admin dashboard insecurity | Phase 3 (Dashboard) | Rate limiting on login. Account lockout after 10 fails. Password is 16+ chars. HTTPS enforced. Ideally IP allowlisted |
| No Tamil language support | Phase 1 (Form design) | Tamil toggle works. All form labels, error messages, consent text available in Tamil. Test on real Android device |
| No data deletion mechanism | Phase 3 (Dashboard/Post-MVP) | Data retention policy documented. Deletion endpoint or procedure exists. Timeline for post-election purge defined |
| Performance degradation at scale | Phase 3 (Dashboard) | Pagination on response table. Streaming CSV export. DB indexes on key query columns |

## Sources

- [UIDAI 2025 Guidelines: Ensuring Aadhaar Data Compliance through Secure Data Vaults](https://www.csm.tech/blog-details/uidai-2025-guidelines-ensuring-aadhaar-data-compliance-through-secure-data-vaults)
- [Vaulting to Safety: UIDAI Issues Clarifications on Applicability of Aadhaar Data Vault Requirements](https://www.lexology.com/library/detail.aspx?g=391c2c88-0ab3-4d29-b88d-1a53c68e45c9)
- [UIDAI Aadhaar Audit: Checklist & Security Compliance](https://www.sisainfosec.com/blogs/uidai-aadhaar-audit-checklist-security-compliance/)
- [Storing Aadhaar Number Punishable under the Aadhaar Act](https://www.moneylife.in/article/storing-aadhaar-number-punishable-under-the-aadhaar-act/50387.html)
- [Authentication Requesting Agency - UIDAI](https://uidai.gov.in/en/ecosystem/authentication-ecosystem/authentication-requesting-agency.html)
- [UIDAI Advisory Regarding Improving Authentication Success Rate of OTP Failures](https://www.scribd.com/document/757095597/10Advisory-Regarding-Improving-Authentication-Success-Rate-of-OTP-Failures-and-FAQs-on-OTP-Related-Error-Codes-0001)
- [Aadhaar OTP Verification: A Guide to Success Every Time - Protean](https://www.proteantech.in/articles/aadhaar-otp-verification-success-guide/)
- [Step-by-Step Guide to Aadhaar Verification APIs](https://web.befisc.com/fintechsherlock/implement-aadhaar-verification-api/)
- [India DPDP Act Phase 1: Complete Compliance Guide (2026)](https://secureprivacy.ai/blog/india-dpdp-act-phase-1)
- [DPDP Rules 2025 - Press Information Bureau](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190655)
- [Digital Personal Data Protection Rules, 2025 - Lexology](https://www.lexology.com/library/detail.aspx?g=7e3af947-10aa-4712-bc1e-54179a613409)
- [How Does UIDAI's New Rule Change Aadhaar-Based Verification?](https://www.medianama.com/2025/12/223-explained-uidais-new-rule-aadhaar-based-verification/)
- [ECI Mandates Pre-Certification for Political Ads](https://organiser.org/2026/03/20/344964/bharat/no-political-ads-without-approval-election-commission-tightens-rules-ahead-of-assembly-polls/)
- [Tensions Between Privacy and Transparency in India's Electoral Regulations](https://www.techpolicy.press/tensions-between-privacy-and-transparency-reemerge-in-indias-electoral-regulations/)
- [2G/3G network measurements in rural areas of India](https://www.researchgate.net/publication/262355591_2G3G_network_measurements_in_rural_areas_of_India)
- [Blocking Brute Force Attacks - OWASP](https://owasp.org/www-community/controls/Blocking_Brute_Force_Attacks)
- [Surepass Aadhaar Verification API](https://surepass.io/aadhaar-verification-api/)
- [Unicode FAQ: Tamil Language and Script](https://unicode.org/faq/tamil.html)
- [W3C Tamil Layout Requirements](https://w3c.github.io/iip/tamil/)

---
*Pitfalls research for: Election campaign supporter verification (India, Aadhaar-based)*
*Researched: 2026-03-23*
