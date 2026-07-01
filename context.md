# context.md — Certiva Project Source of Truth

## Project Name
Certiva

---

## Company Overview

Certiva is a global trust infrastructure company that helps individuals, businesses, and merchants prove legitimacy through trusted verification credentials.

The platform verifies identities and businesses, issues unique reference numbers, and provides a public verification registry where credentials can be validated by anyone.

Certiva is **not** a government authority and does **not** issue government documents. Instead, Certiva verifies submitted information and issues trust credentials based on successful verification.

---

## Mission

Create a global trust layer for the internet where people, businesses, merchants, and organizations can verify once and prove legitimacy anywhere.

---

## Vision

To become the world's most trusted verification and credential infrastructure platform.

Certiva will evolve beyond identity verification into a complete trust ecosystem supporting individuals, businesses, merchants, organizations, marketplaces, communities, fintech platforms, and APIs.

Future products may include:
- Organization Verification Credential (OVC)
- Verification APIs
- Trust Infrastructure Services
- Credential Integrations
- Marketplace Trust Solutions
- Enterprise Verification Solutions

---

## Core Trust Message

> **Verify Once. Prove Anywhere.**

---

## Business Model

- One-time payment verification model
- Users pay once to complete verification
- Verification remains valid unless:
  - Documents expire
  - Verification is suspended
  - Fraud is detected
  - Recertification is required
- No recurring subscription required in Version 1

---

## Product Suite

### IRN — Identity Reference Number
- **Purpose:** Verify an individual
- **Credential Format:** `IRN-X7K4-M9P2-Q8L1`
- **Verification Includes:**
  - Government ID upload (manual review)
  - Selfie / face capture (via browser camera)
  - Email verification
  - Phone verification
- **Price:** $49

---

### BRN — Business Reference Number
- **Purpose:** Verify a business
- **Credential Format:** `BRN-K4L7-P9X2-M8Q1`
- **Verification Includes:**
  - Business registration document upload
  - Business ownership verification
  - Business contact verification
- **Price:** $99
- **Note:** If the applicant does not already hold an IRN, the IRN verification flow is completed first. A successful BRN verification issues both an IRN and a BRN when necessary.

---

### TMV — Trusted Merchant Verification
- **Purpose:** Verify merchants and commercial sellers
- **Credential Format:** `TMV-T8Q2-L9X7-M4K1`
- **Verification Includes:**
  - IRN verification
  - BRN verification
  - Business address verification
  - Bank ownership verification
  - Tax registration verification (where applicable)
- **Price:** $119
- **Note:** If the applicant does not already hold an IRN or BRN, the required verification flows are completed during TMV registration. A successful TMV verification may issue an IRN, BRN, and TMV depending on the applicant's existing verification status.

---

## Global Verification Strategy

Certiva supports users globally.

**Accepted identity documents may include:**
- Passport
- Driver's License
- National ID Card
- Residence Permit

**Accepted business documents may include:**
- Business Registration Certificate
- Certificate of Incorporation
- Government Registration Record
- Equivalent official business registration documents

**Accepted address verification documents may include:**
- Utility Bill
- Bank Statement
- Government Correspondence
- Lease Agreement

Document requirements may vary by country.

---

## Verification Philosophy

Certiva uses AI-assisted verification connected to trusted data issuers
and document registries. Users submit documents and applications.
Certiva's verification engine cross-references submitted data against
connected data sources and issues credentials upon successful verification.

Future versions will deepen integrations with additional data issuers
and verification networks globally.

## Data Privacy Philosophy

Certiva exists because platforms carelessly collect and mishandle user
data. Every time a user uploads their ID to a platform, they lose control
of it forever.

Certiva's model is different. Users verify once with Certiva. After that,
they share only a credential number — never their documents, never their
personal data. Platforms get proof of legitimacy. Users keep their privacy.

Certiva is not just a verification company. It is a data sovereignty
platform. We are building the infrastructure that lets people prove who
they are without exposing what they have.

## Partnership Philosophy

Certiva scales through platform partnerships. Businesses, marketplaces,
and organizations that align with privacy-first verification integrate
Certiva credentials into their platforms. Instead of collecting user data
themselves, partner platforms accept Certiva credentials as proof of
legitimacy. This protects their users and removes their liability for
data mishandling.

### Face Verification Approach (Version 1)
- No third-party KYC SDK required
- Users capture a selfie using their device camera via the browser
- A "Capture" button triggers the camera and takes a still frame
- The captured image is uploaded alongside other documents
- Certiva's verification system compares the selfie to the submitted ID document
- Users receive an email notification once verification is complete

---

## Verification Statuses

Applications and credentials may carry the following statuses:

| Status | Description |
|--------|-------------|
| `Pending` | Submitted but not yet reviewed |
| `In Review` | Admin has opened and is reviewing |
| `More Information Required` | Admin requires additional documents or clarification |
| `Approved` | Verification successful, credential issued |
| `Rejected` | Verification failed |
| `Suspended` | Credential temporarily suspended |
| `Expired Documentation` | Underlying documents have expired |

---

## Public Verification Registry

Certiva maintains a public verification portal where anyone can validate a credential.

- Credentials are searched using the credential number only (e.g., `IRN-X7K4-M9P2-Q8L1`)
- The registry does **not** support search by:
  - Name
  - Email
  - Phone number
  - Business name

This privacy-first approach ensures users control when and how their credentials are shared.

---

## Privacy Principles

- Verification lookups reveal only verification status and credential information required to establish trust
- Sensitive personal information is never publicly exposed
- Certiva is designed to be a **privacy-first** verification ecosystem

---

## Version 1 Goals

Launch a functional verification platform that supports:
- User registration and authentication
- Identity verification (IRN)
- Business verification (BRN)
- Merchant verification (TMV)
- Credential issuance with unique reference numbers
- Certificate generation (PDF or on-screen view)
- Public credential validation via registry
- Administrative review workflow

Version 1 success is measured by:
- Successful credential issuance
- User adoption
- Verification completion rates
- Trust in issued credentials

---

## Roles

| Role | Description |
|------|-------------|
| `user` | Registered applicant who can apply for IRN, BRN, TMV |
| `admin` | Certiva staff who reviews applications and manages credentials |
| `super_admin` | Full platform control, manages admins, system settings |

---

## Long-Term Goal

Build the foundational trust infrastructure layer for the internet.

Certiva should eventually become the standard way individuals, businesses, merchants, organizations, and platforms prove legitimacy online.
