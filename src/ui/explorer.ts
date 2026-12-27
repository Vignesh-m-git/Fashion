/**
 * Section 04 — Product explorer.
 *
 * Progressive enhancement: the server-rendered HTML already contains the first
 * product's name, specs, price and image. This module adds:
 *   - product picker (switch designs without navigation)
 *   - view tabs: front / back / sleeve / detail
 *   - pointer zoom (2.2×) and an embroidery-inspection mode on the detail view
 *   - full-screen gallery in a native <dialog> (focus-trapped, Esc to close)
 *   - WhatsApp enquiry CTA prefilled with the selected design
 *
 * Images are ALWAYS the supplied product photography (or clearly-labelled
 * sample frames until the atelier provides photos). Nothing is generated here.
 */
import { buildEnquiryMessage, buildWhatsAppLink } from '../lib/whatsapp';
import type { ExplorerProduct, FoConfig } from './config';
import type { ViewKind } from '../data/catalog';

const VIEWS: ViewKind[] = ['front', 'back', 'sleeve', 'detail'];

export function initExplorer(root: HTMLElement, cfg: FoConfig): void {
  const dataEl = root.querySelector<HTMLScriptElement>('script.explorer-data');
  const products: ExplorerProduct[] = dataEl?.textContent
    ? (JSON.parse(dataEl.textContent) as ExplorerProduct[])
    : cfg.products;
  if (!products.length) return;

  const stage = root.querySelector<HTMLElement>('[data-ex="stage"]');
  const img = root.querySelector<HTMLImageElement>('[data-ex="img"]');
  const tabs = root.querySelector<HTMLElement>('[data-ex="tabs"]');
  const picker = root.querySelector<HTMLElement>('[data-ex="picker"]');
  const zoomBtn = root.querySelector<HTMLButtonElement>('[data-ex="zoom"]');
  const fullBtn = root.querySelector<HTMLButtonElement>('[data-ex="fullscreen"]');
  const dialog = root.querySelector<HTMLDialogElement>('[data-ex="dialog"]');
  const dlgImg = dialog?.querySelector<HTMLImageElement>('img') ?? null;
  const dlgPrev = dialog?.querySelector<HTMLButtonElement>('[data-ex="prev"]') ?? null;
  const dlgNext = dialog?.querySelector<HTMLButtonElement>('[data-ex="next"]') ?? null;
  const dlgClose = dialog?.querySelector<HTMLButtonElement>('[data-ex="close"]') ?? null;

  let current = products.findIndex((p) => p.id === root.dataset.initial) ;
  if (current < 0) current = 0;
  let view: ViewKind = 'front';
  let zoomOn = false;

  const product = () => products[current] as ExplorerProduct;

  const setText = (key: string, text: string) => {
    const el = root.querySelector<HTMLElement>(`[data-ex="${key}"]`);
    if (el) el.textContent = text;
  };

  const render = () => {
    const p = product();
    setText('name', p.name);
    setText('category', `${p.category} · ${p.collectionName}`);
    setText('description', p.description);
    setText('price', p.priceLabel);
    setText('neck', p.specs.neck);
    setText('sleeve', p.specs.sleeve);
    setText('fabric', p.specs.fabric);
    const work = root.querySelector<HTMLElement>('[data-ex="work"]');
    if (work) work.textContent = p.specs.work.join(' · ');
    const detailLink = root.querySelector<HTMLAnchorElement>('[data-ex="detail-link"]');
    if (detailLink) detailLink.href = p.url;
    const cta = root.querySelector<HTMLAnchorElement>('[data-ex="cta"]');
    if (cta) {
      const msg = buildEnquiryMessage({ productName: p.name, collectionName: p.collectionName });
      const wa = buildWhatsAppLink(cfg.whatsappNumber, msg);
      cta.href = wa ?? cfg.instagram;
      cta.textContent = wa ? 'Enquire on WhatsApp' : 'Enquire via Instagram';
      cta.dataset.enquiryMode = wa ? 'whatsapp' : 'instagram';
    }
    const custom = root.querySelector<HTMLElement>('[data-ex="custom"]');
    if (custom) custom.textContent = p.customizable
      ? 'Customisable: sleeve, neck and colour can be adapted to your measurements.'
      : 'Standard design. Ask the atelier about adaptations.';

    // Views
    tabs?.querySelectorAll<HTMLButtonElement>('[role="tab"]').forEach((t) => {
      const sel = t.dataset.view === view;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
    });
    if (img) {
      const v = p.views[view];
      img.src = v.src;
      img.alt = v.alt;
    }
    picker?.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.pick === p.id));
    });
    if (dataEl && root.dataset.updateUrl === 'true') {
      history.replaceState(null, '', `${location.pathname}?design=${encodeURIComponent(p.id)}${location.hash}`);
    }
  };

  const selectProduct = (id: string) => {
    const i = products.findIndex((p) => p.id === id);
    if (i < 0) return;
    current = i;
    view = 'front';
    render();
  };

  tabs?.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLButtonElement>('[role="tab"]');
    if (!t?.dataset.view) return;
    view = t.dataset.view as ViewKind;
    render();
    if (view === 'detail' && !zoomOn) setZoom(true);
    else if (view !== 'detail' && zoomOn) setZoom(false);
  });
  tabs?.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const idx = VIEWS.indexOf(view);
    const next = VIEWS[(idx + (e.key === 'ArrowRight' ? 1 : VIEWS.length - 1)) % VIEWS.length] as ViewKind;
    view = next;
    render();
    tabs.querySelector<HTMLButtonElement>(`[data-view="${next}"]`)?.focus();
  });

  picker?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-pick]');
    if (b?.dataset.pick) selectProduct(b.dataset.pick);
  });

  // Zoom & embroidery inspection
  function setZoom(on: boolean) {
    zoomOn = on;
    img?.classList.toggle('is-zoom', on);
    if (zoomBtn) {
      zoomBtn.setAttribute('aria-pressed', String(on));
      zoomBtn.textContent = on ? 'Zoom out' : 'Zoom in';
    }
    if (!on && img) img.style.transform = '';
  }
  zoomBtn?.addEventListener('click', () => setZoom(!zoomOn));
  stage?.addEventListener('pointermove', (e) => {
    if (!zoomOn || !img || e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    img.style.transformOrigin = `${x}% ${y}%`;
    img.style.transform = 'scale(2.2)';
  });
  stage?.addEventListener('pointerleave', () => {
    if (img && zoomOn) img.style.transform = 'scale(1)';
  });
  stage?.addEventListener('keydown', (e) => {
    if (e.key === 'z' || e.key === 'Z') setZoom(!zoomOn);
  });

  // Full-screen gallery
  const dlgIndex = () => VIEWS.indexOf(view);
  const openFull = () => {
    if (!dialog || !dlgImg) return;
    const v = product().views[view];
    dlgImg.src = v.src;
    dlgImg.alt = v.alt;
    dialog.showModal?.();
    dlgClose?.focus();
  };
  const stepFull = (dir: 1 | -1) => {
    view = VIEWS[(dlgIndex() + dir + VIEWS.length) % VIEWS.length] as ViewKind;
    render();
    if (dlgImg) {
      dlgImg.src = product().views[view].src;
      dlgImg.alt = product().views[view].alt;
    }
  };
  fullBtn?.addEventListener('click', openFull);
  dlgPrev?.addEventListener('click', () => stepFull(-1));
  dlgNext?.addEventListener('click', () => stepFull(1));
  dlgClose?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close(); // click on backdrop
  });
  dialog?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') stepFull(1);
    if (e.key === 'ArrowLeft') stepFull(-1);
  });

  render();
}
