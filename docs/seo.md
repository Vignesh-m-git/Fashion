# SEO Implementation

## What is implemented

| Requirement | Implementation | Verified by |
| --- | --- | --- |
| Server-rendered product pages | 10 product pages generated as static HTML with the full name, description, specs, price text and image alt | `build/qa.ts` (18 pages) |
| Unique titles | Pattern: `{Design} \| {Collection} \| Fashion Outfits`. Homepage: `Fashion Outfits — Bridal & Designer Blouses, Aari Embroidery \| Srivilliputhur` | QA check: unique titles |
| Meta descriptions | Unique per page, under 320 characters | QA check: unique descriptions, length |
| Canonical URLs | `<link rel="canonical">` on every page, from `SITE.url` | QA check: presence |
| Open Graph | `og:type`, `site_name`, `title`, `description`, `url`, `image`, `locale en_IN` | Static review |
| Twitter card | `summary_large_image` | Static review |
| Structured data | Organization (site-wide), ItemList (home), CollectionPage + BreadcrumbList (collections), Product + BreadcrumbList (products) | QA check: JSON-LD parses |
| Price in structured data | **Not published.** No `offers` block | QA check: fails if an Offer appears |
| Image alt | Every `<img>` has alt. Sample frames say "sample frame; photograph pending" | QA check: no `<img>` without alt |
| Sitemap | `/sitemap.xml` lists home, 5 collections, 10 products, privacy, terms, with `lastmod` | QA check: presence |
| Robots | `/robots.txt` allows all and points to the sitemap | QA check |
| Semantic HTML | `header`, `nav`, `main`, `section` with `aria-labelledby`, `footer`, one `h1` per page, `h2` for sections, `h3` for designs | Static review |
| Language | `lang="en-IN"` | Static review |
| Crawlable without JS | All text is in the HTML. The noscript notice explains the experience. | Static review |
| No WebGL for crawlers | The 3D canvases are empty elements. Content is never inside a canvas. | Static review |

## Things to set before launch

1. `SITE.url` in `src/data/site.ts` is `https://fashionoutfits.example`. Replace it with the production domain. Canonicals, sitemap, robots and JSON-LD all come from this value.
2. Submit the sitemap to Google Search Console and Bing Webmaster Tools.
3. Confirm the Instagram profile link in the footer and in JSON-LD `sameAs`.
4. Add a Google Business Profile for Keelapatti, Srivilliputhur. This is a manual step outside the codebase.
5. Replace the sample frames with photographs and update the alt text to describe the real piece.

## Local SEO

The location is in Organization JSON-LD (`addressLocality`, `addressRegion`, `addressCountry`, `streetAddress: Keelapatti`) and in the footer. The address is a village locality, so the PostalAddress is approximate. Confirm it with the business before publishing.

## Known limits

- Product pages are not indexable as commerce listings without prices. This is intentional, given that prices are indicative.
- The homepage's `ItemList` lists collections, not products.
- No `hreflang` is needed yet (English only). Add Tamil pages later if the business wants them.
