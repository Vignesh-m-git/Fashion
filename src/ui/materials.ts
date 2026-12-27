/**
 * Ornament inspector (craftsmanship section).
 *
 * Four procedurally modelled stone, bead and motif forms (ornaments/*.glb),
 * shown one at a time on a turntable. The block stays hidden unless WebGL works,
 * and the viewer is only created when the section approaches the viewport.
 * It is disposed on page hide, and its render loop stops while off-screen.
 */
import { onIntersect } from '../lib/lazy';
import type { ModelViewerHandle } from '../three/modelViewer';

const FORMS = [
  { url: '/models/ornaments/gem-purple.glb', label: 'Purple stone' },
  { url: '/models/ornaments/gem-green.glb', label: 'Green stone' },
  { url: '/models/ornaments/bead-transparent.glb', label: 'Glass bead' },
  { url: '/models/ornaments/gold-motif.glb', label: 'Gold motif' },
];

export interface MaterialsContext {
  webgl: boolean;
  maxDpr: number;
  reducedMotion: boolean;
  lowTier: boolean;
}

export function initMaterials(root: HTMLElement, ctx: MaterialsContext): void {
  if (!ctx.webgl || ctx.lowTier) return; // stays hidden; the rest of the section reads fine without it
  const canvas = root.querySelector<HTMLCanvasElement>('.materials__canvas');
  const label = root.querySelector<HTMLElement>('[data-mat-label]');
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mat]'));
  if (!canvas || !buttons.length) return;

  let handle: ModelViewerHandle | null = null;
  let want = 0;
  let mounting: Promise<void> | null = null;

  const select = async (i: number) => {
    want = i;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    if (label) label.textContent = FORMS[i]?.label ?? '';
    if (!handle) return;
    await handle.setActive(i);
  };

  const mount = async () => {
    if (handle || mounting) return mounting ?? undefined;
    mounting = (async () => {
      // Show the block first: a hidden canvas is never "on screen", so the
      // viewer's render loop would not start.
      root.hidden = false;
      const { mountModelViewer } = await import('../three/modelViewer');
      handle = await mountModelViewer(canvas, {
        modelUrls: FORMS.map((f) => f.url),
        decoderPath: '/draco/gltf/',
        maxDpr: ctx.maxDpr,
        reducedMotion: ctx.reducedMotion,
        fill: 0.85,
        spin: 0.5,
      });
      await handle.setActive(want);
    })().catch(() => {
      root.hidden = true; // model failed: remove the block rather than show an empty stage
    });
    return mounting;
  };

  buttons.forEach((b, i) => {
    b.addEventListener('click', () => {
      if (!handle) {
        want = i;
        void mount();
        return;
      }
      void select(i);
    });
  });

  // Reveal the block (and load its model) only when the section is near.
  onIntersect(root.closest<HTMLElement>('#craft') ?? root, () => void mount(), { rootMargin: '300px' });
  window.addEventListener('pagehide', () => handle?.dispose(), { once: true });
}
