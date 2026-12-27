# Performance Report

Status: **partial**. Bundle budgets and static delivery were measured. Core Web Vitals, FPS and real-device tests were **not** run because this sandbox has no browser and no mobile devices. Every target below is marked MEASURED, ESTIMATED or NOT RUN.

## 1. JavaScript and CSS budget (MEASURED)

Source: `build/.gen/bundle-report.json`, produced by `npm run build` from esbuild's metafile. "Initial" means reachable from `main.js` through static imports only.

| File (role) | Raw KB | Gzip KB | Kind |
| --- | --- | --- | --- |
| `assets/main.js` (app entry, UI modules) | 11.9 | 4.8 | initial |
| Scroll chunk (Lenis + ScrollTrigger glue from `motion/scroll.ts`) | 68.5 | 24.7 | initial |
| GSAP core chunk (gsap + ScrollTrigger plugin) | 69.9 | 27.5 | initial |
| `assets/site.css` | 25.7 | 5.9 | initial |
| **Initial total** | | **62.9** | budget 200 |
| `assets/chunks/heroScene-*.js` | 3.2 | 1.6 | lazy (idle) |
| `assets/chunks/craftScene-*.js` | 51.7 | 16.0 | lazy (near view) |
| three.js core chunk (shared by both scenes) | 504.6 | 128.3 | lazy (idle / near view) |

Result: **62.9 KB gzip initial (JS 57.0 KB), 31% of the 200 KB budget.** The three.js bundle is the largest single cost, and it is never on the initial path.

Note on chunk names: hashed filenames change between builds. Use `build/.gen/bundle-report.json` (generated on every build) rather than filenames when comparing.

## 2. Asset sizes (MEASURED)

| Asset | Size | Notes |
| --- | --- | --- |
| `index.html` | 54.3 KB raw | Includes all 8 sections and the embedded config |
| Product page (typical) | 19–27 KB raw | |
| `site.css` | 25.7 KB raw / 5.9 KB gz | |
| `fabric-drape.glb` | 36.3 KB (from 419.9 KB) | Draco, −91.4% |
| `draco_decoder.wasm` | 192 KB | Only fetched when the craft scene loads |
| Product placeholder SVG | ~5.8 KB each | Replace with WebP photos (≈ 80–150 KB each target) |

Images: the homepage's images are SVG sample frames and lazy-load below the fold. The LCP candidate is the hero H1, which is text, so image optimisation does not affect LCP today. Once real photos are used as the LCP image, serve WebP at 1600 px with `fetchpriority="high"`.

## 3. Static QA (MEASURED)

`npm run qa` checks 18 pages, all internal links and asset references, alt text, title and description uniqueness, JSON-LD validity, and the price-as-offer rule. Result: 9/9 checks pass. Details in `docs/qa/static-qa-report.md`.

## 4. Core Web Vitals (NOT RUN)

Targets from the brief: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.

Design reasons to expect the targets are reachable (ESTIMATED, not proven):

- **LCP**: the hero H1 is server-rendered text with no image, no font-blocking JS, and no waiting for WebGL. The remaining risk is the Google Fonts request, which is render-blocking CSS. Fonts use `display=swap`.
- **INP**: the only listeners on the main thread at load are nav, reveals and the explorer. The Three.js bundle is parsed only after `requestIdleCallback`, which can still land during an interaction. A long task during the hero mount is the most likely INP risk. Mitigation: mount after the first interaction when the tier is low.
- **CLS**: all image boxes have `width`/`height` attributes and fixed aspect ratios. The hero canvas is absolutely positioned. The fallback has the same box size. The main risk is the font swap, which can shift the headline by a few pixels. Mitigation: self-host fonts with metric overrides.

Required before launch: run Lighthouse (mobile, throttled) and WebPageTest on the production URL, and record LCP, INP and CLS p75 from field data (CrUX) once traffic exists.

## 5. Frame rate (NOT RUN)

- Desktop target 60 FPS: the hero draws one 128 × 77 plane with a simple shader. Expected cost is low, but it is unmeasured.
- Mobile target 30–60 FPS: the adaptive sampler drops render scale to 70% under 45 FPS for 2 s. Adaptive behaviour is implemented but unverified.
- The hero RAF loop runs only while visible, so off-screen cost is zero.

## 6. Memory (NOT RUN)

Disposal paths are implemented (see `threejs-scene-architecture.md`). A leak check needs a heap snapshot after repeated navigation and scene mount/unmount. Not done in this sandbox.

## 7. Real-device testing (NOT RUN, launch blocker)

The brief requires testing on real mobile devices. Test matrix to run before launch:

| Device class | Example | What to check |
| --- | --- | --- |
| Low-end Android (2 GB RAM) | Any Android Go-class device | Hero falls back or runs at low tier, nav and explorer usable, no jank on scroll |
| Mid Android | 4 GB RAM, Chrome | Hero runs at maxDpr 1.5, craft scene loads, FPS ≥ 30 |
| iPhone (Safari 15+) | iOS current and one major version back | WebGL present, DRACOLoader works, no 100vh overflow in hero |
| Desktop Chrome, Firefox, Safari | Current | 60 FPS hero, craft scrub smooth, no console errors |
| Throttled 4G | DevTools "Slow 4G" | LCP under 2.5 s on the homepage |

## 8. Actions

1. Run Lighthouse mobile on the preview URL and attach the report here.
2. Self-host Manrope and Cormorant (woff2, `font-display: swap`, metric-adjusted fallback).
3. Add `fetchpriority="high"` to the first real product photograph when it becomes the LCP image.
4. Verify the craft scene GLB and Draco decoder load on iOS Safari.
5. Consider `requestIdleCallback` with a 1.5 s timeout for the hero on the low tier.
