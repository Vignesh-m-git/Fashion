# Hero Section — Three.js 3D Plan

Status: **plan only**. The current hero (`src/three/heroScene.ts`) is a subdivided plane with a
ShaderMaterial that relaxes folds as `uUnfold` goes 0→1. This document describes how to make
it a real cinematic 3D fabric scene without blocking first paint or the LCP target.

## 1. Goals

- A full-screen, cinematic silk fabric that unfolds on load and responds to scroll (Lenis).
- A static image (`public/images/hero/hero-bridal-1280x720` AVIF/WebP) is the LCP element and the
  permanent fallback. The 3D layer is progressive enhancement.
- No forced loading screen. The skip control stays available at all times.

## 2. Scene composition

| Layer | Content | Source |
|---|---|---|
| Backdrop | Dark burgundy gradient plane, no geometry detail | `bg-burgundy-cinematic` (static) |
| Cloth | Burgundy silk, 96×64 subdivided mesh, unfold + sway | `public/models/silk-fabric.glb` (planned) or procedural plane |
| Light | One key light (warm ivory), one rim light (champagne gold), ambient fill | Three.js lights |
| Particles | ≤ 120 dust motes, desktop/high tier only | `Points`, disposed on teardown |

Camera: perspective, 35 mm equivalent, fixed position. Responsive framing: on portrait viewports
the cloth is rotated 90° and the camera pulls back so the drape fills the height.

## 3. Animation

- **Intro (GSAP timeline, owned by `src/motion/intro.ts`):** `uUnfold` 0→1 over ~2.4 s, ease
  `power2.inOut`; text reveal starts at 60% of the timeline.
- **Scroll (Lenis → ScrollTrigger):** progress 0→0.4 of the hero lifts the cloth
  (`setScrollLift`) and dims the rim light. Above 0.4 the scene is paused.
- **Pointer (desktop only):** `gsap.quickTo` nudges the camera by ≤ 2°. Disabled on touch.
- **Reduced motion:** `setUnfold(1)` immediately. No sway, no particles, no scroll lift.

## 4. Performance and fallbacks

- Loaded with a dynamic `import()` after the hero text is visible. The static image is shown
  until the first rendered frame is ready (`renderer.ts` handles the swap).
- Pixel ratio: high tier max 2, mid 1.5, low 1. Cloth segments drop to 48×32 on the low tier.
- The render loop runs only while the hero is in the viewport (IntersectionObserver) and the
  tab is visible.
- WebGL unavailable, or capability tier low with `saveData`: the 3D layer is never created.
  The static image remains.
- Frame-time sampler (`src/lib/perf.ts`) lowers DPR one step if the average frame time stays
  above 24 ms for 2 s.

## 5. Asset dependencies

1. `public/models/silk-fabric.glb`: Blender cloth bake, glTF-Transform optimised
   (Draco, KTX2 maps). **Not yet produced.** The procedural plane is used until it exists.
2. Normal and roughness maps for silk: `public/textures/silk/` (planned).
3. Hero still frame: already encoded (`hero-bridal-1280x720`).

## 6. Disposal

`createManagedRenderer` owns the renderer. Geometry, material, textures and the particle
`Points` are disposed on `dispose()`. The renderer's `forceContextLoss()` runs when the
hero unmounts (not used on the main page, but kept for the test harness).

## 7. Acceptance checks

- LCP element is the static hero image, not the canvas.
- No console errors when WebGL is disabled (`?nowebgl` test flag in QA).
- Frame time on the mid-tier profile stays under 16.7 ms during the intro.
- Reduced-motion users see the final drape with no animation loop running.
