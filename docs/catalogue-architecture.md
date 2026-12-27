# Product Catalogue Architecture

## Data model (`src/data/catalog.ts`)

```ts
type CollectionId = 'bridal' | 'aari' | 'traditional' | 'designer' | 'custom';
type ViewKind = 'front' | 'back' | 'sleeve' | 'detail';

interface Collection { id; name; tagline; description; accent; countLabel }
interface Product {
  id;            // permanent slug, used in URLs
  name; collectionId; category; summary; description;
  priceFrom?;    // indicative INR starting price, omit = price on enquiry
  customizable; featured?;
  specs: { neck; sleeve; work: string[]; fabric };
}
```

Images are not stored in the catalogue. Each product's images follow a fixed convention, produced by `productImg(id, view)`:

```
/images/generated/products/{id}-{front|back|sleeve|detail}.svg   (placeholder today)
```

When real photographs arrive, change `productImg` to point at the real files (for example `/images/products/{id}/{view}.webp`). This is the only change needed for all pages.

## Current status

- `CATALOG_IS_PLACEHOLDER = true`. Ten designs across five collections, all drafted. A visible notice appears on the homepage explorer, collection pages and product pages.
- Prices: two designs carry indicative starting prices from the brief (₹650 simple Aari, ₹2,500 bridal). Each displays as "Indicative from ₹X · final price confirmed by the atelier".
- Collection counts are qualitative labels ("15+ bridal designs"), not live inventory. Replace them with real counts before launch.

## Replacing the sample catalogue

1. Collect for each design: name, collection, category, a 2–3 sentence description, neck, sleeve, work types, fabric, customisable (yes/no), and the price the atelier confirms (or none).
2. Edit `PRODUCTS` and `COLLECTIONS`. Keep ids stable. If a design is renamed, keep the id and add a redirect when the change goes live.
3. Add photographs: front, back, sleeve and an embroidery detail per design. Use a 4:5 ratio at 1600 px wide, WebP, and at least one image per view. Missing views fall back to the front image.
4. Set `CATALOG_IS_PLACEHOLDER = false`. The sample notice then disappears.
5. Run `npm run check`. The QA script verifies that every product has a page, that every image exists, and that no Offer appears in JSON-LD.

## Price policy

- Prices are indicative and are never presented as confirmed.
- JSON-LD `Product` omits `offers`. Adding it would publish a price that the business has not validated. Add it only after the atelier confirms current pricing, and only for that product.
- Any "from" price must say "indicative" or "from" with the confirmation note beside it.

## Enquiry linkage

Each product's CTA builds a WhatsApp message with the design name and collection (`buildEnquiryMessage`). The homepage form's design dropdown uses the same ids, so `/?design=<id>#enquire` preselects the design. Product pages link to that URL.

## Future extensions (not built)

- Product comparison (brief §4 "Product comparisons"): a compare tray that holds up to three ids in `localStorage`, plus a comparison table built from the existing `specs`. The data model already supports it.
- Filtering by work type and neckline, once there are enough designs to need it.
