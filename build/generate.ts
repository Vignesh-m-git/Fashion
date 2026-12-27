/**
 * Static site generator: HTML pages, sitemap, robots.txt, and clearly-labelled
 * SVG sample frames. Writes into the output directory (default: dist/).
 *
 * Run directly:  npm run generate
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { SITE } from '../src/data/site';
import { COLLECTIONS, PRODUCTS } from '../src/data/catalog';
import { placeholderSVG, type PlaceholderKind } from '../src/lib/placeholder';
import { collectionImg, craftImg, productImg, productUrl, collectionUrl, VIEWS } from './site';
import { renderCollection, renderIndex, renderLegal, renderProduct } from './pages';

const ROOT = resolve(import.meta.dirname, '..');

function write(outDir: string, rel: string, content: string | Buffer) {
  const abs = join(outDir, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

export function generateSite(outDir = resolve(ROOT, 'dist')): { pages: number; images: number } {
  let pages = 0;
  let images = 0;
  const today = new Date().toISOString().slice(0, 10);

  // ---- HTML pages ----
  write(outDir, 'index.html', renderIndex()); pages++;
  for (const c of COLLECTIONS) { write(outDir, `collections/${c.id}/index.html`, renderCollection(c.id)); pages++; }
  for (const p of PRODUCTS) { write(outDir, `products/${p.id}/index.html`, renderProduct(p)); pages++; }
  write(outDir, 'privacy/index.html', renderLegal('privacy')); pages++;
  write(outDir, 'terms/index.html', renderLegal('terms')); pages++;

  // ---- Sample frames (SVG placeholders — NOT product photography) ----
  const img = (rel: string, svg: string) => { write(outDir, rel.replace(/^\//, ''), svg); images++; };
  for (const p of PRODUCTS) {
    for (const v of VIEWS) {
      const kind: PlaceholderKind = v;
      img(productImg(p.id, v), placeholderSVG({ title: `${p.name} · ${v}`, kind, seed: p.id, showNote: true }));
    }
  }
  for (const c of COLLECTIONS) {
    img(collectionImg(c.id), placeholderSVG({ title: c.name, kind: 'cover', seed: c.id, w: 1000, h: 688, showNote: true }));
  }
  for (const name of ['detail-thread', 'detail-gold-thread', 'detail-beadwork', 'detail-stonework']) {
    img(craftImg(name), placeholderSVG({ title: name.replace('detail-', '').replace('-', ' '), kind: 'detail', seed: name, w: 1000, h: 1000, showNote: true }));
  }

  // ---- SEO files ----
  const urls = [
    `${SITE.url}/`,
    ...COLLECTIONS.map((c) => `${SITE.url}${collectionUrl(c.id)}`),
    ...PRODUCTS.map((p) => `${SITE.url}${productUrl(p.id)}`),
    `${SITE.url}/privacy/`,
    `${SITE.url}/terms/`,
  ];
  write(outDir, 'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls
      .map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  write(outDir, 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

  return { pages, images };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = resolve(ROOT, 'dist');
  const r = generateSite(out);
  console.log(`[generate] ${r.pages} pages, ${r.images} sample frames → ${out}`);
}
