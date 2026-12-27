/**
 * Scroll reveals driven by IntersectionObserver (no scroll listeners).
 * Elements are visible by default in HTML; the `html.js` class enables the
 * hidden starting state, so no-JS and reduced-motion users never see blanks.
 */
import { onIntersect } from '../lib/lazy';

export function initReveals(root: ParentNode = document): void {
  const els = root.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-split]');
  els.forEach((el) => {
    onIntersect(
      el,
      () => el.classList.add('is-in'),
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    );
  });
}
