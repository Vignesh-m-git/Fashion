# 3D Asset Pipeline

## Stages

```
npm run make-sample   build/make-sample-asset.ts
                      → build/.raw/fabric-drape.raw.glb        (420 KB, uncompressed, git-ignored)

npm run optimize      build/optimize-assets.ts
                      → public/models/fabric-drape.glb         (36 KB, Draco, committed)

npm run build         copies public/ → dist/, copies Draco decoder → dist/draco/gltf/
```

`npm run make-sample` and `npm run optimize` are only needed when the model changes. The optimised GLB is committed because it is small and needed by the build.

## Stage 1: raw generation

`build/make-sample-asset.ts` builds the GLB with glTF-Transform's `Document` API. No Three.js is needed at build time.

- Geometry: a 120 × 80 subdivided grid (≈ 9,900 vertices) with pleat displacement. It is deliberately dense so the optimiser has real work to do.
- Material: `SilkDrape`, base colour burgundy, roughness 0.55, metalness 0.2.
- Attributes: POSITION, NORMAL, TEXCOORD_0 and indices (Uint16, or Uint32 above 65,535).

The model is an abstract drape used as a material stand-in. It is not a Fashion Outfits garment.

## Stage 2: optimisation

Transform order (`doc.transform(...)`):

| # | Transform | Purpose |
| --- | --- | --- |
| 1 | `weld()` | Merge coincident vertices |
| 2 | `dedup()` | Share identical accessors, materials and textures |
| 3 | `prune()` | Remove unused data (2 accessors pruned in the sample run) |
| 4 | `resample()` | Remove redundant animation keyframes (no-op on this static mesh; kept for reuse) |
| 5 | `quantize()` | 16-bit positions and UVs, 8-bit normals (KHR_mesh_quantization) |
| 6 | `draco({ method: 'edgebreaker' })` | KHR_draco_mesh_compression |

Extension registration: `ALL_EXTENSIONS`. Encoder and decoder are supplied via `registerDependencies` with `draco3dgltf`. The Draco extension is marked `required`, so loaders must use the decoder.

Measured result: **419.9 KB → 36.3 KB (−91.4%)**. The optimiser prints this on every run.

### Textures (not yet in the pipeline)

`textureCompress()` needs an encoder. Options:

- `sharp` for WebP. This has a native binary, so it is not added until real photographs exist.
- KTX2/Basis via `toktx` for GPU-compressed textures. Requires an external binary.

Plan for real product models: WebP at 1600 px for hero and detail, 800 px for thumbnails, quality 80, and KTX2 for any texture that is sampled in the 3D scene. Add `textureCompress` to the `doc.transform` chain at that point.

## Stage 3: delivery

- `public/models/fabric-drape.glb` is copied to `dist/models/`.
- `public/` is copied as-is. The Draco decoder comes from `three/examples/jsm/libs/draco/gltf/` (`draco_decoder.wasm`, `draco_decoder.js`, `draco_wasm_wrapper.js`).
- Cache: the static server sets `max-age=300` for production. For a CDN, set immutable caching on hashed assets and a short TTL on HTML. Hashed JS and CSS names are not used yet (see `deployment.md`).
- The craft scene loads the GLB only when its section is near the viewport and the device is not `low` tier.

## Adding a real model

1. Export from the DCC tool as GLB, with Y-up, metres, and a single scene.
2. Place it in `build/.raw/`, then add it to a new optimise step in `build/optimize-assets.ts`.
3. Run `npm run optimize`, check the printed size, and commit the output.
4. Update `modelUrl` in `src/main.ts`.
5. Check the file in the browser at 360 px mobile width. Target under 2 MB for the first GLB, and under 300 KB for anything on the critical path.

## Verification

- Pipeline run: both scripts exit 0. The optimised file loads as a GLB in the build's own output.
- Browser load with DRACOLoader: not run here (no browser). The decoder files are served with HTTP 200 and the GLB with HTTP 200 (see `performance-report.md`).
