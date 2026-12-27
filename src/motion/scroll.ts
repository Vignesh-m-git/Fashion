/**
 * Single animation clock shared by Lenis, GSAP and ScrollTrigger.
 *
 * Integration (per Lenis + GSAP docs):
 *   - Lenis runs with autoRaf:false; GSAP's ticker drives lenis.raf(time).
 *   - lenis.on('scroll', ScrollTrigger.update) keeps triggers in sync.
 *   - GSAP lagSmoothing disabled so long frames don't jump the timeline.
 *   - Reduced motion: Lenis is not created; native scrolling is used.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { prefersReducedMotion } from '../lib/reducedMotion';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function getLenis(): Lenis | null {
  return lenis;
}

export function initScroll(): Lenis | null {
  if (prefersReducedMotion()) {
    // Native scrolling; keep ScrollTrigger in sync with native scroll events.
    ScrollTrigger.defaults({ invalidateOnRefresh: true });
    return null;
  }

  lenis = new Lenis({
    autoRaf: false,
    duration: 1.15,
    smoothWheel: true,
    touchMultiplier: 1.0,
    anchors: { offset: -72 },
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

/** Smooth-scroll to a selector or element (falls back to native). */
export function scrollToTarget(target: string | HTMLElement): void {
  if (lenis) {
    lenis.scrollTo(target, { offset: -72, duration: 1.4 });
  } else {
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    el?.scrollIntoView({ behavior: 'auto', block: 'start' });
  }
}

export { gsap, ScrollTrigger };
