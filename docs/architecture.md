# Fashion Outfits — Architecture Specification

Status: implemented v1 (static-first, progressively enhanced). Owner: site engineering.

## 1. Goals (from the brief)

- Premium, cinematic, non-template experience for an Indian bridal and designer blouse atelier.
- Speed first: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, ~200 KB compressed initial JS budget.
- Three.js only where it serves the story (fabric unfold, craftsmanship close-up). Never blocks content.
- Server-rendered product content for SEO; all product information readable without JavaScript or WebGL.
- Honest commerce: indicative prices, enquiry-only checkout, no invented contact details.

## 2. Repository inspection (Phase 1)

| Item | Finding |
| --- | --- |
| Starting state | Empty repository: only `README.md` and one "Initial commit". No framework, no dependencies. |
| Branch | `arena/8aeb6ba9-fashion`, branched from `845ba1526e098f6333155544e28d91b90058712c`. |
| Runtime | Node 22.22.3, npm 10.9.8. |
| Risk: no existing content | Nothing to preserve; all product data is placeholder and flagged (see §8). |
| Risk: no real photography | Product images are labelled SVG sample frames. Business must supply photographs. |
| Risk: no verified catalogue | Design names, specs and fabric descriptions are drafts. `CATALOG_IS_PLACEHOLDER = true`. |
| Risk: no WhatsApp number | Intentionally empty. The enquiry flow falls back to clipboard + Instagram. |
| Risk: no browser in sandbox | Visual, WebGL and Core Web Vitals runtime tests could not be executed here (see `performance-report.md`). |

## 3. Framework decision

**Chosen: plain semantic HTML generated at build time, enhanced by TypeScript ES modules bundled with esbuild.**

Why not Next.js: the brief allows it, but the choices below favour a smaller JS budget and simpler static hosting. A Next.js build would require its own bundler (the brief forbids a second incompatible bundler) and would ship a React runtime (~45 KB gz before app code). Every page here is fully static, so SSR framework features add nothing.

Why not Tailwind/SCSS: the design system is expressed as CSS custom properties (`src/styles/tokens.css`), which keeps tokens runtime-readable and avoids a CSS compiler dependency.

Why esbuild for the app: it is the bundler the brief names. It provides ESM code splitting, so Three.js is loaded only by the scenes that need it.

## 4. System diagram

```
            build time (Node, tsx)                                  browser (static host / CDN)
┌──────────────────────────────────────────┐        ┌──────────────────────────────────────────────┐
│ src/data/site.ts  src/data/catalog.ts    │        │ index.html (SSR content, 8 sections)         │
│        │                                 │        │   <script id="fo-config"> (JSON)             │
│ build/pages.ts ─► build/site.ts ─► HTML  │──────► │ assets/main.js  (~63 KB gz initial JS+CSS)   │
│ build/generate.ts ─► SVG sample frames   │        │   ├─ scroll  (Lenis ↔ GSAP ticker)           │
│        sitemap.xml, robots.txt           │        │   ├─ nav, reveals, explorer, enquiry, intro  │
│ build/make-sample-asset.ts (GLB raw)     │        │   ├─ idle → import(heroScene) [three, lazy]  │
│ build/optimize-assets.ts (glTF-Transform)│──────► │   └─ on-near → import(craftScene) [lazy]     │
│ build/build.ts (esbuild, serve, report)  │        │ models/fabric-drape.glb (Draco, 36 KB)       │
└──────────────────────────────────────────┘        │ draco/gltf/ (decoder, ~190 KB wasm, cached)  │
                                                     └──────────────────────────────────────────────┘
```

## 5. Module layers

| Layer | Path | Responsibility | Depends on |
| --- | --- | --- | --- |
| Data | `src/data/` | Business config and catalogue (single source of truth). | — |
| Libraries | `src/lib/` | Pure helpers: WhatsApp links, capabilities, perf, lazy observers, placeholder SVG. | Data types only |
| Motion | `src/motion/` | Lenis+GSAP clock, intro timeline. | gsap, lenis |
| UI | `src/ui/` | Nav, reveals, explorer, enquiry, config reader. | lib, motion |
| 3D | `src/three/` | Renderer factory, texture, hero scene, craft scene. | three, motion, lib |
| Styles | `src/styles/` | Tokens, base, sections, components. | — |
| Build | `build/` | Generation, asset pipeline, dev/preview/build, QA, tests. | Node, esbuild, glTF-Transform |

Dependency direction is one-way: UI and 3D depend on lib and motion, never the reverse. Data flows from `src/data` into HTML at build time and into `#fo-config` for the client.

## 6. Rendering and loading strategy

1. **First paint**: HTML and CSS only. The hero headline is real text (it is the LCP candidate). No loader screen.
2. **Interactive**: `main.js` (~12 KB raw, ~5 KB gz) plus the scroll chunk (Lenis + ScrollTrigger glue, ~25 KB gz) and the GSAP core chunk (~27 KB gz) initialise scroll, nav, reveals, explorer and the enquiry form.
3. **Idle 3D**: after `requestIdleCallback` (timeout 800 ms), the hero scene loads. On failure, the CSS gradient fallback stays visible.
4. **Near-view 3D**: the craft scene loads when its section is within 300 px. It is skipped on `tier: 'low'` devices.
5. **Reduced motion**: Lenis is not created, the intro jumps to its final state, the hero unfold is instant, and 3D renders a static pose.
6. **No WebGL**: `detectWebGL()` returns false. No scene is imported, and the CSS fallbacks remain.

## 7. Key decisions and invariants

- No invented contact data. `SITE.contact.whatsappNumber` stays `''` until the business supplies it.
- Prices are shown as "Indicative from ₹X · final price confirmed by the atelier". The product JSON-LD omits `Offer`, and QA fails the build if one appears.
- An enquiry is never presented as an order. The copy says so at the form, in the success message and in the Terms draft.
- Sample frames always carry a visible "SAMPLE FRAME" label (`placeholder.ts`). The label is on by default.
- Three.js is never a pure decoration. The hero fabric is the brand's opening metaphor, and the craft scene demonstrates light on woven silk with scroll-scrubbed inspection.
- Every 3D resource is disposed on teardown (geometry, materials, textures, renderer, forced context loss).

## 8. Known gaps (honest status)

| Gap | Impact | Plan |
| --- | --- | --- |
| Product photographs are placeholders | Brief requires real photography | Business supplies images; see `catalogue-architecture.md` |
| Catalogue content is a draft | Names, specs and descriptions are not verified | Replace `src/data/catalog.ts`, then set `CATALOG_IS_PLACEHOLDER=false` |
| Product comparison (brief §4 "Exploring") not built | Feature gap | Planned v1.1 on top of the explorer data model |
| No browser run of WebGL, Lenis or GSAP | Visual and runtime behaviour is unverified | Run `npm run preview` on real devices (see `performance-report.md`) |
| Domain is `fashionoutfits.example` | Canonical URLs and sitemap are wrong until fixed | Set `SITE.url` before launch |
| Legal pages are drafts | Not legal advice | Owner review before launch |
| Google Fonts loaded from a third-party CDN | One extra origin; fonts are not self-hosted | Self-host woff2 for stricter performance |
