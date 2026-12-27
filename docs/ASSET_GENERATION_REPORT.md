# Asset Generation Report — status after this pass

Status: **IN PROGRESS. Not complete.** This pass finished the audit, the planning documents, the image encoding pipeline, the asset manifest, and the first set of generated images. Most required assets remain. This report states the counts exactly. It does not claim completion.

## Why the pass is incomplete

The image generator allows **10 calls per turn**. The first 10 calls succeeded. The remaining 25 calls in the same batch (the other product fronts, collection banners and backgrounds) were rejected with the limit error and were not retried in this turn. Remaining work continues in the next pass.

3D modelling has not started. Blender's Python module (`bpy` 4.2.0) loads in this sandbox after local stub libraries were substituted for missing system X/GL libraries. No cloth simulation, GLB export or model has been produced or verified yet.

## 1. Totals

| Category | Required (inventory) | Generated and delivered | Remaining |
| --- | --- | --- | --- |
| Hero and background images | 8 (HER-09 not planned) | 7 (HER-01, 02, 03, 04, 06, 07, 08) | 1 (HER-05, bridal blouse editorial, see §5) |
| Collection banners, desktop | 5 | 2 | 3 |
| Collection banners, mobile variants | 5 | 0 | 5 |
| Product demonstration images (10 designs × 4 views) | 40 | 0 (10 fronts were attempted, all rejected at the limit) | 40 |
| Craftsmanship macros | 9 | 0 | 9 |
| Editorial images | 6 | 1 (back-view bride; used as EDT-02) | 5 |
| 3D models (GLB) | 8 | 0 | 8 |
| Texture materials (PBR sets) | 9 materials | 0 | 9 |
| Animations | 5 | 0 (planned in code, not built) | 5 |

Image files delivered now: **20 files (10 images × AVIF + WebP), 1.19 MB total.**

## 2. Models and textures

- Models generated: **0 of 8.**
- Textures generated: **0 of 9 materials.** No `public/textures/` files exist yet.
- KTX2/Basis: not used. `toktx` (KTX-Software) is not installed and is not reachable from the allowed hosts. Textures will ship as WebP.

## 3. Placeholders

**Replaced with real generated files**
- Hero: the CSS gradient is now a layer behind a real photograph. The photograph is the LCP candidate (`fetchpriority="high"`, eager, AVIF + WebP, portrait source below 721 px and landscape above).
- Story figure: the Kanchi Mahal SVG is replaced by the bridal back-view photograph (captioned "Demonstration model · generated image").
- Collection cards and collection page figures: Bridal and Aari use real files.
- Enquiry section background: ivory paper texture.

**Still placeholders (labelled SVG sample frames, pending generation)**
- 40 product explorer views and every product card image.
- Collections: Traditional, Designer, Custom banners.
- Craftsmanship detail frames (3 figures) and the craft section's still image.
- Bridal editorial tiles (4).
- Story and hero image for the remaining sections where noted in `ASSET_CATALOGUE.md`.

Every placeholder still has a valid reference and a labelled "sample frame" alt text. No broken asset references remain (QA: all internal and `srcset` references resolve).

## 4. Asset file sizes (delivered)

| File group | Largest file | Total |
| --- | --- | --- |
| Hero (desktop AVIF/WebP, 1280×720) | 126 KB (aari macro WebP) | 0.36 MB |
| Mobile hero (720×1280) | 81 KB WebP | 0.13 MB |
| Editorial (912×1136) | 85 KB WebP | 0.14 MB |
| Backgrounds (1280×720) | 74 KB WebP | 0.17 MB |
| Collections (1280×800) | 158 KB WebP (aari) | 0.36 MB |

Compression: AVIF is 40–60% smaller than WebP at matching dimensions for these images. The `burgundy-cinematic` background is flat, so it compresses to 1.7 KB AVIF.

## 5. Dimensions: a gap against the brief

The brief asks for hero images at 1920×1080 (desktop) and 1080×1920 (mobile). The generator returned **1280×720 and 720×1280** masters. These were not upscaled, because upscaling adds no real detail. The delivered files keep master size. Re-generating at the higher resolution, or running an approved upscaler, is a follow-up item. The same applies to the editorial master (912×1136 instead of 1200×1500).

## 6. Optimisation

- Images: AVIF (quality 50, speed 4) and WebP (quality 80, method 6). Metadata stripped. No upscaling.
- Responsive `srcset`: not yet. Each delivered image is a single size. Multi-width variants (for example 640/960/1280) are a follow-up.
- Lazy loading: non-hero images use `loading="lazy"`. The hero uses eager loading and `fetchpriority="high"`.

## 7. Integration status

| Component | Status |
| --- | --- |
| Hero (`build/pages.ts` `heroPicture`) | Integrated (desktop/mobile `<picture>`) |
| Story figure | Integrated |
| Collection cards and collection pages (Bridal, Aari) | Integrated; other three use manifest fallback |
| Enquiry background | Integrated (CSS) |
| Product explorer | Not yet (still SVG) |
| Craft section (3D scene + detail frames) | Not yet. The scene still loads `fabric-drape.glb`, the abstract stand-in |
| Hero 3D (`heroScene.ts`) | Not yet. Still the procedural ShaderMaterial plane |
| Asset manifest (`src/data/asset-manifest.ts`) | Created. Covers the 10 delivered images and the pending collection banners. Other assets to be added as they are produced |

Verification performed: type check passes; build passes (initial JS+CSS 63.0 KB gzip, under the 200 KB budget); QA 9/9 passes including `srcset` references; unit and DOM tests 9/9 pass; AVIF served as `image/avif` after a MIME fix; HTML markup contains 4 `<picture>` elements.

Not performed: visual check of the rendered page in a browser (none available); mobile device check; Core Web Vitals measurement; 3D rendering check.

## 8. Visual QA (generated images)

Checked by inspection of the masters:

| Image | Result |
| --- | --- |
| Hero desktop (bride, burgundy blouse, burgundy silk) | Pass: no text, watermark or visible artefacts; garment consistent; hair and hands look natural. Left side negative space available for copy. |
| Editorial bride, back view | Pass: embroidery consistent with the blouse; back design clear; hands and anatomy correct. |
| Aari collection banner (embroidered blouse, thread spool, hoop) | Pass: Aari trail embroidery is consistent along the neckline and sleeve; no stray text. Generated: depicts a demonstration design, not a customer product. |

The remaining masters were not inspected in this pass. Visual QA of them is part of the next pass.

## 9. Next steps (in order)

1. Generate the 25 remaining images from the rejected batch, then the 40 product views (fronts first, then back, sleeve and detail using the front as the reference image for consistency), the 9 craft macros, the 5 editorial images, and the 5 mobile banners. Each pass is capped at 10 generations.
2. Build the 8 GLB models in Blender (cloth-simulated silk, embroidered fabric, showroom, blouse display, four ornaments) and run glTF-Transform inspect/optimize with before/after checks.
3. Author the 9 PBR texture sets as WebP.
4. Switch the hero 3D to `silk-fabric.glb` with GSAP-driven morph weights, and the craft section to `embroidered-fabric.glb`.
5. Re-run `npm run check`, then do a browser-based visual and mobile check.
