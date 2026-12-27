/**
 * Section 01 — intro choreography (GSAP timeline).
 *
 * The hero text is visible in static HTML from the first paint. The timeline
 * only ANIMATES it in; it never hides content behind a loader, so LCP is the
 * hero headline itself and nothing waits for WebGL.
 *
 * Timing (seconds):  0.2 eyebrow → 0.4 headline words (stagger) → 1.3 subline
 *                    → 1.7 meta → 2.0 scroll cue. Total ≈ 2.4s, skippable.
 */
import gsap from 'gsap';

export interface IntroHandle {
  timeline: gsap.core.Timeline;
  /** Jump to the finished state (skip). */
  finish(): void;
}

export function playIntro(hero: HTMLElement, opts: { reducedMotion: boolean }): IntroHandle {
  const words = hero.querySelectorAll<HTMLElement>('.hero__title .word');
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (opts.reducedMotion) {
    tl.progress(1);
    return { timeline: tl, finish: () => {} };
  }

  tl.from(hero.querySelector('.hero__eyebrow'), { autoAlpha: 0, y: 14, duration: 0.8 }, 0.2)
    .from(
      words,
      { yPercent: 110, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out' },
      0.4,
    )
    .from(hero.querySelector('.hero__sub'), { autoAlpha: 0, y: 18, duration: 0.9 }, 1.3)
    .from(hero.querySelectorAll('.hero__meta span'), { autoAlpha: 0, y: 10, duration: 0.7, stagger: 0.1 }, 1.7)
    .from(hero.querySelector('.hero__scroll'), { autoAlpha: 0, duration: 0.8 }, 2.0);

  return {
    timeline: tl,
    finish() {
      tl.progress(1);
    },
  };
}
