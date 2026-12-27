# GSAP Animation Specification

GSAP 3.15.1 with ScrollTrigger. Registered once in `src/motion/scroll.ts`.

## Principles

1. **Content first.** Every animated element is visible in HTML. Animations animate from a hidden state only when JavaScript and motion are both enabled.
2. **Purpose over decoration.** Each animation answers one of: reveal, guide, or explain. The brief's "suspense" is delivered by a delayed fabric unfold, not by blocking the page.
3. **One clock.** GSAP's ticker drives Lenis and all tweens.
4. **Cheap properties.** Only `transform` and `opacity` are animated, so the compositor can run them.

## Timelines

### Intro (`motion/intro.ts`, section 01)

| Time (s) | Target | Properties | Ease |
| --- | --- | --- | --- |
| 0.2 | Eyebrow | opacity, y 14 px | power3.out, 0.8 s |
| 0.4 | Headline words (stagger 0.12) | yPercent 110 → 0, opacity | expo.out, 1.2 s |
| 1.3 | Subline | opacity, y 18 px | power3.out, 0.9 s |
| 1.7 | Meta items (stagger 0.1) | opacity, y 10 px | power3.out, 0.7 s |
| 2.0 | Scroll cue | opacity | power3.out, 0.8 s |

Total ≈ 2.8 s, but the headline is readable at 0.4 s. Skip sets `progress(1)`.

### Fabric unfold (`three/heroScene.ts`)

`gsap.to(uniforms.uUnfold, { value: 1, duration: 3.4, ease: 'power3.inOut' })`. It starts after the scene mounts, which is when the 3D loads, not when the intro starts. Skip sets the uniform to 1. Reduced motion sets duration 0.

### Hero parallax

`gsap.quickTo(camera.position, 'x'|'y', { duration: 1.2, ease: 'power3.out' })`. Called only on `pointermove` with a mouse. Touch is ignored.

### Hero lift (ScrollTrigger)

`ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', scrub: true, onUpdate })`. Progress is passed to `setScrollLift`, which drives the fabric's `y` and `z`.

### Craft scrub (ScrollTrigger)

`ScrollTrigger.create({ trigger: craftSection, start: 'top 80%', end: 'bottom 40%', scrub: 0.8 })`. The camera lerps toward `6.5 − 3.6·p` each frame. The lerp factor is `min(1, dt·6)`, so the motion does not depend on frame rate.

### Reveals (`ui/reveal.ts`)

`[data-reveal]` elements get `.is-in` when they enter the viewport, using an IntersectionObserver with `rootMargin: 0 0 -12% 0` and threshold 0.12. This is CSS-transitioned (0.9 s, `--ease`), not GSAP. It is cheaper for many small elements, and the brief asks for avoiding unnecessary animation. GSAP is kept for the sequenced and scrubbed work.

## Scroll integration with Lenis

- Lenis is created with `autoRaf: false`. GSAP's ticker calls `lenis.raf(time * 1000)`.
- `lenis.on('scroll', ScrollTrigger.update)` keeps trigger positions correct.
- `gsap.ticker.lagSmoothing(0)` prevents jumps after a stall.
- Anchor clicks call `lenis.scrollTo(target, { offset: -72, duration: 1.4 })`. Without Lenis they fall back to `scrollIntoView`.

## Motion budget

| Category | Limit |
| --- | --- |
| Simultaneous tweens on the homepage | ≤ 6 at any point (intro + unfold + parallax) |
| Continuous loops | Scroll cue, marquee (CSS), hero shader time. The marquee pauses under reduced motion. |
| Durations | 0.3–1.4 s for UI, up to 3.4 s for the hero reveal |

## Reduced motion

`prefers-reduced-motion: reduce` does the following:

- CSS: transitions and animations are reduced to 0.001 ms. Reveal elements show at full opacity.
- JS: no Lenis, intro jumps to the end, hero unfold is instant, parallax is off, the shader time is frozen, the craft camera stays at the wide pose.

## Testing status

Timelines were reviewed against the GSAP docs (`timeline`, `from`, `stagger`, `quickTo`, `ScrollTrigger.create`, `scrub`). Visual timing was not run in a browser in this sandbox. Verify on a device before sign-off.
