---
name: Nocturnal Scholar
colors:
  surface: '#10131a'
  surface-dim: '#10131a'
  surface-bright: '#363941'
  surface-container-lowest: '#0b0e15'
  surface-container-low: '#191c22'
  surface-container: '#1d2027'
  surface-container-high: '#272a31'
  surface-container-highest: '#32353c'
  on-surface: '#e0e2ec'
  on-surface-variant: '#c5c5d7'
  inverse-surface: '#e0e2ec'
  inverse-on-surface: '#2d3038'
  outline: '#8f8fa0'
  outline-variant: '#454654'
  surface-tint: '#bcc2ff'
  primary: '#bcc2ff'
  on-primary: '#001999'
  primary-container: '#7586ff'
  on-primary-container: '#001587'
  inverse-primary: '#3b4ed6'
  secondary: '#44e2cd'
  on-secondary: '#003731'
  secondary-container: '#03c6b2'
  on-secondary-container: '#004d44'
  tertiary: '#cebdff'
  on-tertiary: '#381385'
  tertiary-container: '#9b7fed'
  on-tertiary-container: '#31057e'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dfe0ff'
  primary-fixed-dim: '#bcc2ff'
  on-primary-fixed: '#000c61'
  on-primary-fixed-variant: '#1c32be'
  secondary-fixed: '#62fae3'
  secondary-fixed-dim: '#3cddc7'
  on-secondary-fixed: '#00201c'
  on-secondary-fixed-variant: '#005047'
  tertiary-fixed: '#e8ddff'
  tertiary-fixed-dim: '#cebdff'
  on-tertiary-fixed: '#21005e'
  on-tertiary-fixed-variant: '#4f319c'
  background: '#10131a'
  on-background: '#e0e2ec'
  surface-variant: '#32353c'
typography:
  headline-lg:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Manrope
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 30px
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-sm:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  label-md:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
  sidebar-width: 260px
  sidebar-collapsed: 72px
---

## Brand & Style

The design system is engineered for deep focus and long-form academic engagement. It targets students and educators who operate in low-light environments, requiring a UI that minimizes eye strain while maintaining a sense of prestige and modern authority.

The aesthetic follows a **Modern Corporate** approach with **Minimalist** influences. By stripping away heavy gradients and skeuomorphic depth, the interface prioritizes legibility and information density. The atmosphere is calm and trustworthy, utilizing a "study at night" dark mode that feels expansive rather than claustrophobic. High-contrast elements are reserved strictly for critical actions, ensuring that the primary focus remains on the educational content.

## Colors

The palette is optimized for a "low-glare" experience. The foundation is a near-black charcoal background to prevent light leakage in dark rooms.

- **Primary Indigo:** Used for brand identity, primary CTA buttons, and active navigation states. It represents confidence and academic rigor.
- **AI Secondary (Teal/Violet):** Used exclusively for AI-assisted features, such as automated grading summaries or smart-study suggestions, to distinguish machine-generated content from human input.
- **Surface & Borders:** Surfaces use a slightly elevated slate. Instead of shadows, differentiation is achieved through 1px borders at 10-15% opacity of the off-white text color.
- **Semantic Feedback:** Success, warning, and danger colors are slightly desaturated to maintain the "night mode" comfort levels while remaining functionally distinct.

## Typography

This design system utilizes **Manrope** for its geometric clarity and excellent legibility at all scales. The type hierarchy is intentionally generous to support "heavy reading" sessions.

- **Headlines:** Use semi-bold to bold weights with tight letter-spacing for a modern, architectural feel.
- **Body Text:** Designed with an increased line-height (1.6x+) to prevent line-tracking fatigue during long study periods.
- **Metadata/Labels:** Smaller caps or medium weights are used for status pills and AI indicators to ensure they remain legible but secondary to the main content.

## Layout & Spacing

The layout is built on a 12-column fluid grid for desktop and a single-column flow for mobile. 

- **Sidebar (Teacher View):** A left-hand navigation that is collapsible. When expanded, it provides clear labeling; when collapsed, it uses high-contrast icons to maximize workspace for grading and content creation.
- **Top Navigation (Student View):** A simplified horizontal bar that prioritizes progress tracking and course switching.
- **Spacing Rhythm:** An 8px base unit drives all padding and margins. Larger containers use 40px (5x) margins on desktop to create a sense of "breathable" luxury and focus, while mobile scales down to 16px (2x) to maximize content area.

## Elevation & Depth

This design system avoids traditional shadows to prevent visual "muddiness" in dark mode. 

Depth is communicated through **Tonal Layering** and **Low-Contrast Outlines**:
1. **Level 0 (Background):** The base charcoal (#0F1115).
2. **Level 1 (Cards/Sidebar):** A lighter slate (#1A1D24) defined by a 1px solid border (#E8EAED at 10% opacity).
3. **Level 2 (Modals/Popovers):** The same slate color but with a slightly brighter 1px border (#E8EAED at 20% opacity) and a subtle 16px backdrop blur to obscure the content beneath.

Active focus states on inputs use the Primary Indigo color as a 2px outer glow or solid border to pull the element forward.

## Shapes

The shape language is consistently **Rounded**, balancing the technical nature of academia with an approachable, modern feel.

- **Standard Elements:** 8px (0.5rem) radius for buttons, input fields, and small cards.
- **Large Containers:** 16px (1rem) radius for main content blocks and modal windows.
- **Status Badges/Pills:** Fully rounded (capsule) shapes to differentiate them from interactive buttons.

## Components

### Buttons & Inputs
- **Primary Action:** Solid Indigo (#5B6EF5) with white text. 8px corner radius.
- **Secondary Action:** Ghost style with the primary color border or simple off-white text.
- **Inputs:** Background matches the card surface (#1A1D24). On focus, the border transitions to Primary Indigo with a subtle glow.

### AI Indicators
- **AI Badges:** Use a combination of a "Sparkle" icon and the text "AI". These should use the Secondary Teal or Tertiary Violet palette with a soft background tint (15% opacity) and a matching 1px border.

### Status Pills
- **Draft/Pending/Approved:** Capsule-shaped badges. Use semantic colors at low saturation for the background and high saturation for the text to ensure accessibility without being overwhelming.

### Cards & Lists
- **Academic Cards:** Use 24px internal padding. Titles in `headline-sm`. Metadata (Date, Author) in `body-sm` with `text-secondary`.
- **Lists:** Clean rows separated by 1px dividers (#E8EAED at 5% opacity). Hover states on list items should subtly brighten the background to #23272F.

### Empty States
- Large, centered icons in a muted gray. Messaging should follow a "Problem + Solution" structure: "No assignments yet. (Headline) Start by creating your first module. (CTA)".