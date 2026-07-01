# product-rules.md — Certiva Product Rules & Business Logic

## Credential System Rules

### Credential Number Format

All credential numbers follow this structure:

```
[PREFIX]-[4CHARS]-[4CHARS]-[4CHARS]
```

| Credential | Prefix | Example |
|------------|--------|---------|
| IRN | `IRN` | `IRN-X7K4-M9P2-Q8L1` |
| BRN | `BRN` | `BRN-K4L7-P9X2-M8Q1` |
| TMV | `TMV` | `TMV-T8Q2-L9X7-M4K1` |

- Characters are uppercase alphanumeric (A–Z, 0–9)
- Numbers are generated randomly and must be globally unique
- Credentials are generated only after admin approval
- Credentials are never pre-generated or reserved

---

## IRN — Identity Reference Number Rules

### Who Can Apply
- Any individual aged 18 or older
- One active IRN per person
- A user cannot hold two active IRNs

### Required Information (Application Form)
- Full legal name
- Date of birth
- Country of residence
- Phone number
- Email address (must match registered account)

### Required Documents
- Government-issued photo ID:
  - Passport, Driver's License, National ID Card, or Residence Permit
- Selfie / Face Capture:
  - Taken live via browser camera at time of application
  - User clicks a Capture button — no file upload for selfie
  - Must show a clear, unobstructed face

### Verification Steps
1. User registers and pays the IRN fee ($49)
2. User completes the application form
3. User uploads government ID document
4. User captures selfie via browser camera
5. Application is submitted with status `Pending`
6. Verification system reviews application:
   - Compares selfie to ID photo
   - Validates document authenticity
   - Verifies applicant information
7. Admin sets status to one of:
   - `Approved` → IRN is issued, certificate generated, email sent
   - `More Information Required` → User is notified by email to resubmit
   - `Rejected` → User is notified by email with reason

### Post-Approval
- IRN is issued with a unique credential number
- Certificate is generated and available in user dashboard
- IRN remains valid indefinitely unless suspended or documents expire

### Resubmission (More Information Required)
- User receives email explaining what is missing
- User can upload new/corrected documents
- Application re-enters review queue

---

## BRN — Business Reference Number Rules

### Who Can Apply
- Any registered business entity
- One active BRN per business
- Applicant must be the business owner or authorized representative

### IRN Prerequisite Rule
- If the applicant does **not** already hold an active IRN:
  - IRN application flow is completed **first** (no separate payment — bundled)
  - IRN and BRN are issued together upon successful verification
- If the applicant **already holds** a valid IRN:
  - Only BRN verification documents are required

### Required Information (Application Form)
- Business name (legal name)
- Business type (sole proprietorship, LLC, corporation, etc.)
- Country of registration
- Business registration number
- Business contact email
- Business phone number
- Business website (optional)
- Owner/representative full name

### Required Documents
- Business registration certificate or equivalent
- Proof of business ownership or authorized signatory document
- (If no existing IRN) Government-issued personal ID of representative
- (If no existing IRN) Selfie capture of representative

### Verification Steps
1. User pays BRN fee ($99)
2. System checks if user has an active IRN
3. If no IRN: IRN form + documents collected first, then BRN form + documents
4. Application submitted with status `Pending`
5. Verification system reviews all submitted documents
6. Admin approves or requests more information
7. On approval:
   - If new IRN was needed: IRN is issued first
   - BRN is issued with unique credential number
   - Certificate(s) generated and available in dashboard
   - Email sent to user

---

## TMV — Trusted Merchant Verification Rules

### Who Can Apply
- Any individual or business that operates as a commercial seller
- Merchants selling products or services online or offline
- Must be the owner or authorized representative

### IRN + BRN Prerequisite Rule
- If applicant does **not** hold an active IRN and BRN:
  - Both flows are collected and verified as part of TMV application
  - Pricing is flat $119 regardless (bundled)
- If applicant holds IRN but not BRN:
  - Only BRN documents + TMV documents are required
- If applicant holds both IRN and BRN:
  - Only TMV-specific documents are required

### Required Information (Application Form)
- All IRN information (if not already verified)
- All BRN information (if not already verified)
- Business trading name (if different from legal name)
- Type of products/services sold
- Primary sales channel (online store, marketplace, physical store, etc.)
- Business address (physical location)
- Bank account details (for bank ownership verification — not stored in full)

### Required Documents
- (If no existing IRN) Government-issued personal ID + selfie
- (If no existing BRN) Business registration certificate
- Proof of business address:
  - Utility bill, lease agreement, or bank statement matching business address
- Bank ownership verification:
  - Bank statement or bank confirmation letter in business name
- Tax registration document (where applicable by country)

### Verification Steps
1. User pays TMV fee ($119)
2. System determines which prerequisite flows are needed
3. Applicable forms and document uploads are presented in sequence
4. Application submitted with status `Pending`
5. Verification system reviews all documents
6. On approval:
   - Missing credentials (IRN, BRN) issued first
   - TMV issued with unique credential number
   - All earned certificates generated and available in dashboard
   - Email sent to user listing all credentials issued

---

## Application Status Rules

### Status Flow

```
Pending → In Review → Approved
                    → More Information Required → Pending (resubmitted)
                    → Rejected
Approved → Suspended
Approved → Expired Documentation
```

### Status Definitions

| Status | Who Sets It | User Notified? |
|--------|-------------|----------------|
| `Pending` | System (on submission) | No |
| `In Review` | Admin (manually) | No |
| `More Information Required` | Admin | Yes — email with details |
| `Approved` | Admin | Yes — email with credential |
| `Rejected` | Admin | Yes — email with reason |
| `Suspended` | Admin or Super Admin | Yes — email with reason |
| `Expired Documentation` | Admin or System | Yes — email prompt to renew |

---

## Payment Rules

### Version 1 Pricing

| Credential | Price |
|------------|-------|
| IRN | $49 |
| BRN | $99 (includes IRN if not held) |
| TMV | $119 (includes IRN and/or BRN if not held) |

### Payment Rules
- Payment is collected **before** the verification form is shown
- No refunds policy in Version 1 (displayed clearly at checkout)
- Payment processor: TBD (placeholder in V1 — manual or Stripe when ready)
- In Version 1, if payment processing is not yet live, an admin can manually mark an application as paid

### Payment States

| State | Description |
|-------|-------------|
| `unpaid` | User has not yet paid |
| `paid` | Payment confirmed |
| `refunded` | Payment has been refunded (admin action) |

---

## Email Notification Rules

All emails are sent from Certiva's official email (via Resend).

| Trigger | Email Sent |
|---------|-----------|
| Successful registration | Welcome email |
| Application submitted | Confirmation email |
| Status → More Information Required | Email with what is needed |
| Status → Approved | Credential issued email + certificate access link |
| Status → Rejected | Email with reason |
| Status → Suspended | Email with reason |
| Status → Expired Documentation | Email prompting renewal |

---

## Public Registry Rules

- Anyone (including non-registered users) can search the public registry
- Search requires a valid credential number
- Results show:
  - Credential type (IRN / BRN / TMV)
  - Credential number
  - Verification status
  - Issue date
  - Expiry date (if applicable)
- Results **never** show:
  - Full name
  - Email address
  - Phone number
  - Document data
  - Business address (for privacy)
- Invalid credential numbers return: `Credential not found`
- Suspended credentials return: `Credential suspended`

---

## Admin Rules

### Admin Capabilities
- View all pending applications
- Open and review individual applications
- Download submitted documents
- Set application status (In Review / Approved / More Info Required / Rejected)
- Add internal notes to an application (not visible to user)
- Issue / suspend / reinstate credentials
- Search users and applications

### Super Admin Additional Capabilities
- Create and manage admin accounts
- View platform-wide statistics
- Override any application decision
- Export data

### Admin Workflow Per Application
1. Open application from `Pending` queue
2. Set status to `In Review`
3. Review all submitted documents and selfie
4. Take one of the following actions:
   - Approve → credential issued automatically
   - Request more info → user notified
   - Reject → user notified with reason
5. Add internal note (optional)

---

## Certificate Rules

### What a Certificate Contains
- Certiva logo
- Credential type (IRN / BRN / TMV)
- Credential number
- Full name (individual or business)
- Issue date
- Verification status badge
- QR code (links to public registry for this credential)
- Certiva watermark
- Certiva signature block

### What a Certificate Does NOT Contain
- Personal ID number
- Document data
- Bank details
- Email or phone

### Certificate Availability
- Generated automatically upon approval
- Accessible in user dashboard under "My Credentials"
- Can be downloaded as PDF
- Can be shared via link (links to public registry page)

---

## One Credential Per Entity Rule

| Credential | Rule |
|------------|------|
| IRN | One active IRN per individual (matched by identity) |
| BRN | One active BRN per registered business entity |
| TMV | One active TMV per merchant entity |

Attempting to apply for a duplicate is flagged during admin review.

---

## Fraud & Abuse Rules

- Admins may reject and flag applications showing signs of fraud
- Flagged accounts are noted internally
- Credentials can be suspended by admin at any time with documented reason
- Super admin can permanently revoke credentials

---

## Version 1 Out of Scope

The following are **not** included in Version 1:

- Automated AI-based document verification
- Government API integrations
- OVC (Organization Verification Credential)
- Certiva API for third-party integrations
- Marketplace trust solutions
- Multi-language support
- Mobile app
- Subscription billing
