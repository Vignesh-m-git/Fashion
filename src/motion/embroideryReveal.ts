/**
 * Embroidery reveal (craftsmanship section).
 *
 * As the section scrolls through the viewport, the live 3D canvas wipes in over
 * the sample photograph (clip-path, scrubbed by ScrollTrigger) and the photo
 * fades back. With reduced motion the canvas is shown without the wipe.
 */
import { gsap, ScrollTrigger } from './scroll';

export function initEmbroideryReveal(section: HTMLElement, canvas: HTMLElement, photo: HTMLElement | null, reducedMotion: boolean): () => void {
  if (reducedMotion) {
    canvas.style.opacity = '1';
    return () => {};
  }
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top 75%',
      end: 'center 35%',
      scrub: 0.8,
    },
  });
  tl.fromTo(canvas, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, 0);
  if (photo) tl.to(photo, { opacity: 0.25, duration: 1 }, 0);
  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    ScrollTrigger.refresh();
  };
}
