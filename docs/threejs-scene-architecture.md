# Three.js Scene Architecture

Scope: two scenes, one shared renderer factory, one shared texture helper. Both scenes are dynamic imports.

## Why Three.js here (and where it is not used)

Used where the 3D form carries meaning:

1. **Hero (section 01)**: the brand's opening image is cloth unfolding. The fabric is a subdivided plane whose pleats relax as `uUnfold` goes 0 → 1, which is the "fabric unfolds to reveal the identity" concept from the brief.
2. **Craftsmanship (section 05)**: scroll moves the camera from a wide drape to a close, grazing-light inspection of woven silk. This is the "see the thread" moment the brief asks for.

Not used: product pages, collections, editorial and footer. Product photography must represent the real garment, and a 3D stand-in would misrepresent it. Those sections stay HTML and images.

## Files

| File | Role |
| --- | --- |
| `src/three/renderer.ts` | `createManagedRenderer`, `disposeObject` |
| `src/three/textures.ts` | `createSilkTexture` (abstract weave, not a product pattern) |
| `src/three/heroScene.ts` | `mountHeroScene` (ShaderMaterial plane) |
| `src/three/craftScene.ts` | `mountCraftScene` (GLB + Draco, scroll scrub) |
| `src/lib/perf.ts` | `createFpsSampler` for adaptive quality |
| `src/lib/capabilities.ts` | `detectWebGL`, `detectCapabilities` (tier, maxDpr) |

## Lifecycle

```
main.ts
  └─ requestIdleCallback ─► import('./three/heroScene')
        mountHeroScene(canvas, { maxDpr, reducedMotion, segments })
          ├─ createManagedRenderer  → WebGLRenderer, IO(visible), visibilitychange, webglcontextlost
          ├─ PlaneGeometry + ShaderMaterial + CanvasTexture
          ├─ ResizeObserver → resize + camera framing (portrait: z = 12.5)
          ├─ gsap.quickTo (camera parallax, mouse only)
          ├─ onFrame → uTime, FPS sampler
          └─ returns HeroHandle { unfold(), setUnfold(), setScrollLift(), dispose() }
  └─ ScrollTrigger(hero, scrub) → handle.setScrollLift(progress)

  └─ IntersectionObserver(craft, rootMargin 300px) ─► import('./three/craftScene')
        mountCraftScene(canvas, trigger, {...})
          ├─ GLTFLoader + DRACOLoader('/draco/gltf/') → loadAsync('/models/fabric-drape.glb')
          ├─ MeshStandardMaterial(map: silk) applied to every mesh
          ├─ ScrollTrigger.create({ trigger, scrub: 0.8 }) → state.p
          └─ onFrame → camera z lerp, rotation from p
```

Dispose on teardown: hero calls `dispose()` on pointer and resize listeners, the ResizeObserver, the frame subscription, geometry, material, texture and the renderer. The craft scene is disposed on `pagehide`. Its GLTF `DRACOLoader` is disposed right after loading, since its worker is no longer needed.

## Renderer policy

| Concern | Policy |
| --- | --- |
| Pixel ratio | `min(devicePixelRatio, maxDpr) × qualityScale`, floor 0.5. `maxDpr`: high 2, mid 1.5, low 1. |
| Adaptive quality | `createFpsSampler` (2 s window). Under 45 FPS, scale drops to 0.7 once. Not restored. |
| Frame loop | Runs only while the canvas intersects (100 px margin) and the document is visible. |
| Antialiasing | Off. The soft fabric motion hides edges, and MSAA costs fill rate on mobile. |
| Tone mapping | ACES filmic, exposure 1.05, sRGB output. |
| Geometry density | Hero segments 128 × 77 (desktop/mid), 48 × 29 (low tier). |
| Context loss | Stops loop, removes `webgl-ready`, CSS fallback remains. |
| Failed load | `.catch` removes `webgl-ready`. No console error is raised. |

## Tiers

`detectCapabilities()` returns `tier`:

- **low**: no WebGL2, ≤ 2 GB memory, ≤ 2 cores, or Save-Data on. The hero still runs with reduced segments. The craft scene is not loaded.
- **mid**: coarse pointer, ≤ 4 GB memory, or ≤ 4 cores.
- **high**: everything else.

Reduced motion: hero unfold is instant, time is frozen (`uTime = 0`), parallax is disabled, and the craft camera sits at the wide pose.

## Shader notes

Hero vertex shader: horizontal compression (`mix(0.22, 1, unfold)`), pleat displacement `sin(x*5+1.3)*0.9*fold`, a gentle wave once open, and a scroll lift on `y` and `z`. Normals are approximated analytically from the pleat derivative, not from `normalMatrix`, because the cloth faces the camera and the approximation is visually sufficient. This is documented as an approximation, not a physical simulation.

Hero fragment shader: diffuse from a warm key light, a gold sheen term from `1 - |n.z|`, folds darkened by `vFold`, and a vignette.

## Verification status

- TypeScript: passes (`npm run typecheck`).
- Shaders: not compiled in this sandbox (no GPU or browser). A compile failure would fall back to CSS, but must be checked on a real device before launch.
- Scene output: not visually verified.
