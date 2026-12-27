/**
 * Step 2 of the 3D asset pipeline: optimise the raw GLB for browser delivery
 * using glTF-Transform (v4) — https://gltf-transform.dev/
 *
 * Transforms applied (order matters):
 *   weld → dedup → prune → resample → quantize → draco
 *  - weld/dedup/prune: merge duplicate vertices, shared accessors, unused data.
 *  - resample: removes redundant keyframes (no-op for static meshes, kept for pipeline reuse).
 *  - quantize: 16-bit positions/UVs, 8-bit normals (KHR_mesh_quantization).
 *  - draco: KHR_draco_mesh_compression (Draco is decoded by three.js DRACOLoader).
 *
 * Texture compression (WebP/KTX2) is intentionally NOT in this sample because
 * the sample has no textures and the WebP encoder (sharp) is not a project
 * dependency. For real product models, add textureCompress({ encoder: sharp,
 * targetFormat: 'webp' }) — see docs/3d-asset-pipeline.md.
 *
 * Input:  build/.raw/fabric-drape.raw.glb
 * Output: public/models/fabric-drape.glb
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRDracoMeshCompression } from '@gltf-transform/extensions';
import { dedup, draco, prune, quantize, resample, weld } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const IN = resolve(ROOT, 'build/.raw/fabric-drape.raw.glb');
const OUT = resolve(ROOT, 'public/models/fabric-drape.glb');

async function main() {
  if (!existsSync(IN)) {
    throw new Error(`Missing ${IN}. Run "npm run make-sample" first.`);
  }
  mkdirSync(dirname(OUT), { recursive: true });

  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'draco3d.encoder': await draco3d.createEncoderModule(),
      'draco3d.decoder': await draco3d.createDecoderModule(),
    });

  const doc = await io.read(IN);
  const before = statSync(IN).size;

  await doc.transform(
    weld(),
    dedup(),
    prune(),
    resample(),
    quantize(),
    draco({ method: 'edgebreaker' }),
  );

  // Make sure the extension is declared so three.js DRACOLoader is used.
  doc.createExtension(KHRDracoMeshCompression).setRequired(true);

  await io.write(OUT, doc);
  const after = statSync(OUT).size;
  const pct = (((before - after) / before) * 100).toFixed(1);
  console.log(
    `[optimize] ${(before / 1024).toFixed(1)} KB → ${(after / 1024).toFixed(1)} KB (−${pct}%) → ${OUT}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
