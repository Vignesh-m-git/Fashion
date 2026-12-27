# Asset Inventory — Fashion Outfits

Audit of the repository at the start of the asset phase, and the list of every asset required to replace each placeholder.

## 1. Audit findings (state before this phase)

| # | Finding | Where | Status |
| --- | --- | --- | --- |
| A1 | All product images are generated SVG "sample frames" | `build/site.ts` → `productImg()` → `/images/generated/products/*.svg` | Placeholder |
| A2 | Collection covers are generated SVG sample frames | `build/site.ts` → `collectionImg()` | Placeholder |
| A3 | Craft detail frames are generated SVG sample frames | `build/site.ts` → `craftImg()`; `build/pages.ts` renderIndex (3 figures) | Placeholder |
| A4 | Story figure, bridal editorial tiles use Kanchi/Royal SVG frames | `build/pages.ts` (story, bridal) | Placeholder |
| A5 | Hero has no photograph; CSS gradient fallback only | `src/styles/sections.css` `.hero__fallback`; `build/pages.ts` hero | Placeholder (gradient block) |
| A6 | Hero 3D is a procedural ShaderMaterial plane, not a model | `src/three/heroScene.ts` | Needs model integration |
| A7 | Craft 3D loads `fabric-drape.glb`, an abstract grid stand-in | `src/three/craftScene.ts`, `src/main.ts` | Needs replacement |
| A8 | Silk texture is a procedural canvas texture | `src/three/textures.ts` | Needs real PBR maps |
| A9 | Product gallery "zoom" and full-screen show the same SVG at a different size | `src/ui/explorer.ts` | Needs real views |
| A10 | Hard-coded image paths scattered across build templates | `build/site.ts`, `build/pages.ts`, `build/generate.ts` | Needs manifest |
| A11 | Editorial tiles have no fixed aspect ratio in HTML (image inset absolute) | `build/pages.ts` | Needs `width/height` + responsive `srcset` |
| A12 | No responsive image sizes; no AVIF/WebP; no `fetchpriority` on LCP | all pages | Needs `<picture>` with AVIF/WebP |

Conclusion: 0 real raster images and 0 real textures exist in the repository. 41 SVG sample frames are used as placeholders.

## 2. Asset register

Priority: **P0** = above the fold / LCP or blocks a section; **P1** = visible section content; **P2** = enhancement.

Format key: `AVIF+WebP` = encoded to both, JPG/PNG source kept outside git. GLB = Draco/quantized glTF. `dims` are the delivered maximum size.

### 2.1 Hero and backgrounds (section 01 and surrounds)

| Asset ID | Name | Section | Format | Dims | Aspect | 2D/3D | Target path | Priority | Integration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| HER-01 | Bridal hero, desktop | 01 Hero | AVIF+WebP | 1920×1080 | 16:9 | 2D | `public/images/hero/hero-bridal-1920.{avif,webp}` (+ 1280, 960 widths) | P0 | `<picture>` in `.hero` (fetchpriority=high) |
| HER-02 | Bridal hero, mobile | 01 Hero | AVIF+WebP | 1080×1920 | 9:16 | 2D | `public/images/mobile/hero-bridal-1080x1920.{avif,webp}` | P0 | `<source media="(max-width:720px)">` |
| HER-03 | Burgundy silk flowing composition | 01 Hero / story transition | AVIF+WebP | 1920×1080 | 16:9 | 2D | `public/images/hero/silk-flow-burgundy-1920.{avif,webp}` | P1 | Section divider under hero |
| HER-04 | Gold Aari macro | 01 Hero / craft | AVIF+WebP | 1920×1080 | 16:9 | 2D | `public/images/hero/aari-gold-macro-1920.{avif,webp}` | P1 | Marquee band background |
| HER-05 | Bridal blouse editorial | 01 Hero / bridal | AVIF+WebP | 1600×2000 | 4:5 | 2D | `public/images/hero/bridal-blouse-editorial-1600.{avif,webp}` | P1 | Story figure |
| HER-06 | Luxury textile background | Section surrounds | AVIF+WebP | 1920×1080 | 16:9 | 2D | `public/images/backgrounds/luxury-textile-1920.{avif,webp}` | P2 | Enquiry section background (low opacity) |
| HER-07 | Cinematic dark burgundy background | Craft / footer | AVIF+WebP | 1920×1080 | 16:9 | 2D | `public/images/backgrounds/burgundy-cinematic-1920.{avif,webp}` | P2 | Craft section background |
| HER-08 | Premium ivory background | Story / enquiry | AVIF+WebP | 1920×1080 | 16:9 | 2D | `public/images/backgrounds/ivory-paper-1920.{avif,webp}` | P2 | Page background texture |
| HER-09 | Hero transition image sequence | 01 Hero | — | — | — | — | — | — | **Not produced.** The 3D fabric unfold (MOD-01 morph animation) replaces it. Documented in ASSET_GENERATION_PLAN §6. |

### 2.2 Collection banners (section 03 and collection pages)

| Asset ID | Name | Dims desktop | Dims mobile | Aspect | Target path | Priority |
| --- | --- | --- | --- | --- | --- | --- |
| COL-01 | Bridal Collection | 1600×1000 | 800×1000 | 16:10 / 4:5 | `public/images/collections/bridal-{1600,800}` | P0 |
| COL-02 | Aari Collection | 1600×1000 | 800×1000 | 16:10 / 4:5 | `public/images/collections/aari-…` | P1 |
| COL-03 | Traditional Collection | 1600×1000 | 800×1000 | 16:10 / 4:5 | `public/images/collections/traditional-…` | P1 |
| COL-04 | Designer Blouses | 1600×1000 | 800×1000 | 16:10 / 4:5 | `public/images/collections/designer-…` | P1 |
| COL-05 | Custom Bridal Designs | 1600×1000 | 800×1000 | 16:10 / 4:5 | `public/images/collections/custom-…` | P1 |

### 2.3 Product demonstration catalogue (section 04 and product pages)

Ten designs (from `src/data/catalog.ts`) × four explorer views = **40 images**. Each design is labelled a *demonstration concept*. Each image is 1000×1250 (4:5), delivered at 1000 and 600 wide, AVIF + WebP.

| Category folder | Designs (asset id prefix) |
| --- | --- |
| `products/bridal/` | royal-maghizham-bridal, kanchi-mahal-bridal |
| `products/aari/` | malli-aari, mayil-aari |
| `products/traditional/` | temple-thread-traditional, kundan-langas-traditional |
| `products/designer/` | sculpted-arc-designer, ribbon-line-designer |
| `products/custom/` | made-to-measure-custom, heritage-recreate-custom |

Views: `front`, `back`, `sleeve`, `detail`. Path: `public/images/products/{category}/{id}-{view}-{1000|600}.{avif,webp}`.

Priority: P0 for the four featured designs on the homepage explorer; P1 for the rest.

The optional fifth "editorial view" from the brief is covered by the editorial section (section 2.5), not duplicated per product.

### 2.4 Craftsmanship macros (section 05)

| Asset ID | Subject | Dims | Aspect | Target path | Priority |
| --- | --- | --- | --- | --- | --- |
| CRF-01 | Aari needle and silk thread | 1600×1600 | 1:1 | `public/images/craftsmanship/aari-needle-thread-1600` | P1 |
| CRF-02 | Gold zari work | 1600×1600 | 1:1 | `…/zari-gold-1600` | P1 |
| CRF-03 | Purple decorative stones | 1600×1600 | 1:1 | `…/stones-purple-1600` | P1 |
| CRF-04 | Green decorative stones | 1600×1600 | 1:1 | `…/stones-green-1600` | P1 |
| CRF-05 | Decorative beadwork | 1600×1600 | 1:1 | `…/beadwork-1600` | P1 |
| CRF-06 | Silk fabric texture | 1600×1600 | 1:1 | `…/silk-texture-1600` | P1 |
| CRF-07 | Intricate neckline work | 1600×1600 | 1:1 | `…/neckline-1600` | P1 |
| CRF-08 | Sleeve embroidery | 1600×1600 | 1:1 | `…/sleeve-embroidery-1600` | P1 |
| CRF-09 | Handmade craftsmanship (hands at work) | 1600×1600 | 1:1 | `…/handwork-1600` | P1 |

Path root: `public/images/craftsmanship/`.

### 2.5 Bridal editorial (section 06)

| Asset ID | Subject | Dims | Aspect | Target path | Priority |
| --- | --- | --- | --- | --- | --- |
| EDT-01 | Bride in burgundy embroidered blouse | 1200×1500 | 4:5 | `public/images/editorial/bride-burgundy-blouse-1200` | P0 |
| EDT-02 | Bridal portrait, blouse back design | 1200×1500 | 4:5 | `…/bride-back-design-1200` | P1 |
| EDT-03 | Bridal portrait, neckline | 1200×1500 | 4:5 | `…/bride-neckline-1200` | P1 |
| EDT-04 | Bridal sleeve detail | 1200×1500 | 4:5 | `…/bride-sleeve-detail-1200` | P1 |
| EDT-05 | Traditional bridal still-life composition | 1200×1500 | 4:5 | `…/bridal-still-life-1200` | P1 |
| EDT-06 | Editorial bridal campaign frame | 1600×1000 | 16:10 | `…/campaign-frame-1600` | P1 |

Root: `public/images/editorial/`. Subjects are AI-generated models, not customers.

### 2.6 3D models (GLB)

| Asset ID | File | Purpose | Section | Source | Priority |
| --- | --- | --- | --- | --- | --- |
| MOD-01 | `public/models/silk-fabric.glb` | Burgundy silk, unfold morph animation | 01 Hero | Blender cloth sim → glTF morph targets | P0 |
| MOD-02 | `public/models/embroidered-fabric.glb` | Silk base with gold embroidery, stones, beads | 05 Craft | Blender procedural mesh + PBR maps | P1 |
| MOD-03 | `public/models/fashion-showroom.glb` | Minimal showroom with plinths | 03/04 product reveal | Blender modelling | P2 |
| MOD-04 | `public/models/bridal-blouse-display.glb` | Blouse on abstract display form, front/back | 04 Product explorer | Blender cloth on display form | P1 |
| MOD-05 | `public/models/ornaments/gold-motif.glb` | Gold embroidery ornament | reusable | Blender curve → mesh | P2 |
| MOD-06 | `public/models/ornaments/bead.glb` | Transparent bead | reusable | Blender sphere + glass | P2 |
| MOD-07 | `public/models/ornaments/stone-purple.glb` | Faceted purple stone | reusable | Blender icosphere + gem | P2 |
| MOD-08 | `public/models/ornaments/stone-green.glb` | Faceted green stone | reusable | Blender icosphere + gem | P2 |

### 2.7 Textures (PBR, under `public/textures/`)

Each material ships base colour, normal, roughness (metallic where relevant, ambient occlusion where useful). Format: WebP for colour and AO (sRGB); WebP for normal and roughness (linear). KTX2 is not used: `toktx` (KTX-Software) is not available in this environment (see report).

| Material | Folder | Maps | Size |
| --- | --- | --- | --- |
| Burgundy silk | `silk/` | basecolor, normal, roughness | 1024² |
| Maroon velvet | `fabrics/` | basecolor, normal, roughness | 1024² |
| Champagne gold embroidery | `embroidery/` | basecolor, normal, roughness, metallic | 1024² |
| Antique gold zari | `gold/` | basecolor, normal, roughness, metallic | 1024² |
| Purple stones | `stones/` | basecolor, roughness | 512² |
| Green stones | `stones/` | basecolor, roughness | 512² |
| Transparent beads | `stones/` | basecolor, roughness | 512² |
| Ivory fabric | `fabrics/` | basecolor, normal, roughness | 1024² |
| Traditional textile | `fabrics/` | basecolor, normal, roughness, ao | 1024² |

### 2.8 Animations

| Asset ID | Name | Implementation | Target |
| --- | --- | --- | --- |
| ANM-01 | Fabric unfolding | GSAP timeline drives morph-target weights of MOD-01 | `src/three/heroScene.ts`, `src/motion/heroTimeline.ts` |
| ANM-02 | Embroidery reveal | GSAP timeline scrubs camera toward MOD-02 | `src/three/craftScene.ts` |
| ANM-03 | Product reveal | GSAP timeline: camera + light intensity on MOD-04 | product explorer |
| ANM-04 | Showroom camera sequence | GSAP timeline keyframes through MOD-03 | showroom section (optional, P2) |
| ANM-05 | Product rotation | Pointer/touch drag, `OrbitControls`-free custom rotation | MOD-04 viewer |
| — | Timeline data | `public/animations/sequences/*.json` | shared keyframes |

## 3. Totals

| Category | Count |
| --- | --- |
| Hero and background images | 8 (HER-09 not produced) |
| Collection banners | 10 (5 desktop + 5 mobile) |
| Product demonstration images | 40 |
| Craftsmanship macros | 9 |
| Editorial images | 6 |
| 3D models (GLB) | 8 |
| Texture materials | 9 materials, ~24 map files |
| Animations | 5 |
| **Image files total (source masters, before size variants)** | 73 |
