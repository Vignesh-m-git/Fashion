/**
 * Fashion Outfits — client entry.
 *
 * Budget discipline: this entry contains only what every page needs
 * (scroll, nav, reveals, explorer, enquiry, intro). Three.js scenes are
 * dynamic imports that run only when their section is near the viewport
 * (or after the first paint for the hero), so 3D never blocks content.
 */
import { detectCapabilities } from './lib/capabilities';
import { observeVitals } from './lib/perf';
import { onIntersect } from './lib/lazy';
import { initScroll, ScrollTrigger } from './motion/scroll';
import { playIntro, type IntroHandle } from './motion/intro';
import { initNav } from './ui/nav';
import { initReveals } from './ui/reveal';
import { initExplorer } from './ui/explorer';
import { initEnquiry } from './ui/enquiry';
import { readConfig } from './ui/config';
import type { HeroHandle } from './three/heroScene';
import type { CraftHandle } from './three/craftScene';

const caps = detectCapabilities();
const cfg = readConfig();
const reduced = caps.reducedMotion;

document.documentElement.classList.add('js');
document.body.dataset.tier = caps.tier;
observeVitals();

initScroll();

initNav();
initReveals();
initEnquiry(cfg);
document.querySelectorAll<HTMLElement>('[data-explorer]').forEach((el) => initExplorer(el, cfg));

// ---------- Section 01: intro + hero scene ----------
const hero = document.querySelector<HTMLElement>('#top');
let intro: IntroHandle | null = null;
let heroHandle: HeroHandle | null = null;

if (hero) {
  intro = playIntro(hero, { reducedMotion: reduced });

  const skip = hero.querySelector<HTMLButtonElement>('[data-skip-intro]');
  skip?.addEventListener('click', () => {
    intro?.finish();
    heroHandle?.setUnfold(1);
    skip.hidden = true;
    const target = document.querySelector<HTMLElement>('#story');
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
    }
  });

  const canvas = hero.querySelector<HTMLCanvasElement>('.hero__canvas');
  if (canvas && caps.webgl) {
    // Start the 3D scene after the first paint; never block the headline on it.
    const start = () => {
      import('./three/heroScene')
        .then(({ mountHeroScene }) =>
          mountHeroScene(canvas, {
            maxDpr: caps.maxDpr,
            reducedMotion: reduced,
            segments: caps.tier === 'low' ? 48 : 128,
            modelUrl: '/models/silk-fabric.glb',
            decoderPath: '/draco/gltf/',
          }),
        )
        .then((handle) => {
          heroHandle = handle;
          document.body.classList.add('webgl-ready');
          if (reduced) handle.setUnfold(1);
          else handle.unfold(3.4);
          if (!reduced) {
            ScrollTrigger.create({
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
              onUpdate: (self) => handle.setScrollLift(self.progress),
            });
          }
        })
        .catch(() => {
          // WebGL failed at runtime: the CSS fallback remains. Silent by design.
          document.body.classList.remove('webgl-ready');
        });
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 800 });
    else setTimeout(start, 120);
  }
}

// ---------- Section 05: craftsmanship scene (lazy, on approach) ----------
const craft = document.querySelector<HTMLElement>('#craft');
const craftCanvas = craft?.querySelector<HTMLCanvasElement>('.craft__canvas');
if (craft && craftCanvas && caps.webgl && caps.tier !== 'low') {
  let handle: CraftHandle | null = null;
  onIntersect(craft, () => {
    import('./three/craftScene')
      .then(({ mountCraftScene }) =>
        mountCraftScene(craftCanvas, craft, {
          maxDpr: caps.maxDpr,
          modelUrl: '/models/embroidered-fabric.glb',
          decoderPath: '/draco/gltf/',
          reducedMotion: reduced,
          keepModelMaterials: true,
        }),
      )
      .then((h) => {
        handle = h;
        craftCanvas.classList.add('is-live');
      })
      .catch(() => {
        craftCanvas.classList.remove('is-live');
      });
  }, { rootMargin: '300px' });
  window.addEventListener('pagehide', () => handle?.dispose(), { once: true });
}

