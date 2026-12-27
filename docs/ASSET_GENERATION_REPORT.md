# Asset generation report

Status date: 2026-12-27. Branch `arena/750ac327-fashion`.

This report separates what was **produced and verified** from what is **not done**. Nothing in the "not done" list has been claimed as complete.

## 1. Totals

| Category | Required (brief) | Produced | Verified | Notes |
|---|---:|---:|---:|---|
| Image masters (generated photographs) | ~73 | 50 unique files generated; 46 encoded | 46 (visual check of each) | Not encoded: made-to-measure back (mirror-disc motifs do not match its front); EDT-01 (neck edge artefact in two attempts) |
| 3D models (GLB) | 5 required + reusable ornaments | 8 GLB | 8 pass `verify-models.ts` | Ornaments: 4 files |
| Texture maps (files) | ~24 | 22 | Loaded in verifier (non-empty) | Normal, base colour, metallic-roughness |
| Animations | 5 | 2 in assets (silk unfold, blouse turntable) | Keyframe counts verified | Animations 02–04 not built |

## 2. Models generated

| Model | Status |
|---|---|
| `silk-fabric.glb` | Built. Morph-target unfold (0→1, 7 keys). Wired into the hero with a shader fallback. |
| `embroidered-fabric.glb` | Built. Wired into the craftsmanship scene (keeps its own materials). |
| `fashion-showroom.glb` | Built and verified. **Not wired** into any scene. |
| `bridal-blouse-display.glb` | Built and verified (turntable rotation). **Not wired** into the product explorer. |
| `ornaments/*.glb` (4) | Built and verified. Reusable; not yet placed in any scene. |

**Method, stated plainly:** Blender's Python module installs from PyPI, but it needs about 15 system libraries (libGL, libXrender and others) that this sandbox cannot install without root. Rendering was never tested. The models are therefore generated procedurally in Node with glTF-Transform's Document API and encoded with sharp. This is a different workflow from the Blender cloth simulation the brief asked for. The silk is a parametric pleat-to-drape morph, not a physics bake.

## 3. Optimisation results

| Step | Result |
|---|---|
| Raw → optimised GLB (weld, dedup, Draco) | 1,645.5 KB → 744.8 KB (−55%) on the first run; final total 744.8 KB |
| `prune()` | **Not used.** It removed valid metallic-roughness texture slots in this glTF-Transform version (verified by probe). Documented in `build/models/optimize-models.ts`. |
| Texture compression | JPEG/PNG only. KTX2 not possible here. |
| Image formats | AVIF + WebP, sized to the masters. No upscaling. |

Verification after optimisation: textures per material match the raw files (blouse 7, showroom 8, gems 2), morph target count preserved (1), both animations preserved, UVs and normals present on every primitive, no NaN values.

## 4. Integration status

| Area | Status |
|---|---|
| Hero (`src/three/heroScene.ts`) | Loads `silk-fabric.glb`; morph weight is driven by the GSAP `unfold` tween. Falls back to the shader plane if the load fails. **Not checked in a browser.** |
| Craftsmanship (`src/three/craftScene.ts`) | Loads `embroidered-fabric.glb` (scaled ×3.3, GLB materials kept). **Not checked in a browser.** |
| Product cards / explorer | Use the manifest for 10 product fronts, 4 back views and 3 detail macros. Pending items keep their labelled SVG sample frame. |
| Showroom, blouse display, ornaments | Built, not wired. |
| Disposal | `disposeObject` now disposes every texture slot, not only `map`. |
| Old sample model | `fabric-drape.glb` and its scripts removed; QA now checks the new GLBs. |

## 5. Quality control

- `npm run check`: typecheck, build, unit and smoke tests, static QA — all pass (9/9 QA checks).
- Model verification: `docs/qa/model-verification-raw.md` and `docs/qa/model-verification-final.md`.
- Image checks: visual inspection of every master. Held-back items are listed above.
- **Not done:** headless-browser checks (none available), WebGL rendering checks, mobile rendering, console-error and memory-leak checks in a real browser, Lighthouse/CWV measurement.

## 6. Remaining placeholders (awaiting authentic photographs or further generation)

Updated after the latest batch: back views now exist for 9 of the 10 catalogue products (made-to-measure-custom pending regeneration). Editorial EDT-03, EDT-05 and EDT-06 are delivered; EDT-01 is still held back.

- Product back view: `made-to-measure-custom` (rejected, needs regeneration).
- Sleeve and detail views for all products (≈30 images planned, none produced).
- Editorial: EDT-01 (bridal back crop) still held back; EDT-02, EDT-03, EDT-04, EDT-05 and EDT-06 delivered.
- Mobile banners (COL mobile crops) and the hero transition sequence: not produced.
- All product imagery is demonstration only. Authentic business photographs are still required before anything is published as real inventory.
- Showroom, blouse display and ornaments: built but not yet placed in pages.
- Animations 02 (embroidery reveal), 03 (product reveal) and 04 (showroom camera sequence): not built.
- Product explorer 3D view: not built.

## 7. File sizes

See `docs/ASSET_CATALOGUE.md` for every path and size.
