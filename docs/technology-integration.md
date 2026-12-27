# Technology Integration Specification

Each technology below was reviewed against its official documentation before use. The version pinned here is the one installed (see `package-lock.json`).

## Versions

| Package | Installed | Role | Documentation reviewed |
| --- | --- | --- | --- |
| `three` | 0.169.0 | WebGL scenes | threejs.org/docs, examples/jsm loaders |
| `@types/three` | 0.169.0 | Types | — |
| `gsap` | 3.15.1 | Timelines, ScrollTrigger, quickTo, ticker | gsap.com/docs/v3, ScrollTrigger page |
| `lenis` | 1.3.32 | Smooth scroll | github.com/darkroomengineering/lenis README, `lenis.d.ts` |
| `esbuild` | 0.24.2 | Bundling, code splitting, minify | esbuild.github.io/api |
| `@gltf-transform/core`, `/extensions`, `/functions` | 4.5.1 | Offline GLB optimisation | gltf-transform.dev, README (`NodeIO`, `doc.transform`) |
| `draco3dgltf` | 1.5.9 | Draco encoder/decoder for glTF-Transform | glTF-Transform Draco docs |
| `typescript` | 5.x | Type safety (`strict`, `noUnusedLocals`) | typescriptlang.org/docs |
| `tsx` | 4.x | Runs build scripts | — |
| `@types/node` | 22.x | Build-script types | — |
| `jsdom` (dev) | 25.x | DOM smoke tests only (never shipped) | — |

Package.json note: `lenis` was originally `^1.1.18`; it is now `^1.3.32` to match the docs reviewed.

## 1. Three.js

Integration rules followed:

- **Renderer factory** (`src/three/renderer.ts`): one `WebGLRenderer` per canvas. `setPixelRatio` is capped by device tier (`maxDpr` 2 / 1.5 / 1). CSS size is set through `setSize(w, h, false)`, so the canvas stylesheet controls layout.
- **Colour pipeline**: `outputColorSpace = SRGBColorSpace` (the r152+ API; `outputEncoding` is deprecated and not used). `ACESFilmicToneMapping` at exposure 1.05.
- **Render only when visible**: an `IntersectionObserver` starts and stops the RAF loop. The loop also pauses on `document.hidden`.
- **Context loss**: a `webglcontextlost` listener calls `preventDefault`, stops the loop and removes the `webgl-ready` class, so the CSS fallback shows.
- **Disposal**: `disposeObject()` traverses the scene and disposes geometry, materials and their `map`. Textures held in uniforms are disposed explicitly. `dispose()` calls `renderer.dispose()` and `forceContextLoss()`.
- **Custom shader** (hero): `ShaderMaterial` with `uTime`, `uUnfold`, `uLift`, `uMap`, `uMouse`. Uniforms are updated per frame, never recreated.
- **Textures**: `CanvasTexture` with `RepeatWrapping`, mipmaps, anisotropy 4. No `colorSpace` is set on the ShaderMaterial texture, so sampling stays consistent with the hand-tuned shader output.
- **GLTF loading** (craft): `GLTFLoader` + `DRACOLoader.setDecoderPath('/draco/gltf/')`. `draco.dispose()` runs after the load. The decoder is copied from `three/examples/jsm/libs/draco/gltf` at build time.

Limitations observed:

- Three r169 `ShaderMaterial` does not add tone-mapping or colour-space chunks automatically. The shaders write display-referred values, which is intentional.
- `WebGLRenderer` with `antialias: false` is used on both scenes. Edges are softened by the subtle fabric motion, and MSAA would cost fill rate on mobile.

## 2. glTF-Transform

Verified with the installed 4.5.1 API:

- `NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.encoder', 'draco3d.decoder'})`
- `doc.transform(weld(), dedup(), prune(), resample(), quantize(), draco({ method: 'edgebreaker' }))`
- The Draco extension class is `KHRDracoMeshCompression`. The name `KHRDracoMeshCompressionExtension` does not exist in this version (a build error we hit and fixed).

Result on the sample: 419.9 KB → 36.3 KB (−91.4%). See `3d-asset-pipeline.md`.

Textures: `textureCompress` needs an encoder such as `sharp` (WebP) or KTX2 tooling. The sample has no textures, so this step is omitted. Adding `sharp` would pull in a native binary and is deferred until real photography exists.

## 3. Lenis

Installed API: `new Lenis({ autoRaf, duration, smoothWheel, touchMultiplier, anchors })`, `lenis.raf(time)`, `lenis.on('scroll', cb)`, `lenis.scrollTo(target, { offset, duration })`.

Integration (`src/motion/scroll.ts`):

- `autoRaf: false`. GSAP's ticker owns the clock: `gsap.ticker.add(t => lenis.raf(t * 1000))`. Lenis expects milliseconds, GSAP passes seconds.
- `lenis.on('scroll', ScrollTrigger.update)` keeps triggers in sync with smoothed positions.
- `gsap.ticker.lagSmoothing(0)` prevents time jumps after long frames.
- `anchors: { offset: -72 }` accounts for the fixed nav.
- Reduced motion: Lenis is not constructed. Native scroll is used, and ScrollTrigger falls back to native scroll events.
- Touch: `touchMultiplier: 1.0`, and native momentum is left in place on touch devices by default.

## 4. GSAP and ScrollTrigger

- `gsap.registerPlugin(ScrollTrigger)` runs once in `motion/scroll.ts`, the only module that imports the plugin.
- Timelines (`motion/intro.ts`) use `defaults: { ease }` and absolute position parameters, so the sequence is readable.
- `gsap.quickTo` for pointer parallax. It reuses one tween and avoids allocating a tween per mouse event.
- `ScrollTrigger.create({ scrub })` drives the craft camera and the hero lift. `invalidateOnRefresh` is set so responsive layouts recalculate.
- Autoplay is not used for scroll. Scrubbed values are read in `onUpdate`, not in the render loop.

## 5. esbuild

Configuration (`build/build.ts`):

- Two entries: `src/main.ts → main` and `src/styles/index.css → site`.
- `format: 'esm'`, `splitting: true`, `chunkNames: 'chunks/[name]-[hash]'`. Splitting requires ESM, which is why `main.js` is an ES module.
- Targets: es2020, Chrome 90, Firefox 90, Safari 15.
- Production: minify, no sourcemaps. Development: linked sourcemaps and `ctx.watch()`.
- `metafile` is used to compute the initial load (static imports only, see `performance-report.md`).

Dev server note: esbuild's own `serve` is not used. A small Node static server (`build/build.ts`) serves `dist/` on `0.0.0.0` with directory index and `no-cache` in dev. This keeps the preview origin simple and allows the content generator to run before serving.

## 6. Supporting technologies

- **TypeScript**: `strict`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitOverride`, `isolatedModules`. `npm run typecheck` passes with zero errors.
- **Next.js / React Three Fiber / Drei / Tailwind**: not used, for the reasons in `architecture.md` §3. React Three Fiber would add React to the bundle. Here, the scene code is small enough to be imperative.
- **Web Vitals**: `PerformanceObserver` for LCP, CLS and INP (Event Timing), in `src/lib/perf.ts`. Values are exposed on `window.__FO_PERF__`. Nothing is sent to third parties.

## 7. Dependency hygiene

- No analytics, tag manager, UI kit or animation library beyond GSAP and Lenis.
- Runtime dependencies: `gsap`, `lenis`, `three` (three is loaded only by the 3D chunks).
- Dev-only: esbuild, tsx, typescript, glTF-Transform packages, draco3dgltf, types, jsdom.
