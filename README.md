# Fashion Outfits — website

Cinematic, performance-first website for **Fashion Outfits**, a bridal and designer blouse atelier in Keelapatti, Srivilliputhur, Tamil Nadu.

Stack: plain semantic HTML generated at build time, TypeScript modules bundled with **esbuild**, **Three.js** (lazy-loaded scenes), **GSAP + ScrollTrigger**, **Lenis**, and **glTF-Transform** for 3D asset optimisation.

## Quick start

```bash
npm ci
npm run check      # typecheck, build, unit + DOM tests, static QA
npm run dev        # http://0.0.0.0:5173
npm run preview    # production build on http://0.0.0.0:4173
```

Requires Node 18+ (Node 22 used for verification).

## Scripts

| Script | What it does |
| --- | --- |
| `npm run build` | Generate HTML and SVG sample frames, bundle JS and CSS, copy assets, print bundle report |
| `npm run dev` | Build, then serve `dist/` with JS/CSS watch |
| `npm run preview` | Serve `dist/` on port 4173 |
| `npm run make-sample` | Create the raw sample GLB (`build/.raw/`) |
| `npm run optimize` | glTF-Transform optimisation to `public/models/fabric-drape.glb` |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Unit tests and jsdom DOM smoke tests (run after `build`) |
| `npm run qa` | Static QA over `dist/`, writes `docs/qa/static-qa-report.md` |
| `npm run check` | All of the above in order |

## Before launch

Read `docs/deployment.md` → "Before the first deployment". The short version:

1. Set the production domain in `src/data/site.ts` (`SITE.url`).
2. Set `SITE.contact.whatsappNumber` (digits, with country code). It is intentionally empty. Until then, enquiries fall back to Instagram.
3. Replace the placeholder catalogue and photographs. See `docs/catalogue-architecture.md`.
4. Have the business owner review the privacy and terms drafts.
5. Test on real devices and run Lighthouse. See `docs/performance-report.md` and `docs/accessibility-report.md`.

## Documentation

| Document | Contents |
| --- | --- |
| `docs/architecture.md` | Repository inspection, framework decision, system diagram, loading strategy, known gaps |
| `docs/technology-integration.md` | Versions, documentation reviewed, integration rules for Three.js, glTF-Transform, Lenis, GSAP, esbuild |
| `docs/design-system.md` | Colour (with contrast ratios), type scale, spacing, motion standards, components |
| `docs/page-and-component-architecture.md` | Routes, homepage sections, component contracts, explorer DOM contract |
| `docs/threejs-scene-architecture.md` | Hero and craft scenes, renderer lifecycle, disposal, tiers, shaders |
| `docs/gsap-animation-spec.md` | Timelines, scroll integration, motion budget, reduced motion |
| `docs/3d-asset-pipeline.md` | make-sample → optimise → deliver, measured compression (−91%), adding real models |
| `docs/catalogue-architecture.md` | Data model, placeholder status, price policy, replacing the catalogue |
| `docs/responsive.md` | Breakpoints, mobile design, low-power behaviour |
| `docs/seo.md` | Metadata, structured data, sitemap, robots, what to set before launch |
| `docs/performance-report.md` | Measured bundle budget (62.9 KB gz initial), what was not measured, actions |
| `docs/accessibility-report.md` | Measured contrast, keyboard and screen-reader review, known gaps, checklist |
| `docs/deployment.md` | Hosting, headers, cache policy, release and rollback procedure |
| `docs/qa/static-qa-report.md` | Latest generated static QA results |

## Project layout

```
build/          generation, asset pipeline, build/dev/preview server, QA and tests
src/data/       site config and catalogue (single source of business data)
src/lib/        pure helpers: WhatsApp links, capabilities, perf, lazy observers, placeholder SVG
src/motion/     Lenis ↔ GSAP clock, intro timeline
src/three/      renderer factory, textures, hero scene, craft scene
src/ui/         nav, reveals, product explorer, enquiry form, config reader
src/styles/     design tokens, base, sections, components
public/         static files copied to dist (GLB model, favicon)
docs/           specifications and reports
```

## Principles

- No invented business data: no phone number, email, prices presented as confirmed, or delivery promises.
- Product imagery is real photography once supplied. Until then it is clearly labelled as sample frames.
- Three.js is used only where it supports the story. Content never waits for WebGL.
- Enquiries are enquiries, not orders.
