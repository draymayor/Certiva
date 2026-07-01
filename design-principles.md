# design-principles.md — Certiva Design System & Brand Identity

## Brand Identity

**Company:** Certiva  
**Positioning:** Global Trust Infrastructure  
**Tagline:** Verify Once. Prove Anywhere.  
**Personality:** Secure · Trusted · Private · Professional · Global · Minimal · Premium

---

## Brand Inspiration

Certiva should feel like:
- Stripe (trust infrastructure, developer clarity)
- Linear (product polish, minimal UI)
- Mercury (premium fintech, clean)
- Visa (global authority, understated power)

Certiva should **not** feel like:
- Social media apps
- Crypto exchanges with dark neon UIs
- Government portals (bureaucratic, heavy)
- Consumer apps (playful, colorful)

---

## Emotional Goal

> When someone lands on Certiva, they should immediately feel:
> **"This looks like a company I can trust with my identity."**

---

## Color System

### Core Palette

| Name | Hex | Usage |
|------|-----|-------|
| Deep Teal | `#0F766E` | Primary brand color, CTAs, key elements |
| Slate Navy | `#334155` | Headings, navigation, important UI elements |
| Soft Mint | `#D1FAE5` | Success states, verification badges, approved status |
| Warm White | `#FAFAF8` | Page background — not pure white, feels premium |
| Surface White | `#FFFFFF` | Card backgrounds |
| Border | `#E5E7EB` | Card borders, dividers |

### Status Colors

| Status | Color | Hex |
|--------|-------|-----|
| Verified / Approved | Emerald | `#10B981` |
| Pending | Amber | `#F59E0B` |
| More Info Required | Orange | `#F97316` |
| Rejected | Red | `#EF4444` |
| Suspended | Slate Gray | `#6B7280` |
| In Review | Blue | `#3B82F6` |

### Color Usage Rules

- **Deep Teal** is the action color — buttons, links, active states, verification marks
- **Slate Navy** is the reading color — headings, labels, navigation text
- **Soft Mint** backgrounds are for success states and verified badge backgrounds only
- **Warm White** is always the page background — never use pure `#FFFFFF` as the body background
- Status colors are informational only — never use them as decorative elements

---

## Typography

### Font Families

**Primary (Headings + UI):** Inter  
**Fallback:** system-ui, -apple-system, sans-serif

Inter is the definitive choice:
- Modern and professional
- Free via Google Fonts
- Excellent readability at all sizes
- Industry standard for trust and fintech products

> Alternative: Geist (if premium feel is needed for specific marketing pages)

### Type Scale

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Hero headline | 56px | 700 | 1.1 |
| Page heading (h1) | 40px | 700 | 1.15 |
| Section heading (h2) | 28px | 600 | 1.2 |
| Card heading (h3) | 20px | 600 | 1.3 |
| Body | 16px | 400 | 1.6 |
| Small / Label | 14px | 400–500 | 1.4 |
| Caption / Fine print | 12px | 400 | 1.5 |

### Typography Rules

- Headings use Slate Navy (`#334155`)
- Body text uses `#4B5563` (gray-600)
- Fine print and captions use `#9CA3AF` (gray-400)
- Never use pure black (`#000000`) for body text
- Font weight 400 for body, 500–600 for labels, 700 for headings only
- Letter-spacing: `-0.02em` for large headings (tighter feels more premium)

---

## Spacing & Layout

### Spacing Scale (Tailwind-aligned)

| Token | Value |
|-------|-------|
| xs | 4px |
| sm | 8px |
| md | 16px |
| lg | 24px |
| xl | 32px |
| 2xl | 48px |
| 3xl | 64px |
| 4xl | 96px |

### Layout Rules

- Max content width: `1200px` (centered)
- Section padding: `80px` top/bottom on desktop, `48px` on mobile
- Card padding: `24px`
- Form max-width: `560px`
- Lots of whitespace — do not cram elements
- Grid: 12-column grid on desktop, single column on mobile

---

## Component Design

### Border Radius

| Element | Radius |
|---------|--------|
| Cards | `16px` |
| Buttons | `10px` |
| Inputs | `8px` |
| Badges / Pills | `9999px` (fully rounded) |
| Modals | `16px` |

### Shadow System

| Level | Value | Usage |
|-------|-------|-------|
| Subtle | `0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)` | Cards, inputs |
| Elevated | `0 4px 16px rgba(0,0,0,0.08)` | Modals, dropdowns |
| Strong | `0 10px 40px rgba(0,0,0,0.12)` | Overlays, floating panels |

### Buttons

**Primary Button**
- Background: Deep Teal (`#0F766E`)
- Text: White
- Hover: `#0D655E`
- Border radius: `10px`
- Padding: `12px 24px`
- Font: 15px, weight 500

**Secondary Button**
- Background: White
- Border: `1.5px solid #E5E7EB`
- Text: Slate Navy (`#334155`)
- Hover: background `#F9FAFB`

**Danger Button**
- Background: `#EF4444`
- Text: White

**Ghost Button**
- Background: Transparent
- Text: Deep Teal
- Hover: `rgba(15, 118, 110, 0.06)` background

### Form Inputs

- Border: `1.5px solid #E5E7EB`
- Border radius: `8px`
- Padding: `11px 14px`
- Font size: 15px
- Focus ring: `2px solid #0F766E` with `2px` offset
- Error state: `1.5px solid #EF4444` border + error message below
- Label: 14px, weight 500, Slate Navy, 6px margin-bottom

### Cards

```css
background: #FFFFFF;
border: 1px solid #E5E7EB;
border-radius: 16px;
box-shadow: 0 1px 3px rgba(0,0,0,0.06);
padding: 24px;
```

---

## Verification Badge Design

Badges are used to show credential status inline (on certificates, profiles, public registry).

### Verified Badge
```
✓ Verified Individual     [IRN]   — Mint background (#D1FAE5), Emerald text (#065F46)
✓ Verified Business       [BRN]   — Teal background (#CCFBF1), Teal text (#134E4A)
✓ Trusted Merchant        [TMV]   — Navy background (#E2E8F0), Navy text (#1E293B)
```

### Status Pill Design

```
● Pending          — Amber bg (#FEF3C7), Amber text (#92400E)
● In Review        — Blue bg (#DBEAFE), Blue text (#1E40AF)
● More Info Needed — Orange bg (#FFEDD5), Orange text (#9A3412)
● Approved         — Mint bg (#D1FAE5), Green text (#065F46)
● Rejected         — Red bg (#FEE2E2), Red text (#991B1B)
● Suspended        — Gray bg (#F3F4F6), Gray text (#374151)
```

---

## Certificate Design

### Principles
- Government-grade authority combined with Apple-level simplicity
- No flashy gradients, no gold seals, no unnecessary decorations
- Clean white background with structured layout
- Think: a document you'd frame

### Certificate Layout (top to bottom)

```
┌─────────────────────────────────────────────┐
│   [Certiva Logo]             [QR Code]       │
│                                              │
│   CERTIFICATE OF VERIFICATION               │
│   Identity Reference Number                  │
│                                              │
│   ─────────────────────────────────         │
│                                              │
│   Credential Number:  IRN-X7K4-M9P2-Q8L1   │
│   Status:             ✓ Active & Verified    │
│   Issued:             15 January 2025        │
│   Valid Until:        Indefinite             │
│                                              │
│   ─────────────────────────────────         │
│                                              │
│   [Certiva Watermark — subtle, centered]     │
│                                              │
│   [Signature line]   Certiva Trust Services  │
└─────────────────────────────────────────────┘
```

### Certificate Does NOT Include
- Full legal name on public-facing version (privacy)
- Personal ID numbers
- Document data
- Bank details
- Email or phone

---

## Logo Direction

### What to Avoid
- ❌ Shield
- ❌ Lock
- ❌ Fingerprint
- ❌ Document icon
- ❌ Globe
- Every verification company uses these — Certiva should not

### Preferred Direction
Abstract credential symbol — think:
- A "C" merged with a subtle checkmark
- Interlocking geometric shapes suggesting verification
- A certificate seal abstracted to its geometric core
- Clean, simple, works at 16px and 512px

### Logo Color Versions
| Version | Colors |
|---------|--------|
| Primary | Deep Teal `#0F766E` |
| Full lockup | Deep Teal + Slate Navy |
| Monochrome | Black only |
| Reversed | White (for dark backgrounds) |

Logo must work as:
- SVG icon
- PNG with transparency
- On PDF certificates
- As a favicon
- On watermarks

---

## Page-Specific Design Notes

### Homepage / Landing Page
- Hero: Bold headline + subline + single CTA
- Live or animated verification badge mockup
- Feature section: clean 3-column grid
- Trust signals: simple credential type explainer
- No hero video, no animated particles, no dark background
- Everything breathes — generous padding and whitespace

### Dashboard
- Left sidebar navigation (fixed)
- Content area with clean card grid
- Credential cards with status pills
- Application history table
- Empty state: simple illustration + CTA to apply

### Application Flow (Multi-Step Form)
- Progress indicator at top (Step 1 of 3, etc.)
- One logical section per step
- Large, clear input labels
- Camera capture component: clean preview frame, single Capture button
- No auto-submit — always show a Review step before final submission

### Admin Panel
- Data-dense but clean
- Table-first design for application lists
- Quick status filter tabs (Pending / In Review / More Info / Approved / Rejected)
- Application detail: two-column layout (documents left, actions right)
- Admin notes field (internal only)

### Public Verification Registry
- Single search bar, centered
- Minimal page — the result should be the focus
- Credential result card: clean, authoritative
- Clear differentiation between Active / Suspended / Not Found states

---

## UI Anti-Patterns (Never Do These)

- ❌ Dark theme / dark background for the main product
- ❌ Neon or glowing accents
- ❌ Heavy gradients on backgrounds
- ❌ Decorative illustrations on trust-critical pages
- ❌ Animated loading spinners that feel cheap
- ❌ Alert modals instead of inline validation
- ❌ Full-width CTA buttons that span the entire viewport
- ❌ Cramped forms with tiny touch targets
- ❌ Comic or rounded display fonts
- ❌ Pure white (`#FFFFFF`) as the body background — use Warm White (`#FAFAF8`)

---

## Responsiveness

| Breakpoint | Width | Notes |
|------------|-------|-------|
| Mobile | < 640px | Single column, full-width cards |
| Tablet | 640–1024px | 2-column grids where applicable |
| Desktop | > 1024px | Full layout with sidebar |

- Mobile is a first-class experience
- Camera capture (selfie) must work on mobile browsers
- Touch targets minimum 44×44px
- Form inputs minimum 48px height on mobile

---

## Accessibility

- Minimum contrast ratio: 4.5:1 for body text
- Focus states always visible (Deep Teal outline)
- All images have alt text
- Form fields have associated labels (not just placeholders)
- Error messages are announced to screen readers
- Color is never the only indicator of state — always pair with text or icon
