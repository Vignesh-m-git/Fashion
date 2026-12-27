/**
 * Static HTML rendering (server-rendered content for SEO + no-JS/no-WebGL users).
 * Every page contains its full text, headings, product specs and image alt text
 * in the initial HTML. JavaScript only ENHANCES (see src/main.ts).
 */
import { SITE } from '../src/data/site';
import {
  COLLECTIONS,
  PRODUCTS,
  getCollection,
  getProductsByCollection,
  type Collection,
  type Product,
  type ViewKind,
} from '../src/data/catalog';
import type { ExplorerProduct, FoConfig } from '../src/ui/config';
import { IMAGES, imageSources } from '../src/data/asset-manifest';

// ---------- helpers ----------
export const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const VIEWS: ViewKind[] = ['front', 'back', 'sleeve', 'detail'];
const VIEW_LABEL: Record<ViewKind, string> = { front: 'Front', back: 'Back', sleeve: 'Sleeve', detail: 'Embroidery detail' };
const VIEW_KIND: Record<ViewKind, 'front' | 'back' | 'sleeve' | 'detail'> = { front: 'front', back: 'back', sleeve: 'sleeve', detail: 'detail' };

export const productUrl = (id: string) => `/products/${id}/`;
export const collectionUrl = (id: string) => `/collections/${id}/`;
export const productImg = (id: string, view: ViewKind) => `/images/generated/products/${id}-${view}.svg`;
export const collectionImg = (id: string) => `/images/generated/collections/${id}.svg`;
export const craftImg = (name: string) => `/images/generated/craft/${name}.svg`;

export const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function priceLabel(p: Product): string {
  return p.priceFrom
    ? `Indicative from ${formatINR(p.priceFrom)}`
    : 'Price on enquiry';
}

export function explorerProduct(p: Product): ExplorerProduct {
  const c = getCollection(p.collectionId);
  const views = Object.fromEntries(
    VIEWS.map((v) => [v, { src: productImg(p.id, v), alt: `${p.name} — ${VIEW_LABEL[v]} view (sample frame; product photograph pending)` }]),
  ) as ExplorerProduct['views'];
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    collectionName: c.name,
    url: productUrl(p.id),
    priceLabel: priceLabel(p),
    description: p.description,
    specs: { neck: p.specs.neck, sleeve: p.specs.sleeve, work: p.specs.work, fabric: p.specs.fabric },
    views: { ...views, front: { src: frontSrc(p.id), alt: frontAlt(p.id) }, back: { src: viewSrc(p.id, 'back'), alt: viewAlt(p.id, 'back') } },
    customizable: p.customizable,
  };
}

export function fo(cfg: FoConfig): string {
  return `<script id="fo-config" type="application/json">${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>`;
}

export const siteConfig = (): FoConfig => ({
  whatsappNumber: SITE.contact.whatsappNumber,
  instagram: SITE.contact.instagram,
  instagramHandle: `@${SITE.contact.instagramHandle}`,
  products: PRODUCTS.map(explorerProduct),
});

/** <picture> from the asset manifest: AVIF + WebP + fallback, with explicit size. */
export function pictureTag(id: string, opts: { sizes?: string; cls?: string; eager?: boolean; media?: string } = {}): string {
  const a = IMAGES[id];
  if (!a) throw new Error(`Unknown image asset: ${id}`);
  const src = imageSources(id);
  const loading = opts.eager ? 'eager' : 'lazy';
  const prio = opts.eager ? ' fetchpriority="high"' : '';
  const srcs = src.avif
    ? `<source type="image/avif" srcset="${src.avif}"${opts.sizes ? ` sizes="${opts.sizes}"` : ''}>`
    : '';
  const webp = `<source type="image/webp" srcset="${src.webp}"${opts.sizes ? ` sizes="${opts.sizes}"` : ''}>`;
  return `<picture${opts.cls ? ` class="${opts.cls}"` : ''}>${srcs}${webp}<img src="${src.fallback}" alt="${esc(a.alt)}" width="${a.width}" height="${a.height}" loading="${loading}" decoding="async"${prio}></picture>`;
}

/** Front-view source: delivered WebP when generated, otherwise the labelled SVG sample frame. */
export function frontSrc(id: string): string {
  const a = IMAGES[`product-${id}-front`];
  return a?.status === 'available' && a.base ? `${a.base}.webp` : productImg(id, 'front');
}
export function frontAlt(id: string): string {
  const a = IMAGES[`product-${id}-front`];
  if (a) return a.alt;
  const p = PRODUCTS.find((x) => x.id === id);
  return `${p?.name ?? id} — front view (sample frame; photograph pending)`;
}
/** Any product view from the manifest when delivered; otherwise the labelled sample frame. */
export function viewSrc(id: string, view: ViewKind): string {
  const a = IMAGES[`product-${id}-${view}`];
  return a?.status === 'available' && a.base ? `${a.base}.webp` : productImg(id, view);
}
export function viewAlt(id: string, view: ViewKind): string {
  const a = IMAGES[`product-${id}-${view}`];
  if (a) return a.alt;
  const p = PRODUCTS.find((x) => x.id === id);
  return `${p?.name ?? id} — ${view} view (sample frame; photograph pending)`;
}
export function frontPicture(id: string, sizes = '(max-width: 720px) 100vw, 33vw'): string {
  const a = IMAGES[`product-${id}-front`];
  if (a?.status === 'available') return pictureTag(`product-${id}-front`, { sizes });
  return `<img src="${productImg(id, 'front')}" alt="${esc(frontAlt(id))}" width="1000" height="1250" loading="lazy" decoding="async">`;
}

// ---------- layout ----------
export interface PageMeta {
  title: string;
  description: string;
  path: string; // canonical path, e.g. "/" or "/products/x/"
  image?: string;
  jsonLd?: object[];
  bodyClass?: string;
}

export function layout(meta: PageMeta, main: string, opts: { withFo?: boolean } = {}): string {
  const canonical = `${SITE.url}${meta.path}`;
  const image = `${SITE.url}${meta.image ?? productImg(PRODUCTS[0]!.id, 'front')}`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE.location.town,
        addressRegion: SITE.location.state,
        addressCountry: 'IN',
        streetAddress: SITE.location.village,
      },
      sameAs: [SITE.contact.instagram],
    },
    ...(meta.jsonLd ?? []),
  ];
  const nav = SITE.nav
    .map((n) => `<li><a href="${n.href.startsWith('#') && meta.path !== '/' ? '/' + n.href : n.href}">${esc(n.label)}</a></li>`)
    .join('');

  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#6e1a28">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="${meta.path === '/' ? 'website' : 'product'}">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${esc(image)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Manrope:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
${opts.withFo === false ? '' : ''}
</head>
<body class="${esc(meta.bodyClass ?? '')}">
<a class="skip-link" href="#main">Skip to content</a>
<header class="nav" role="banner">
  <div class="container nav__inner">
    <a class="nav__brand" href="/" aria-label="${esc(SITE.name)} — home">${esc(SITE.name)}<small>Atelier</small></a>
    <nav aria-label="Primary">
      <ul class="nav__links" id="primary-nav">${nav}</ul>
    </nav>
    <a class="btn btn--ghost nav__cta" href="${meta.path === '/' ? '' : '/'}#enquire">Enquire</a>
    <button class="nav__toggle" type="button" aria-controls="primary-nav" aria-expanded="false" aria-label="Menu"><span></span></button>
  </div>
</header>
<main id="main">
${main}
</main>
${footer(meta.path)}
${fo(siteConfig())}
<noscript><p class="notice">Enable JavaScript for the cinematic experience. All designs, prices and contact options remain available below.</p></noscript>
<script type="module" src="/assets/main.js"></script>
</body>
</html>
`;
}

export function footer(path: string): string {
  const base = path === '/' ? '' : '/';
  const cols = COLLECTIONS.map((c) => `<li><a href="${collectionUrl(c.id)}">${esc(c.name)}</a></li>`).join('');
  return `<footer class="footer" role="contentinfo">
  <div class="container">
    <div class="footer__grid">
      <div class="footer__brand">
        ${esc(SITE.name)}
        <p>${esc(SITE.description)}</p>
      </div>
      <div>
        <h4>Contact</h4>
        <ul>
          <li><a href="${esc(SITE.contact.instagram)}" rel="noopener" target="_blank">Instagram · ${esc(SITE.contact.instagramHandle)}</a></li>
          ${SITE.contact.whatsappNumber ? '' : '<li class="muted">WhatsApp enquiries: via the enquiry form</li>'}
          <li><a href="${base}#enquire">Custom order enquiry</a></li>
        </ul>
      </div>
      <div>
        <h4>Collections</h4>
        <ul>${cols}</ul>
      </div>
      <div>
        <h4>Atelier</h4>
        <ul>
          <li>${esc(SITE.location.village)}, ${esc(SITE.location.town)}</li>
          <li>${esc(SITE.location.district)} district, ${esc(SITE.location.state)}, ${esc(SITE.location.country)}</li>
          <li><a href="${base}#designs">Explore designs</a></li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© ${new Date().getFullYear()} ${esc(SITE.legalName)}. Indicative prices subject to confirmation.</span>
      <span><a href="/privacy/">Privacy policy</a> · <a href="/terms/">Terms &amp; conditions</a></span>
    </div>
  </div>
</footer>`;
}

// ---------- shared components ----------
export function explorerMarkup(p: Product, opts: { picker: boolean; updateUrl: boolean }): string {
  const ep = explorerProduct(p);
  const data = JSON.stringify(opts.picker ? PRODUCTS.map(explorerProduct) : [ep]).replace(/</g, '\\u003c');
  const picker = opts.picker
    ? `<div class="picker" data-ex="picker" role="group" aria-label="Choose a design">
        ${PRODUCTS.filter((x) => x.featured || x.id === p.id).map((x) =>
          `<button type="button" class="pill" data-pick="${esc(x.id)}" aria-pressed="${x.id === p.id}">${esc(x.name)}</button>`).join('')}
      </div>`
    : '';
  const tabs = VIEWS.map((v) =>
    `<button type="button" role="tab" class="view-tab" data-view="${v}" aria-selected="${v === 'front'}" tabindex="${v === 'front' ? 0 : -1}" aria-controls="ex-img">${VIEW_LABEL[v]}</button>`).join('')
    // 3D tab: hidden until JS confirms WebGL. The form is a labelled demonstration model.
    + `<button type="button" role="tab" class="view-tab" data-view="3d" aria-selected="false" tabindex="-1" aria-controls="ex-form" hidden>3D form</button>`;
  const f = ep.views.front;
  return `<div class="explorer" data-explorer data-initial="${esc(p.id)}" data-update-url="${opts.updateUrl}">
  <script class="explorer-data" type="application/json">${data}</script>
  <div class="explorer__media">
    <div class="explorer__stage" data-ex="stage" tabindex="0" aria-label="Design image. Press Z to zoom.">
      <div class="explorer__views" data-ex="tabs" role="tablist" aria-label="Garment view">${tabs}</div>
      <img id="ex-img" class="explorer__img is-active" data-ex="img" src="${esc(f.src)}" alt="${esc(f.alt)}" width="1000" height="1250" decoding="async">
      <canvas id="ex-form" class="explorer__form" data-ex="form-canvas" hidden aria-label="Rotating 3D demonstration form"></canvas>
      <p class="explorer__form-note" data-ex="form-note" hidden>Demonstration form, procedurally modelled to show how a blouse sits on the body. It is not a photograph or a catalogue design.</p>
      <span class="explorer__zoomhint" data-ex="zoomhint" aria-hidden="true">Hover to inspect</span>
    </div>
    <div class="explorer__controls">
      <button type="button" class="btn btn--ghost" data-ex="zoom" aria-pressed="false">Zoom in</button>
      <button type="button" class="btn btn--ghost" data-ex="fullscreen">Full screen</button>
    </div>
  </div>
  <div class="explorer__info">
    ${picker}
    <p class="explorer__cat" data-ex="category">${esc(ep.category)} · ${esc(ep.collectionName)}</p>
    <h${opts.picker ? '3' : '1'} class="explorer__name" data-ex="name">${esc(p.name)}</h${opts.picker ? '3' : '1'}>
    <p class="explorer__desc" data-ex="description">${esc(p.description)}</p>
    <p class="explorer__price"><span data-ex="price">${esc(ep.priceLabel)}</span><small>Indicative · final price confirmed by the atelier</small></p>
    <dl class="specs">
      <div><dt>Neck</dt><dd data-ex="neck">${esc(p.specs.neck)}</dd></div>
      <div><dt>Sleeve</dt><dd data-ex="sleeve">${esc(p.specs.sleeve)}</dd></div>
      <div><dt>Work</dt><dd><span class="chips" data-ex="work">${p.specs.work.map((w) => `<span class="chip">${esc(w)}</span>`).join('')}</span></dd></div>
      <div><dt>Fabric</dt><dd data-ex="fabric">${esc(p.specs.fabric)}</dd></div>
    </dl>
    <p class="price-note" data-ex="custom">${p.customizable
      ? 'Customisable: sleeve, neck and colour can be adapted to your measurements.'
      : 'Standard design. Ask the atelier about adaptations.'}</p>
    <div class="explorer__actions">
      <a class="btn" data-ex="cta" href="${esc(SITE.contact.whatsappNumber ? '#' : SITE.contact.instagram)}" data-enquiry-mode="${SITE.contact.whatsappNumber ? 'whatsapp' : 'instagram'}">${SITE.contact.whatsappNumber ? 'Enquire on WhatsApp' : 'Enquire via Instagram'}</a>
      ${opts.picker ? `<a class="btn btn--ghost" data-ex="detail-link" href="${productUrl(p.id)}">View design page</a>` : ''}
    </div>
  </div>
  <dialog class="lightbox" data-ex="dialog" aria-label="Full-screen gallery">
    <button type="button" class="lightbox__close" data-ex="close" aria-label="Close gallery">×</button>
    <button type="button" class="lightbox__nav lightbox__nav--prev" data-ex="prev" aria-label="Previous view">‹</button>
    <img src="${esc(f.src)}" alt="${esc(f.alt)}">
    <button type="button" class="lightbox__nav lightbox__nav--next" data-ex="next" aria-label="Next view">›</button>
    <p class="lightbox__caption">Arrow keys to change view · Esc to close</p>
  </dialog>
</div>`;
}

export function productCard(p: Product): string {
  return `<article class="card" data-reveal>
  <a class="card__link" href="${productUrl(p.id)}">
    <div class="card__media">${frontPicture(p.id)}</div>
    <div class="card__body">
      <span class="eyebrow card__eyebrow">${esc(p.category)}</span>
      <h3 class="card__title">${esc(p.name)}</h3>
      <p class="card__price">${esc(priceLabel(p))}</p>
    </div>
  </a>
</article>`;
}

/** Manifest-driven collection banner; falls back to the labelled sample frame. */
export function collectionMedia(c: Collection): string {
  const id = `collection-${c.id}`;
  if (IMAGES[id]?.status === 'available') {
    return pictureTag(id, { sizes: '(max-width: 720px) 100vw, 60vw' });
  }
  return `<img src="${collectionImg(c.id)}" alt="${esc(c.name)} — sample frame; banner pending generation" width="1000" height="688" loading="lazy" decoding="async">`;
}

export function collectionCard(c: Collection, idx: number): string {
  return `<article class="coll-card" data-reveal>
  <a href="${collectionUrl(c.id)}" class="coll-card__link-block" aria-labelledby="coll-${c.id}">
    <div class="coll-card__media">${collectionMedia(c)}</div>
    <div class="coll-card__body">
      <p class="coll-card__count">${String(idx + 1).padStart(2, '0')} · ${esc(c.countLabel)}</p>
      <h3 class="coll-card__title" id="coll-${c.id}">${esc(c.name)}</h3>
      <p class="coll-card__desc">${esc(c.description)}</p>
      <span class="coll-card__link">Explore collection <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
    </div>
  </a>
</article>`;
}

export { COLLECTIONS, PRODUCTS, getCollection, getProductsByCollection, VIEW_KIND, VIEW_LABEL };
