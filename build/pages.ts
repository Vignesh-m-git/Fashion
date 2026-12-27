/**
 * Page templates: homepage (8 sections), collection pages, product pages, legal pages.
 * Copy is factual and avoids unverified claims (no years, headcounts, testimonials,
 * client counts or delivery promises). Business owners should review all copy.
 */
import { SITE } from '../src/data/site';
import { IMAGES, imageSources } from '../src/data/asset-manifest';
import { CATALOG_IS_PLACEHOLDER, COLLECTIONS, PRODUCTS, getCollection, getProductsByCollection, type Product } from '../src/data/catalog';
import {
  VIEW_LABEL,
  pictureTag,
  collectionMedia,
  collectionCard,
  collectionImg,
  collectionUrl,
  craftImg,
  esc,
  explorerMarkup,
  layout,
  productCard,
  productImg,
  frontSrc,
  frontAlt,
  productUrl,
  priceLabel,
  VIEWS,
  type PageMeta,
} from './site';

const ENQUIRY_FORM = `
<form class="form" id="enquiry-form" novalidate>
  <div class="form__row">
    <div class="field" data-field="name">
      <label for="f-name">Your name</label>
      <input id="f-name" name="name" type="text" autocomplete="name" required minlength="2" maxlength="80" aria-describedby="e-name">
      <span class="field__err" id="e-name" aria-live="polite"></span>
    </div>
    <div class="field" data-field="phone">
      <label for="f-phone">Mobile number</label>
      <input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required placeholder="+91 98765 43210" aria-describedby="e-phone">
      <span class="field__err" id="e-phone" aria-live="polite"></span>
    </div>
  </div>
  <div class="field" data-field="design">
    <label for="f-design">Selected design</label>
    <select id="f-design" name="design" required aria-describedby="e-design">
      <option value="">Choose a design</option>
      ${PRODUCTS.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}
      <option value="custom-brief">Custom — I will describe it below</option>
    </select>
    <span class="field__err" id="e-design" aria-live="polite"></span>
  </div>
  <div class="field">
    <label for="f-custom">Customisation requirements</label>
    <textarea id="f-custom" name="customization" maxlength="800" placeholder="Blouse size, sleeve length, neck depth, colour, thread or stone preferences…"></textarea>
  </div>
  <div class="form__row">
    <div class="field" data-field="deliveryDate">
      <label for="f-date">Preferred delivery date</label>
      <input id="f-date" name="deliveryDate" type="date" aria-describedby="e-date">
      <span class="field__err" id="e-date" aria-live="polite"></span>
    </div>
  </div>
  <div class="field">
    <label for="f-notes">Additional notes</label>
    <textarea id="f-notes" name="notes" maxlength="800" placeholder="Occasion, reference photos you can share on WhatsApp, questions for the atelier…"></textarea>
  </div>
  <p class="enquire__note">Submitting opens a prefilled WhatsApp message (or copies it if WhatsApp is not yet set up). This is an <strong>enquiry only</strong> — it is not an order, and availability, final pricing and timelines are confirmed by the atelier.</p>
  <button class="btn btn--block" type="submit">Send enquiry</button>
  <p class="sr-only" id="enquiry-status" role="status" aria-live="polite"></p>
</form>
<div class="enquire__success form" id="enquiry-success" tabindex="-1" role="status">
  <h3>Thank you — your enquiry is ready.</h3>
  <p class="lede">The atelier will reply with availability, final pricing and next steps. Nothing is confirmed until you hear from us.</p>
</div>`;

/** One <picture>: portrait source below 721px, landscape above; eager + high priority (LCP). */
function heroPicture(): string {
  const d = imageSources('hero-desktop');
  const m = imageSources('hero-mobile');
  return `<picture class="hero__photo">
    <source type="image/avif" media="(max-width: 720px)" srcset="${m.avif}">
    <source type="image/webp" media="(max-width: 720px)" srcset="${m.webp}">
    <source type="image/avif" media="(min-width: 721px)" srcset="${d.avif}">
    <source type="image/webp" media="(min-width: 721px)" srcset="${d.webp}">
    <img src="${d.fallback}" alt="${esc(IMAGES['hero-desktop']!.alt)}" width="1280" height="720" fetchpriority="high" decoding="async">
  </picture>`;
}

export function renderIndex(): string {
  const featured = PRODUCTS.find((p) => p.id === 'royal-maghizham-bridal') ?? PRODUCTS[0]!;
  const bridal = PRODUCTS.filter((p) => p.collectionId === 'bridal');
  const editorialPicks = [
    PRODUCTS.find((p) => p.id === 'kanchi-mahal-bridal')!,
    PRODUCTS.find((p) => p.id === 'made-to-measure-custom')!,
    PRODUCTS.find((p) => p.id === 'sculpted-arc-designer')!,
  ];
  const craftTags = ['Gold thread', 'Beadwork', 'Stonework', 'Fabric textures', 'Sleeve patterns', 'Neckline designs'];
  const meta: PageMeta = {
    title: `${SITE.name} — Bridal & Designer Blouses, Aari Embroidery | ${SITE.location.town}`,
    description: SITE.description,
    path: '/',
    image: productImg(featured.id, 'front'),
    bodyClass: 'home',
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Fashion Outfits collections',
        itemListElement: COLLECTIONS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}${collectionUrl(c.id)}`, name: c.name })) },
    ],
  };

  const hero = `
<section class="hero" id="top" aria-labelledby="hero-title">
  <canvas class="hero__canvas" aria-hidden="true"></canvas>
  <div class="hero__fallback" aria-hidden="true"></div>
  ${heroPicture()}
  <div class="hero__scrim" aria-hidden="true"></div>
  <div class="hero__content">
    <p class="eyebrow hero__eyebrow">Bridal &amp; Designer Blouse Atelier</p>
    <h1 class="hero__title" id="hero-title"><span class="word">Woven</span> <span class="word">by</span> <span class="word">hand,</span> <span class="word amp">&amp;</span> <span class="word">worn</span> <span class="word">for</span> <span class="word">a</span> <span class="word">lifetime.</span></h1>
    <p class="hero__sub">Bridal blouses, Aari embroidery and bespoke designer outfits from ${esc(SITE.location.village)}, ${esc(SITE.location.town)}.</p>
    <div class="hero__meta" aria-label="Atelier highlights">
      <span>${esc(SITE.location.village)}, Tamil Nadu</span>
      <span>Aari &amp; zari craft</span>
      <span>Made to measure</span>
    </div>
    <div class="explorer__actions" style="justify-content:center;margin-top:2.2rem">
      <a class="btn" href="#designs">Explore designs</a>
      <a class="btn btn--gold" href="#enquire">Start an enquiry</a>
    </div>
  </div>
  <button class="btn btn--ghost hero__skip" type="button" data-skip-intro>Skip intro</button>
  <a class="hero__scroll" href="#story" aria-label="Scroll to the story"><span>Scroll</span><i aria-hidden="true"></i></a>
</section>

<div class="marquee" aria-hidden="true"><div class="marquee__track">
  <span>Bridal blouses</span><span>Aari embroidery</span><span>Zari &amp; cut-bead</span><span>Designer necklines</span><span>Made to measure</span>
  <span>Bridal blouses</span><span>Aari embroidery</span><span>Zari &amp; cut-bead</span><span>Designer necklines</span><span>Made to measure</span>
</div></div>

<section class="section story" id="story" aria-labelledby="story-title">
  <div class="container">
    <div class="story__grid">
      <figure class="story__media" data-reveal>
        ${pictureTag('editorial-bride-back', { sizes: '(max-width: 1024px) 100vw, 50vw' })}
        <canvas class="story__canvas" aria-hidden="true"></canvas>
        <figcaption>Demonstration showroom · procedural model and generated image. Scroll to walk through.</figcaption>
      </figure>
      <div data-reveal>
        <p class="eyebrow">The atelier</p>
        <h2 class="section-head__title" id="story-title">Every blouse begins as a conversation.</h2>
        <p class="lede" style="margin-top:1.4rem">Fashion Outfits is a small atelier in ${esc(SITE.location.village)}, ${esc(SITE.location.town)}, Tamil Nadu. We design and embroider blouses for brides, for families, and for customers who want something made only for them.</p>
        <ul class="craft-list">
          <li><b>i.</b><p><strong>Bridal craftsmanship</strong> — heavier zari, stone and cut-bead work planned around the drape of your saree or lehenga.</p></li>
          <li><b>ii.</b><p><strong>Aari embroidery</strong> — hand-worked with a needle for fine trails, motifs and line work.</p></li>
          <li><b>iii.</b><p><strong>Handmade detailing</strong> — finishing touches made by hand, with care for how the blouse sits on the body.</p></li>
          <li><b>iv.</b><p><strong>Custom designs</strong> — we work from your reference, colour story or family heirloom.</p></li>
          <li><b>v.</b><p><strong>Attention to detail</strong> — close attention to every stitch, neckline and measurement.</p></li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="section" id="collections" aria-labelledby="collections-title">
  <div class="container">
    <header class="section-head" data-reveal>
      <p class="eyebrow">Collections</p>
      <h2 class="section-head__title" id="collections-title">Five ways into the atelier.</h2>
      <p class="section-head__sub">Each collection is a different story of thread, silhouette and occasion. Product counts are approximate and the catalogue changes with each season.</p>
    </header>
    <div class="coll-grid">
      ${COLLECTIONS.map((c, i) => collectionCard(c, i)).join('')}
    </div>
  </div>
</section>

<section class="section" id="designs" aria-labelledby="designs-title">
  <div class="container">
    <header class="section-head" data-reveal>
      <p class="eyebrow">Product explorer</p>
      <h2 class="section-head__title" id="designs-title">Front, back, sleeve — and every stitch in between.</h2>
      <p class="section-head__sub">Choose a design, switch views, zoom into the embroidery and open the full-screen gallery. Photographs of each design are added as the atelier supplies them; until then you see clearly-marked sample frames.</p>
    </header>
    <div style="margin-top:clamp(32px,4vw,56px)">
      ${placeholderNotice()}
      ${explorerMarkup(featured, { picker: true, updateUrl: false })}
    </div>
  </div>
</section>

<section class="section craft" id="craft" aria-labelledby="craft-title">
  <div class="container craft__grid">
    <div>
      <div class="craft__canvas-wrap" data-reveal>
        <img class="craft__photo" src="${craftImg('detail-thread')}" alt="Embroidery close-up — sample frame; close-up photograph pending" width="1000" height="1000" loading="lazy" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
        <canvas class="craft__canvas" aria-hidden="true"></canvas>
      </div>
      <p class="price-note" style="color:color-mix(in srgb,var(--ivory-2) 65%,transparent);margin-top:14px">An abstract drape model is used here to demonstrate light on woven silk. It is not a depiction of a Fashion Outfits garment.</p>
    </div>
    <div data-reveal>
      <p class="eyebrow">Craftsmanship</p>
      <h2 class="craft__title" id="craft-title">The needle, the thread, the patience.</h2>
      <p class="craft__lead">Scroll to move closer to the cloth. Gold thread catches the light, beads and stones are set by hand, and every neckline is shaped to the body it will sit on.</p>
      <div class="craft__tags">${craftTags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      <div class="materials" data-materials hidden>
        <div class="materials__stage"><canvas class="materials__canvas" aria-hidden="true"></canvas></div>
        <div class="materials__tabs" role="group" aria-label="Stone and bead forms">
          ${['Purple stone', 'Green stone', 'Glass bead', 'Gold motif'].map((l, i) => `<button type="button" class="pill" data-mat="${i}" aria-pressed="${i === 0}">${l}</button>`).join('')}
        </div>
        <p class="materials__label" data-mat-label aria-live="polite">Purple stone</p>
        <p class="price-note">Procedurally modelled forms that show how stones and beads catch light. They are not catalogue materials.</p>
      </div>
      <div class="editorial-grid" style="grid-template-columns:repeat(3,1fr);margin-top:2.4rem;gap:14px">
        ${[['detail-gold-thread', 'Gold thread'], ['detail-beadwork', 'Beadwork'], ['detail-stonework', 'Stonework']].map(([f, l]) =>
          `<figure style="margin:0"><img src="${craftImg(f!)}" alt="${esc(l!)} close-up — sample frame; photograph pending" width="600" height="600" loading="lazy" decoding="async" style="border-radius:12px;aspect-ratio:1/1;object-fit:cover;width:100%"><figcaption class="muted" style="font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;margin-top:8px;color:color-mix(in srgb,var(--ivory-2) 70%,transparent)">${esc(l!)}</figcaption></figure>`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="section" id="bridal" aria-labelledby="bridal-title">
  <div class="container">
    <header class="section-head" data-reveal>
      <p class="eyebrow">Bridal edit</p>
      <h2 class="section-head__title" id="bridal-title">For the day that is entirely yours.</h2>
      <p class="section-head__sub">Bridal blouses are fitted, embroidered and finished to work with your saree or lehenga. Begin with a design from the bridal edit, or bring your own idea.</p>
    </header>
    <div class="editorial-grid">
      <a class="editorial-card editorial-card--lg" href="${productUrl(featured.id)}" data-reveal>
        <img src="${frontSrc(featured.id)}" alt="${esc(frontAlt(featured.id))}" width="1000" height="1250" loading="lazy" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
        <span>${esc(featured.name)} <small style="display:block;font-family:var(--ff-sans);font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;color:var(--burgundy)">${esc(priceLabel(featured))}</small></span>
      </a>
      <a class="editorial-card editorial-card--md" href="${productUrl(editorialPicks[0]!.id)}" data-reveal>
        <img src="${frontSrc(editorialPicks[0]!.id)}" alt="${esc(frontAlt(editorialPicks[0]!.id))}" width="1000" height="1250" loading="lazy" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
        <span>${esc(editorialPicks[0]!.name)}</span>
      </a>
      <a class="editorial-card editorial-card--sm" href="${productUrl(editorialPicks[1]!.id)}" data-reveal>
        <img src="${frontSrc(editorialPicks[1]!.id)}" alt="${esc(frontAlt(editorialPicks[1]!.id))}" width="1000" height="1250" loading="lazy" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
        <span>${esc(editorialPicks[1]!.name)}</span>
      </a>
      <a class="editorial-card editorial-card--sm" href="${productUrl(editorialPicks[2]!.id)}" data-reveal>
        <img src="${frontSrc(editorialPicks[2]!.id)}" alt="${esc(frontAlt(editorialPicks[2]!.id))}" width="1000" height="1250" loading="lazy" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
        <span>${esc(editorialPicks[2]!.name)}</span>
      </a>
    </div>
    <p class="price-note" style="margin-top:20px">${bridal.length} bridal designs in the catalogue. ${esc(SITE.indicativePricing.note)}</p>
  </div>
</section>

<section class="section enquire" id="enquire" aria-labelledby="enquire-title">
  <div class="container enquire__grid">
    <div class="enquire__aside" data-reveal>
      <p class="eyebrow">Custom order</p>
      <h2 class="section-head__title" id="enquire-title">Tell us what you are dreaming of.</h2>
      <p class="lede">Share the design you love, the customisation you need and your date. We reply with availability, final pricing and next steps.</p>
      <div class="enquire__contact">
        <a href="${esc(SITE.contact.instagram)}" rel="noopener" target="_blank">Instagram · ${esc(SITE.contact.instagramHandle)} →</a>
        ${SITE.contact.whatsappNumber ? '' : '<p class="enquire__note">WhatsApp enquiries open once the atelier publishes its WhatsApp number. Until then, use this form or Instagram.</p>'}
        <p class="enquire__note">${esc(SITE.location.village)}, ${esc(SITE.location.town)}, ${esc(SITE.location.state)}, ${esc(SITE.location.country)}</p>
      </div>
    </div>
    <div data-reveal>${ENQUIRY_FORM}</div>
  </div>
</section>`;

  return layout(meta, hero);
}

export function renderCollection(id: (typeof COLLECTIONS)[number]['id']): string {
  const c = getCollection(id);
  const items = getProductsByCollection(id);
  const meta: PageMeta = {
    title: `${c.name} | ${SITE.name}`,
    description: `${c.description} Indicative prices and made-to-measure enquiries via ${SITE.name}, ${SITE.location.town}.`.slice(0, 300),
    path: collectionUrl(id),
    image: collectionImg(id),
    bodyClass: 'collection',
    jsonLd: [{
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.name, description: c.description,
      url: `${SITE.url}${collectionUrl(id)}`,
      breadcrumb: breadcrumbLD([['Home', '/'], [c.name, collectionUrl(id)]]),
    }],
  };
  const main = `
<section class="section" style="padding-top:clamp(120px,14vw,180px)">
  <div class="container">
    ${breadcrumbHTML([['Home', '/'], ['Collections', '/#collections'], [c.name, collectionUrl(id)]])}
    <div class="story__grid" style="margin-top:28px">
      <div data-reveal>
        <p class="eyebrow">${esc(c.countLabel)}</p>
        <h1 class="section-head__title">${esc(c.name)}</h1>
        <p class="lede" style="margin-top:1rem">${esc(c.tagline)}.</p>
        <p class="section-head__sub">${esc(c.description)}</p>
        <div class="explorer__actions"><a class="btn" href="/#enquire">Enquire about ${esc(c.name.replace(' Collection', ''))} pieces</a></div>
      </div>
      <figure class="story__media" data-reveal>
        ${collectionMedia(c)}
        <figcaption>${IMAGES[`collection-${id}`]?.status === 'available' ? 'Demonstration · generated image' : 'Sample frame · banner pending'}</figcaption>
      </figure>
    </div>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="container">
    ${placeholderNotice()}
    <h2 class="section-head__title" style="font-size:var(--step-3)">Designs in ${esc(c.name)}</h2>
    ${items.length
      ? `<div class="cards">${items.map(productCard).join('')}</div>`
      : '<p class="lede">Designs in this collection are made to order. Start an enquiry to begin.</p>'}
    <p class="price-note" style="margin-top:24px">${esc(SITE.indicativePricing.note)}</p>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="container">
    <p class="muted">Other collections: ${COLLECTIONS.filter((x) => x.id !== id).map((x) => `<a href="${collectionUrl(x.id)}" style="color:var(--burgundy)">${esc(x.name)}</a>`).join(' · ')}</p>
  </div>
</section>`;
  return layout(meta, main);
}

export function renderProduct(p: Product): string {
  const c = getCollection(p.collectionId);
  const related = PRODUCTS.filter((x) => x.collectionId === p.collectionId && x.id !== p.id).slice(0, 3);
  const meta: PageMeta = {
    title: `${p.name} | ${c.name} | ${SITE.name}`,
    description: `${p.summary} ${p.customizable ? 'Customisable.' : ''} Enquire about ${p.name} from ${SITE.name}, ${SITE.location.town}.`.slice(0, 300),
    path: productUrl(p.id),
    image: productImg(p.id, 'front'),
    bodyClass: 'product',
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      description: p.description,
      category: p.category,
      brand: { '@type': 'Brand', name: SITE.name },
      material: p.specs.fabric,
      image: [0, 1, 2, 3].map((i) => `${SITE.url}${productImg(p.id, VIEWS[i]!)}`),
      url: `${SITE.url}${productUrl(p.id)}`,
      // NOTE: no "offers" block — prices are indicative and must not be published as confirmed.
    },
    breadcrumbLD([['Home', '/'], [c.name, collectionUrl(c.id)], [p.name, productUrl(p.id)]])],
  };
  const main = `
<section class="section" style="padding-top:clamp(110px,12vw,160px)">
  <div class="container">
    ${breadcrumbHTML([['Home', '/'], [c.name, collectionUrl(c.id)], [p.name, productUrl(p.id)]])}
    <div style="margin-top:28px">${placeholderNotice()}${explorerMarkup(p, { picker: false, updateUrl: false })}</div>
    <p class="price-note" style="margin-top:20px">${esc(SITE.indicativePricing.note)} ${p.priceFrom ? '' : 'This design is priced on enquiry.'}</p>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="container">
    <h2 class="section-head__title" style="font-size:var(--step-2)">About this design</h2>
    <p class="lede" style="margin-top:1rem">${esc(p.description)}</p>
    <p class="muted" style="margin-top:.8rem">Sample frames are shown until the atelier supplies photographs of this design. Work details are subject to the artisan’s finishing on your piece.</p>
  </div>
</section>
${related.length
  ? `<section class="section" style="padding-top:0"><div class="container"><h2 class="section-head__title" style="font-size:var(--step-2)">More from ${esc(c.name)}</h2><div class="cards">${related.map(productCard).join('')}</div></div></section>`
  : ''}
<section class="section enquire" style="padding-block:clamp(56px,7vw,100px)">
  <div class="container" style="text-align:center">
    <p class="eyebrow" style="justify-content:center">Enquire</p>
    <h2 class="section-head__title" style="font-size:var(--step-3)">Interested in ${esc(p.name)}?</h2>
    <p class="lede" style="margin:1rem auto 2rem">Send an enquiry with your measurements and date. It is not an order until the atelier confirms it.</p>
    <a class="btn" href="/?design=${encodeURIComponent(p.id)}#enquire">Start an enquiry</a>
  </div>
</section>`;
  return layout(meta, main);
}

export function renderLegal(kind: 'privacy' | 'terms'): string {
  const isPrivacy = kind === 'privacy';
  const title = isPrivacy ? 'Privacy policy' : 'Terms & conditions';
  const meta: PageMeta = {
    title: `${title} | ${SITE.name}`,
    description: `${title} for ${SITE.name} enquiries and website use.`,
    path: `/${kind}/`,
    bodyClass: 'legal',
  };
  const body = isPrivacy
    ? `<p>This website is informational. When you submit an enquiry, the details you enter (name, mobile number, selected design, customisation notes and preferred date) are used only to respond to that enquiry. If you choose WhatsApp, the message is sent from your own WhatsApp account to the atelier.</p>
       <p>We do not sell personal information. Contact the atelier through Instagram or the enquiry form to ask about or delete your enquiry details.</p>
       <p><em>Business note: this policy is a draft and must be reviewed by the business owner before launch.</em></p>`
    : `<p>Designs, colours and finishing shown on this website may differ from the final piece. Sample frames are placeholders until photographs are supplied.</p>
       <p>Prices shown are indicative starting points. They are not confirmed prices. Final pricing depends on design, fabric, embroidery and customisation, and is confirmed by the atelier before any order.</p>
       <p>Submitting an enquiry does not create an order or a contract. Orders, deposits, timelines and delivery are agreed directly with the atelier.</p>
       <p><em>Business note: these terms are a draft and must be reviewed by the business owner before launch.</em></p>`;
  return layout(meta, `
<section class="section" style="padding-top:clamp(120px,14vw,180px)">
  <div class="container container--narrow">
    ${breadcrumbHTML([['Home', '/'], [title, `/${kind}/`]])}
    <h1 class="section-head__title" style="margin-top:24px">${esc(title)}</h1>
    <div class="lede legal" style="margin-top:1.5rem;max-width:70ch">${body}</div>
  </div>
</section>`);
}

export function placeholderNotice(): string {
  return CATALOG_IS_PLACEHOLDER
    ? '<p class="notice" role="note">Sample catalogue: design names, descriptions and specifications are placeholders until the atelier’s verified catalogue is published.</p>'
    : '';
}

// ---------- breadcrumbs ----------
function breadcrumbHTML(items: [string, string][]): string {
  const li = items.map(([label, href], i) =>
    i === items.length - 1
      ? `<li aria-current="page">${esc(label)}</li>`
      : `<li><a href="${esc(href)}">${esc(label)}</a></li>`).join('');
  return `<nav aria-label="Breadcrumb"><ol class="crumbs">${li}</ol></nav>`;
}

export function breadcrumbLD(items: [string, string][]): object {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE.url}${href}` })),
  };
}

export { VIEW_LABEL };
