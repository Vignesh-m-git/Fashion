# Asset Catalogue

Every asset that currently exists in the repository, its path, and where it is used. Source of truth for IDs: `src/data/asset-manifest.ts`. Planned assets are in `ASSET_INVENTORY.md`.

All product imagery is a **demonstration concept**, not an authentic business product. All people shown are generated models, not customers.

## Delivered images

| Asset ID | Files (AVIF + WebP) | Size | Dimensions | Website usage | Status |
| --- | --- | --- | --- | --- | --- |
| hero-desktop | `public/images/hero/hero-bridal-1280x720.{avif,webp}` | 34 / 57 KB | 1280×720 | Homepage hero photograph (desktop, LCP) | Delivered |
| hero-mobile | `public/images/mobile/hero-bridal-720x1280.{avif,webp}` | 48 / 82 KB | 720×1280 | Homepage hero photograph (below 721 px, LCP) | Delivered |
| silk-flow | `public/images/hero/silk-flow-burgundy-1280x720.{avif,webp}` | 31 / 72 KB | 1280×720 | Available for story transition; not yet placed | Delivered, unused |
| aari-macro | `public/images/hero/aari-gold-macro-1280x720.{avif,webp}` | 74 / 126 KB | 1280×720 | Available for craft section; not yet placed | Delivered, unused |
| editorial-bride-back | `public/images/editorial/bride-burgundy-blouse-912x1136.{avif,webp}` | 52 / 85 KB | 912×1136 | Homepage story figure | Delivered |
| bg-luxury-textile | `public/images/backgrounds/luxury-textile-1280x720.{avif,webp}` | 22 / 74 KB | 1280×720 | Available background; not yet placed | Delivered, unused |
| bg-burgundy-cinematic | `public/images/backgrounds/burgundy-cinematic-1280x720.{avif,webp}` | 2 / 9 KB | 1280×720 | Available background; not yet placed | Delivered, unused |
| bg-ivory-paper | `public/images/backgrounds/ivory-paper-1280x720.{avif,webp}` | 21 / 63 KB | 1280×720 | Homepage enquiry section background (CSS) | Delivered |
| collection-bridal | `public/images/collections/bridal-1280x800.{avif,webp}` | 49 / 77 KB | 1280×800 | Homepage collection card and `/collections/bridal/` figure | Delivered |
| collection-aari | `public/images/collections/aari-1280x800.{avif,webp}` | 82 / 158 KB | 1280×800 | Homepage collection card and `/collections/aari/` figure | Delivered |

Total delivered: 20 files, 1.19 MB.

## Still placeholders (labelled SVG sample frames)

| Asset ID | Current file | Used by | Pending |
| --- | --- | --- | --- |
| collection-traditional | `/images/generated/collections/traditional.svg` | Traditional collection card and page | Banner image |
| collection-designer | `/images/generated/collections/designer.svg` | Designer collection card and page | Banner image |
| collection-custom | `/images/generated/collections/custom.svg` | Custom collection card and page | Banner image |
| Product views (10 designs × front/back/sleeve/detail) | `/images/generated/products/{id}-{view}.svg` | Product explorer, product pages, product cards | 40 demonstration images |
| Craft detail frames (3) | `/images/generated/craft/detail-*.svg` | Craftsmanship section | Macro photographs |
| Bridal editorial tiles (4) | `/images/generated/products/*.svg` | Bridal section | Editorial images |

## Models and textures

None delivered yet. `public/models/fabric-drape.glb` (the abstract grid from the first pass) is still the craft-scene model until the planned models replace it.

## Animations

None delivered yet. The hero still uses its procedural shader. Planned animations (fabric unfold, embroidery reveal, product reveal, showroom sequence, product rotation) are listed in `ASSET_INVENTORY.md` §2.8.
