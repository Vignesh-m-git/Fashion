# Asset Generation Plan — Fashion Outfits

Companion to `ASSET_INVENTORY.md`. Describes how every asset is produced, in what order, with which tool, and how it is verified.

## 1. Tooling (verified in this sandbox)

| Need | Tool | Verified |
| --- | --- | --- |
| Photographic and editorial images | `generate_image` (AI image generation) | Yes |
| 3D modelling, cloth simulation, GLB export | Blender 4.2.0 Python module (`bpy`) in a local venv, with system GL/X libraries substituted by local stub libraries (no display, no GPU). glTF export op present. | Loads and exports; see report caveat |
| GLB optimisation | glTF-Transform 4.5.1 (`@gltf-transform/*`) | Yes (`npm run optimize`) |
| Image conversion (AVIF/WebP) | ImageMagick `convert` (AVIF and WebP delegates present), `sharp` 0.33 (WebP) | Yes |
| Texture KTX2/Basis | `toktx` (KTX-Software) | **No.** Not installed, not on the allowed hosts. Textures ship as WebP. |
| Procedural texture maps | Python + Pillow (pip, from PyPI) and Node | Yes |

Allowed network: GitHub, npm, PyPI only. Blender was obtained through PyPI's `bpy` wheel, not from blender.org.

## 2. Art direction for generation

Shared style block appended to every image prompt:

> Premium Indian bridal fashion editorial photography. Warm ivory and deep burgundy palette, champagne gold accents, antique gold Aari embroidery, rich silk and velvet, soft studio key light with warm fill, shallow depth of field, 35–85 mm lens look, natural skin tones, realistic fabric weave. No text, no logos, no watermark, no captions.

Negative intent: no cartoon look, no plastic skin, no extra fingers, no garbled embroidery, no stock-photo smile, no visible AI artefacts.

Demonstration rules:
- Every product image represents a **demonstration concept**. Filenames carry the prefix in the manifest (`category: "demonstration"`) and alt text says "demonstration concept, not a photograph of a product".
- Garments are not claimed to be real inventory, and no price is attached to a generated image.
- Models are generated people. Alt text says so. No real customer is depicted.

## 3. Consistency method

- **Per-design identity**: generate the *front* view first. Subsequent views (back, sleeve, detail) are generated with the front image as a reference (`generate_image` `images` parameter). This keeps colour, neckline and motif identical across views of one design.
- **Collection identity**: all five banners share one prompt skeleton (lighting, palette, lens) and vary only subject and background colour family.
- **3D and photo match**: the hero 3D fabric uses the same burgundy silk value as HER-01. The texture base colour is sampled from the generated photo, so the 3D and the photograph read as one material.

## 4. Generation order (dependency-aware)

| Wave | Assets | Depends on |
| --- | --- | --- |
| W1 | HER-01, HER-02 (hero), HER-06/07/08 (backgrounds), COL-01…05 desktop | — |
| W2 | Product fronts (10) | — (fronts are independent) |
| W3 | Product back, sleeve, detail (30) | Matching front (W2) as reference |
| W4 | CRF-01…09 macros | Palette from W1 |
| W5 | EDT-01…06 editorial | HER-05 and W2 bridal designs for garment match |
| W6 | COL-01…05 mobile, HER-03/04/05 | W1 |
| W7 | MOD-01 … MOD-08 (Blender) | Textures from W1 colour reference |
| W8 | Texture maps (silk, velvet, gold, stones, beads, ivory, textile) | MOD references |
| W9 | Optimisation, AVIF/WebP encoding, manifest, integration | All |
| W10 | QA (visual, 3D, web), reports | All |

## 5. Image pipeline (per asset)

1. Generate master (PNG/JPG) at the nearest supported size, into `build/.raw/images/` (git-ignored).
2. Visual inspection against the checklist (anatomy, text/watermark, garment consistency, artefacts, crop).
3. Crop to the exact aspect ratio (centre or art-directed offset).
4. Resize to each delivered width in the manifest. Never upscale above the master; if the master is smaller than a delivered width, that width is dropped.
5. Encode AVIF (quality ~50, speed 4) and WebP (quality ~78). Keep only encodes that are smaller than the WebP.
6. Write to `public/images/…` with descriptive names, and record size, width, height and hash in `src/data/asset-manifest.ts`.

## 6. 3D pipeline (per model)

Blender runs headless through `bpy` in `build/blender/*.py`. Each script:

1. Clears the scene, sets metric units, Y-up export.
2. Builds geometry (subdivided grids, curves, primitives), UV unwraps, applies materials with PBR node setups matching the texture set.
3. Runs cloth simulation where the asset needs natural folds. The simulation is baked, and selected frames are kept as **shape keys**.
4. Exports GLB with `export_scene.gltf` (`export_morph=True`, `export_apply=False`).
5. `build/optimize-assets.ts` runs glTF-Transform: `weld → dedup → prune → quantize → draco`, with `textureCompress` (WebP) for embedded maps. Each step is checked (see §7).

**Hero unfold (ANM-01)**: MOD-01 has sampled cloth-sim frames as morph targets. GSAP tweens the morph weight of a single target set `0 → 1` so the cloth opens. Loop-free, scrubbable, and it runs on the same render loop as the rest of the scene.

**Show/hide of the 3D**: the hero keeps its static photograph (HER-01) as the first paint. The WebGL canvas fades in only when the GLB has loaded and the context is healthy, so a failed load leaves the photograph in place.

## 7. Verification gates

| Gate | Images | 3D |
| --- | --- | --- |
| G1 Generation defects | Manual visual check: anatomy, hands, text, watermark, garment consistency | Render check in Blender preview frame |
| G2 Format and size | Correct dimensions, AVIF/WebP decode | GLB parses with glTF-Transform `inspect` |
| G3 Optimisation | Size reduction reported; no visible quality loss at delivered width | Materials, UV, morph targets and textures still present after `optimize` (compare `inspect` before and after) |
| G4 Integration | `<img>` loads with HTTP 200, `alt` present, `width/height` set | Three.js loads the GLB; `DRACOLoader` decodes; no console error |
| G5 Responsive | 360, 768, 1280, 1920 widths | Canvas sizing and camera framing on portrait and landscape |
| G6 Fallback | Image shows when WebGL off | Static image shows, canvas hidden |

## 8. Risks and decisions

| Risk | Decision |
| --- | --- |
| Generated embroidery may not match real Aari work | All product images are labelled demonstration concepts. No claim of authentic pattern. Real photographs replace them when supplied. |
| Generated people may look synthetic | Used only for editorial and hero; alt text discloses generated models; can be swapped by the business. |
| Blender in a headless sandbox may be unstable | Scripts are idempotent. If the cloth bake fails, the fallback is a simulated frame set generated with analytic folds, documented as such. |
| KTX2 unavailable | WebP textures; documented as a deviation. |
| Model sizes | Targets: MOD-01 under 600 KB, MOD-02 under 900 KB, MOD-04 under 900 KB; ornaments under 50 KB each. |
