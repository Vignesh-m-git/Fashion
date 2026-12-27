/**
 * Section 04 — Product explorer.
 *
 * Progressive enhancement: the server-rendered HTML already contains the first
 * product's name, specs, price and image. This module adds:
 *   - product picker (switch designs without navigation)
 *   - view tabs: front / back / sleeve / detail, plus a 3D form tab
 *   - pointer zoom (2.2×) and an embroidery-inspection mode on the detail view
 *   - full-screen gallery in a native <dialog> (focus-trapped, Esc to close)
 *   - WhatsApp enquiry CTA prefilled with the selected design
 *   - a short entrance animation when the design or view changes
 *
 * Images are ALWAYS the supplied product photography (or clearly-labelled
 * sample frames until the atelier provides photos). The 3D tab shows a generic
 * demonstration form, labelled as such; it never depicts a catalogue design.
 * The 3D viewer is created only when its tab is opened and disposed when the
 * user leaves it, so no WebGL context or render loop is kept alive.
 */
import { buildEnquiryMessage, buildWhatsAppLink } from '../lib/whatsapp';
import { prefersReducedMotion } from '../lib/reducedMotion';
import { gsap } from '../motion/scroll';
import type { ExplorerProduct, FoConfig } from './config';
import type { ViewKind } from '../data/catalog';
import type { ModelViewerHandle } from '../three/modelViewer';

const VIEWS: ViewKind[] = ['front', 'back', 'sleeve', 'detail'];
const FORM_VIEW = '3d';

export interface ExplorerContext {
  webgl: boolean;
  maxDpr: number;
  reducedMotion: boolean;
}

export function initExplorer(root: HTMLElement, cfg: FoConfig, ctx: ExplorerContext = { webgl: false, maxDpr: 1, reducedMotion: prefersReducedMotion() }): void {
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
  const formCanvas = root.querySelector<HTMLCanvasElement>('[data-ex="form-canvas"]');
  const formNote = root.querySelector<HTMLElement>('[data-ex="form-note"]');
  const formTab = tabs?.querySelector<HTMLButtonElement>(`[data-view="${FORM_VIEW}"]`) ?? null;

  let current = products.findIndex((p) => p.id === root.dataset.initial);
  if (current < 0) current = 0;
  let view: ViewKind | typeof FORM_VIEW = 'front';
  let zoomOn = false;
  let formHandle: ModelViewerHandle | null = null;
  let formToken = 0;

  // The 3D tab is offered only when WebGL works; the server markup hides it.
  if (formTab && ctx.webgl) formTab.hidden = false;

  const product = () => products[current] as ExplorerProduct;

  const setText = (key: string, text: string) => {
    const el = root.querySelector<HTMLElement>(`[data-ex="${key}"]`);
    if (el) el.textContent = text;
  };

  /** Short entrance for a new design or view. Skipped under reduced motion or while zoomed. */
  const reveal = () => {
    if (!img || ctx.reducedMotion || zoomOn || img.hidden) return;
    gsap.fromTo(img, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', clearProps: 'transform' });
  };

  const render = (animate = false) => {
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
    const inForm = view === FORM_VIEW;
    if (img && !inForm) {
      const v = p.views[view as ViewKind];
      if (img.getAttribute('src') !== v.src) {
        img.src = v.src;
        img.alt = v.alt;
        if (animate) reveal();
      }
    }
    if (fullBtn) fullBtn.hidden = inForm;
    const hint = root.querySelector<HTMLElement>('[data-ex="zoomhint"]');
    if (hint) hint.hidden = inForm;
    if (zoomBtn) zoomBtn.hidden = inForm;
    picker?.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.pick === p.id));
    });
    if (dataEl && root.dataset.updateUrl === 'true') {
      history.replaceState(null, '', `${location.pathname}?design=${encodeURIComponent(p.id)}${location.hash}`);
    }
  };

  // ---------- 3D form tab ----------
  const showForm = async () => {
    if (!formCanvas || !ctx.webgl) return;
    const token = ++formToken;
    if (img) img.hidden = true;
    formCanvas.hidden = false;
    if (formNote) formNote.hidden = false;
    if (!formHandle) {
      try {
        const { mountModelViewer } = await import('../three/modelViewer');
        if (token !== formToken) return; // user left the tab while loading
        formHandle = await mountModelViewer(formCanvas, {
          modelUrls: ['/models/bridal-blouse-display.glb'],
          decoderPath: '/draco/gltf/',
          maxDpr: ctx.maxDpr,
          reducedMotion: ctx.reducedMotion,
          fill: 0.92,
        });
      } catch {
        // Model failed: fall back to the still image, silently.
        if (token === formToken) hideForm();
        return;
      }
    }
    await formHandle.setActive(0);
  };

  const hideForm = () => {
    formToken++;
    if (img) img.hidden = false;
    if (formCanvas) formCanvas.hidden = true;
    if (formNote) formNote.hidden = true;
    formHandle?.dispose();
    formHandle = null;
  };

  const setView = (next: ViewKind | typeof FORM_VIEW, animate = true) => {
    const leaving = view === FORM_VIEW && next !== FORM_VIEW;
    view = next;
    if (leaving) hideForm();
    render(animate);
    if (next === FORM_VIEW) void showForm();
  };

  const selectProduct = (id: string) => {
    const i = products.findIndex((p) => p.id === id);
    if (i < 0) return;
    current = i;
    if (view === FORM_VIEW) hideForm();
    view = 'front';
    render(true);
  };

  tabs?.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLButtonElement>('[role="tab"]');
    if (!t?.dataset.view) return;
    setView(t.dataset.view as ViewKind | typeof FORM_VIEW);
    if (view === 'detail' && !zoomOn) setZoom(true);
    else if (view !== 'detail' && zoomOn) setZoom(false);
  });
  tabs?.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    // Cycle through the visible tabs in DOM order (the 3D tab may be hidden).
    const visible = Array.from(tabs.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([hidden])'));
    const idx = visible.findIndex((t) => t.dataset.view === view);
    const step = e.key === 'ArrowRight' ? 1 : visible.length - 1;
    const next = visible[(idx + step) % visible.length];
    if (!next?.dataset.view) return;
    setView(next.dataset.view as ViewKind | typeof FORM_VIEW);
    next.focus();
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

  // Full-screen gallery (still views only)
  const dlgIndex = () => VIEWS.indexOf(view as ViewKind);
  const openFull = () => {
    if (!dialog || !dlgImg || view === FORM_VIEW) return;
    const v = product().views[view as ViewKind];
    dlgImg.src = v.src;
    dlgImg.alt = v.alt;
    dialog.showModal?.();
    dlgClose?.focus();
  };
  const stepFull = (dir: 1 | -1) => {
    view = VIEWS[(dlgIndex() + dir + VIEWS.length) % VIEWS.length] as ViewKind;
    render();
    if (dlgImg) {
      dlgImg.src = product().views[view as ViewKind].src;
      dlgImg.alt = product().views[view as ViewKind].alt;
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

  // Release the 3D viewer when the page is left.
  window.addEventListener('pagehide', hideForm, { once: true });

  render();
}
