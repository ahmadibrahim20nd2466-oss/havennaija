---
name: "HavenNaija Design System"
description: "Trust-first Nigerian real estate marketplace design system built around Forest Green, Warm Gold, crisp white surfaces, and editorial clarity."
---

## Overview

HavenNaija ("Verified Homes, Zero Stress") is a mobile-first Nigerian real estate marketplace launching in Abuja (AMAC) and scaling nationwide. The interface must feel like an established, transparent property institution—never a template or speculative listing board.

The visual direction pairs **Modern Editorial** typography with **Clean Corporate** structure: generous `#FFFFFF` and `#F7F9F7` surfaces let verified property photography breathe, while `#1B4332` Forest Green anchors trust, verification badges, and primary actions. `#D4AF37` Warm Gold is reserved for featured highlights, verification seals, and key trust callouts. Every screen prioritizes scannable pricing breakdowns, clear neighborhood hierarchy, and frictionless WhatsApp inspection booking.

## Colors

The palette preserves HavenNaija's exact brand colors—Forest Green (`#1B4332`), Warm Gold (`#D4AF37`), White (`#FFFFFF`), Light Background (`#F7F9F7`), and Dark Text (`#202B25`)—supported by tonal neutral and semantic greens for containers, borders, and verification states. All foreground/background pairs meet WCAG AA (4.5:1 for normal text, 3:1 for large text and UI controls).

```yaml
colors:
  forest-green: "#1B4332"
  warm-gold: "#D4AF37"
  light-background: "#F7F9F7"
  dark-text: "#202B25"
  primary: "#1B4332"
  on-primary: "#FFFFFF"
  primary-container: "#CFFBE2"
  on-primary-container: "#0E3727"
  accent: "#D4AF37"
  on-accent: "#241A00"
  secondary-container: "#FFEFCC"
  on-secondary-container: "#3C2F00"
  surface: "#FFFFFF"
  surface-container-low: "#F7F9F7"
  surface-container: "#EBF3EC"
  surface-container-high: "#DDE4DE"
  on-surface: "#202B25"
  on-surface-variant: "#414844"
  outline: "#717973"
  outline-variant: "#C1C8C2"
  success: "#274E3D"
  on-success: "#FFFFFF"
  success-container: "#CFFBE2"
  on-success-container: "#0E3727"
  warning: "#735C00"
  on-warning: "#FFFFFF"
  warning-container: "#FFEFCC"
  on-warning-container: "#3C2F00"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#410002"
  whatsapp: "#166534"
  on-whatsapp: "#FFFFFF"
```

## Typography

HavenNaija pairs **Playfair Display** for authoritative editorial headlines with **Alata** for clean, legible UI labels, property metadata, and body copy. **Source Code Pro** is used for property reference IDs, verification timestamps, and tabular financial figures where monospace alignment aids scanning.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Playfair Display"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Alata"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Alata"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Alata"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Alata"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Alata"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Alata"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Alata"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Alata"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **Mobile-First Fluid Grid** (`16px` page margins on 390px viewports) scaling to a **12-Column Fixed-Max-Width Container** (`1280px` max width, `24px` gutters) on desktop. A strict `4px` / `8px` base rhythm governs all internal padding and section spacing.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 40px
  section-lg: 64px
  page-margin: 16px
```

## Elevation & Depth

Depth is communicated primarily through **tonal surface layering** (`#FFFFFF` cards resting on `#F7F9F7` light background sections) paired with crisp `1px` `outline-variant` (`#C1C8C2`) hairline borders. Interactive property cards lift subtly on hover with a soft, forest-tinted ambient shadow (`0 10px 25px -5px rgba(27, 67, 50, 0.08)`). Glassmorphism and heavy drop shadows are avoided to preserve crisp readability on mobile screens.

## Shapes

HavenNaija uses approachable, architectural rounded corners: `16px` (`rounded-lg`) on property cards and feature panels, `12px` (`rounded-md`) on search bars and form inputs, `8px` (`rounded-DEFAULT`) on buttons, and pill shapes (`9999px`) on verification badges and category chips.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is brisk and purposeful, prioritizing mobile performance. Button presses, filter chip toggles, and card hover lifts respond within `150ms` using `transform` and `opacity` only—no decorative looping animations.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  card-hover:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  drawer-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Transparent, reassuring, and grounded in Nigerian real estate realities. Copy speaks directly to Abuja neighborhoods (Wuse II, Maitama, Gwarinpa, Guzape, Lugbe, Jabi, Lokogoma, Katampe) and Naira (`₦`) pricing without hype or vague promises.
- **Capitalisation:** Sentence case for section headings and body copy; Title Case for property titles and primary navigation items.
- **Terminology:** Always say "Verified" only for properties that have passed HavenNaija's verification workflow; use "Physical Inspection" (not "tour" alone), "Total Package" for full upfront rental/purchase breakdown, and "Agency Fee", "Legal Fee", "Caution Fee" explicitly.
- **Button labels:** Action-oriented verb phrases (`Search Properties`, `Book Physical Inspection`, `Ask a Quick Question`, `Submit Property Request`).
- **Numbers & currency:** Format Nigerian Naira with `₦` and comma separators (e.g., `₦4,500,000 / yr`), using `tabular-nums` on all prices and fee breakdowns.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
