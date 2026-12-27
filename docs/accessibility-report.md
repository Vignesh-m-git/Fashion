# Accessibility Report

Status: **static review and automated HTML checks only.** No screen-reader, keyboard-only or device testing was run in this sandbox. Results below are from reading the markup and CSS and from the colour calculations.

## 1. Automated checks (MEASURED)

`npm run qa` and `npm test` cover:

- Every `<img>` has an `alt` attribute (QA)
- Every internal `href="#…"` points to an existing `id` (QA)
- Page titles and meta descriptions are present and unique (QA)
- `lang="en-IN"` on every page (static review)
- DOM behaviour of the explorer (tabs, picker, zoom toggle) and the enquiry form (validation and blocking of invalid submits) run in jsdom (`build/smoke.test.ts`)

## 2. Colour contrast (MEASURED, WCAG 2.2)

| Pair | Ratio | Requirement | Result |
| --- | --- | --- | --- |
| Body ink `#241c18` on ivory `#f7f1e8` | 14.9:1 | 4.5:1 text | Pass |
| Supporting ink `#4a403a` on ivory | 9.0:1 | 4.5:1 | Pass |
| Muted text `#6e645a` on ivory | 5.2:1 | 4.5:1 | Pass (was `#7a6f64` at 4.4:1, corrected) |
| Burgundy `#6e1a28` on ivory (eyebrows, links) | 10.2:1 | 4.5:1 | Pass |
| Ivory on burgundy (primary buttons) | 10.7:1 | 4.5:1 | Pass |
| Gold-soft `#e4c988` on burgundy-deep (hero eyebrow) | 9.5:1 | 4.5:1 | Pass |
| Ivory on burgundy-deep (hero title) | 14.3:1 | 3:1 large text | Pass |
| Gold-deep `#a37e2e` on ivory (focus ring) | 3.4:1 | 3:1 non-text | Pass |
| Gold `#c9a24b` on ivory | 2.1:1 | — | Decorative only, never carries text |

Footer text is ivory at 60–82% opacity on ink. The 60% value is roughly 6.3:1, so it passes, but it should be checked again after the final photos are placed.

## 3. Keyboard and focus

- Skip link as the first focusable element, which moves focus to `#main`.
- Visible focus ring: `:focus-visible` with a 2 px gold-deep outline and 3 px offset.
- Nav links, buttons, tabs and form fields are native elements, so Tab order follows the document.
- Explorer tabs use the roving-tabindex pattern. Left and right arrows change the view.
- The stage is focusable (`tabindex="0"`). Pressing `Z` toggles zoom.
- The full-screen gallery is a native `<dialog>`. Focus moves to the close button on open, the focus is trapped, Esc closes it, and arrow keys change view.
- The mobile nav closes on Esc.
- Skip intro moves focus to the story section with `tabindex="-1"` and `focus({ preventScroll: true })`.

## 4. Screen readers

- One `<h1>` per page. Section headings are `h2`, product names are `h3` on the homepage and `h1` on product pages.
- Landmarks: `header`, `nav` (labelled "Primary"), `main`, `footer` (`contentinfo`), `section` with `aria-labelledby`.
- Breadcrumbs use `nav` with `aria-label="Breadcrumb"` and `aria-current="page"`.
- Decorative elements are `aria-hidden`: the hero canvas, fallback, scrim, marquee and craft canvas.
- The explorer's image alt text includes the design name, the view and "sample frame" until photographs are supplied.
- The enquiry status is a `role="status"` live region. Field errors use `aria-live="polite"` and `aria-invalid`.
- The success panel has `role="status"` and receives focus.

Known gap: the hero H1 is split into individually-spanned words for the intro animation. Screen readers read the words in order with spaces, which is fine, but the spans carry no extra semantics.

## 5. Motion and vision

- `prefers-reduced-motion: reduce` is honoured in CSS (transitions and animations collapse, reveals show immediately), in GSAP (no Lenis, intro jumps to the end, hero unfold is instant), and in the 3D scenes (static pose, frozen time, no parallax).
- Nothing flashes. The shader does not strobe, and the scroll cue pulses slowly (2.4 s cycle).
- The hero uses large text on a dark background. The text is not placed over high-detail areas, since the scrim darkens the top and bottom.

## 6. Forms

- Labels are linked with `for`/`id`. Placeholders are examples only, not substitutes for labels.
- Required fields are validated in code and marked with `required`. The form uses `novalidate` so the custom messages appear in place of the browser's bubbles.
- Error messages name the field and say what to do ("Enter a valid mobile number with 10–13 digits").
- Date field has a `min` attribute, so browsers offer only today or later.
- `autocomplete` is set for name and tel.
- Inputs are 16 px and at least 44 px tall (in the field padding).

## 7. Known gaps

| Gap | Severity | Action |
| --- | --- | --- |
| No real screen-reader testing (NVDA, VoiceOver, TalkBack) | High | Test before launch |
| No keyboard-only walkthrough in a browser | High | Test before launch |
| Hero shader is a moving visual with no text alternative beyond the decorative marking | Low | Decorative by design, announced nowhere |
| Product comparison feature is not built, so no compare-table accessibility to check | — | Build with `<table>` and `scope` attributes when added |
| The hero scroll cue is an anchor styled as a button | Low | Acceptable. It is a link with an `aria-label`. |
| Google Fonts load from a third party | Low | Self-host (see `performance-report.md`) |

## 8. Launch checklist

- [ ] Run axe DevTools on every page type (home, collection, product, legal)
- [ ] Keyboard walkthrough: skip link, nav, explorer tabs, zoom, dialog, enquiry form
- [ ] VoiceOver on iOS and TalkBack on Android: explorer and form
- [ ] Verify reduced-motion in both OS settings
- [ ] Verify 200% text zoom does not clip the nav or the hero
