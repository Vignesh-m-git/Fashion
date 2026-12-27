# Deployment and Operations

## What gets deployed

`dist/` is a fully static folder. There is no server runtime, no database and no API. Nothing in the site stores data: the enquiry form hands off to WhatsApp or the clipboard, so no backend exists to deploy.

```
dist/
  index.html, collections/*/index.html, products/*/index.html, privacy/, terms/
  assets/main.js, assets/site.css, assets/chunks/*.js
  models/fabric-drape.glb
  draco/gltf/draco_decoder.{js,wasm}, draco_wasm_wrapper.js, draco_encoder.js
  images/generated/**/*.svg          (sample frames)
  sitemap.xml, robots.txt, favicon.svg
```

## Before the first deployment

1. **Domain**: set `SITE.url` in `src/data/site.ts` to the production origin with no trailing slash.
2. **WhatsApp**: set `SITE.contact.whatsappNumber` to digits only, with country code (for example `919876543210`). Leave it empty if the business has not provided it. The site then uses Instagram.
3. **Catalogue**: replace the placeholder catalogue and photographs, then set `CATALOG_IS_PLACEHOLDER = false`.
4. **Legal**: the business owner reviews the privacy and terms drafts.
5. **Fonts**: optional, but recommended. Self-host and update `layout()` in `build/site.ts`.
6. Run `npm run check`. It must pass: typecheck, build, unit and DOM tests, and static QA.

## Build and run

```bash
npm ci                      # install exact versions from package-lock.json
npm run check               # typecheck + build + tests + static QA
npm run preview             # local production preview on 0.0.0.0:4173
npm run dev                 # dev server on 0.0.0.0:5173 with JS/CSS watch
```

Node 18 or later. Node 22 was used for all verification.

## Hosting

Any static host or CDN works: Netlify, Vercel (static output), Cloudflare Pages, S3 + CloudFront, or nginx.

Recommended settings:

| Path | Cache-Control | Notes |
| --- | --- | --- |
| `/assets/*`, `/draco/*`, `/models/*`, `/images/*` | `public, max-age=31536000, immutable` | Only after adding content hashes to filenames. Until then, use `max-age=300`. |
| `*.html`, `/sitemap.xml`, `/robots.txt` | `public, max-age=300, must-revalidate` | Short TTL so content changes appear quickly |

Serve `.glb` as `model/gltf-binary` and `.wasm` as `application/wasm`. Enable Brotli or gzip for `.js`, `.css`, `.html` and `.glb`.

Set these response headers:

```
Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; worker-src 'self' blob:; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
```

Note: the `'unsafe-inline'` in `style-src` is needed because the markup carries a few inline `style` attributes. Remove them and drop the directive when the layout is moved into CSS. The `blob:` worker entry is for Three.js and Draco. Check the CSP in the browser console on the preview URL before launch.

## CDN

Serve the same origin for HTML and assets. Do not split assets to a separate host unless its cache policy is set correctly. Hashed filenames are not yet emitted, so a purge is required after each deploy if long TTLs are set.

## Release procedure

1. Merge to the main branch with `npm run check` passing in CI.
2. Build with `npm ci && npm run build`.
3. Upload `dist/` to the host, or let the host build from source with the same commands.
4. Purge the CDN for `/*` (or only the HTML paths if assets are hashed).
5. Smoke test on production: home loads, hero text is visible before any JS, explorer switches a design, enquiry validates, product pages 200, `sitemap.xml` lists the production origin, and `robots.txt` points at it.
6. Submit or re-submit the sitemap to search consoles.

## Rollback

`dist/` is reproducible from the Git commit. Two options:

- **Preferred**: redeploy the previous successful build artifact from the host's deploy history (Netlify, Vercel and Cloudflare Pages keep these). This takes seconds and needs no rebuild.
- **From source**: check out the previous commit, run `npm ci && npm run build`, and upload `dist/`.

After a rollback, purge the CDN. Do not edit files directly on the host.

## Monitoring

- The site has no analytics. Add a privacy-respecting analytics tool only after the privacy policy is reviewed.
- Web Vitals are collected in-browser into `window.__FO_PERF__` (LCP, CLS, INP). They are not sent anywhere yet. Wire `observeVitals()` to a beacon endpoint if field data is needed.
- Check the homepage and one product page weekly for broken images and console errors on the production URL.

## Operations checklist for the business

- Update prices by editing the catalogue and redeploying. There is no admin panel.
- Add new designs by adding a `Product` and its photos, then running the build.
- Change the WhatsApp number by editing `SITE.contact.whatsappNumber` and redeploying.
- Do not add a price to structured data until the price is confirmed.
