# Design System — Fashion Outfits

Source of truth: `src/styles/tokens.css`. Components are in `base.css`, `sections.css` and `components.css`.

## Positioning

A luxury fashion editorial that doubles as an interactive showroom. Warm, quiet and tactile. The site should feel like a printed lookbook that moves when you scroll, not a shop grid.

## Colour

| Token | Hex | Use | Contrast on ivory `#f7f1e8` |
| --- | --- | --- | --- |
| `--ivory` | `#f7f1e8` | Page background | — |
| `--ivory-2` | `#fbf7f0` | Cards, nav, inputs | — |
| `--paper` | `#fcf9f3` | Raised surfaces | — |
| `--burgundy` | `#6e1a28` | Primary accent, buttons, eyebrows | 10.2:1 |
| `--burgundy-deep` | `#4a0f1a` | Dark sections (hero, craft) | — |
| `--gold` | `#c9a24b` | Rules, decorative marks, hover | 2.1:1 (decor only, never text) |
| `--gold-soft` | `#e4c988` | Text on dark backgrounds | 9.5:1 on burgundy-deep |
| `--gold-deep` | `#a37e2e` | Focus ring | 3.4:1 (meets 3:1 non-text) |
| `--ink` | `#241c18` | Body and headings | 14.9:1 |
| `--ink-soft` | `#4a403a` | Supporting text | 9.0:1 |
| `--ink-mute` | `#6e645a` | Captions, meta | 5.2:1 (AA; was `#7a6f64` at 4.4:1 — corrected) |

Rules: no gradients beyond two-stop gold buttons and subtle radial light in the hero. Burgundy is the only saturated accent. Gold is always thin: a 1 px rule, a dot or a highlight, never a large field.

## Typography

| Role | Family | Fallback | Weights |
| --- | --- | --- | --- |
| Display & headings | Cormorant Garamond | Playfair Display, Georgia, serif | 500, 600, italic 500 |
| Body & UI | Manrope | Inter, system-ui, sans-serif | 400, 500, 600, 700 |

Loaded from Google Fonts with `display=swap`. Metric fallbacks are not tuned yet, so a small swap shift is possible (see `performance-report.md`).

Fluid scale (`clamp()`, scales between ~360 px and 1440 px viewports):

| Token | Range | Use |
| --- | --- | --- |
| `--step--1` | 12.5–14.7 px | Eyebrows, labels (uppercase, tracked 0.16–0.34em) |
| `--step-0` | 16–18 px | Body |
| `--step-1` | 19–26 px | Lede |
| `--step-2` | 26–38 px | Card titles |
| `--step-3` | 34–58 px | Section titles |
| `--step-4` | 45–86 px | Section display |
| `--step-5` | 54–125 px | Hero display |

Line height: 1.04 for headings, 1.6 for body. Measure is capped (`46–52ch`) for readability.

## Space, layout and shape

- Container: `--maxw: 1280px`, gutter `clamp(20px, 5vw, 76px)`.
- Section padding: `clamp(72px, 11vw, 168px)` vertical, to give the editorial breathing room.
- Radii: 8 / 14 / 22 / 34 px, plus pill. Cards use 22 px, buttons are pill-shaped.
- Shadows: two soft, warm-tinted levels. No coloured glows.

## Motion standards

| Token | Value | Use |
| --- | --- | --- |
| `--ease` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | Entrances, hovers |
| `--dur` | 0.7 s | Hover and state changes |
| GSAP `expo.out` | — | Headline word reveals |
| GSAP `power3.inOut` | — | Fabric unfold (3.4 s) |

Rules: entrances stagger at 0.1–0.12 s. Nothing loops except the scroll cue and the marquee. Motion never gates reading: text is visible in the HTML and reveals are IntersectionObserver-driven. Reduced motion collapses transitions to 0.001 ms and shows content immediately.

## Components

| Component | Markup class | Notes |
| --- | --- | --- |
| Nav | `.nav`, `.nav__links`, `.nav__toggle` | Solid after 40 px scroll. Mobile drawer. Active link via IntersectionObserver. |
| Button | `.btn`, `.btn--ghost`, `.btn--gold`, `.btn--block` | Pill. Minimum target ~44 px on mobile. |
| Eyebrow | `.eyebrow` | Gold rule + uppercase label. |
| Notice | `.notice` | Pill-shaped status line (placeholder catalogue, no-JS). |
| Card | `.card` | Product tile: 4:5 image, eyebrow, title, indicative price. |
| Collection card | `.coll-card` | Asymmetric 12-column grid (7/5, then 4/4/4). |
| Explorer | `.explorer`, `.view-tab`, `.specs`, `.picker` | Design picker, view tabs, zoom, specs. |
| Lightbox | `dialog.lightbox` | Native dialog: focus trap, Esc, arrow keys. |
| Editorial tile | `.editorial-card--lg/md/sm` | 12-column editorial grid. |
| Form | `.form`, `.field`, `.field__err` | Inline errors with `aria-invalid`. |
| Footer | `.footer` | Four columns, collapses to one. |
| Tag, chip, pill | `.tag`, `.chip`, `.pill` | Specification and filter labels. |

## Imagery rules

- Real photography only for products. Until supplied, images are labelled SVG sample frames.
- Every image has descriptive `alt` text. Sample frames say "sample frame; photograph pending".
- Image boxes have fixed aspect ratios (4:5, 16:11) to prevent layout shift.

## Avoid list (from the brief)

No generic SaaS card grids with icons, no decorative floating shapes, no stock-looking gradients, no heavy shadows, no animation on every element, no 3D that is not doing a job.
