/**
 * Step 2: optimise the raw models with glTF-Transform
 * (https://gltf-transform.dev/): weld → dedup → draco.
 * prune() is deliberately NOT used: with the installed glTF-Transform 4.x it
 * removed valid metallicRoughness texture slots (verified; see
 * docs/3d-asset-pipeline.md). Morph targets and animations are kept;
 * verify-models.ts checks materials, textures, UVs and animations after.
 * Input: build/.raw/models/**.raw.glb → Output: public/models/**.glb
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRDracoMeshCompression } from '@gltf-transform/extensions';
import { dedup, draco, weld } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..');
const IN = resolve(ROOT, 'build/.raw/models');
const OUT = resolve(ROOT, 'public/models');

function rawFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? rawFiles(p) : p.endsWith('.raw.glb') ? [p] : [];
  });
}

async function main() {
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'draco3d.encoder': await draco3d.createEncoderModule(),
      'draco3d.decoder': await draco3d.createDecoderModule(),
    });
  let total = { before: 0, after: 0 };
  for (const file of rawFiles(IN)) {
    const rel = relative(IN, file).replace(/\.raw\.glb$/, '.glb');
    const out = resolve(OUT, rel);
    mkdirSync(dirname(out), { recursive: true });
    const doc = await io.read(file);
    await doc.transform(weld(), dedup(), draco({ method: 'edgebreaker' }));
    doc.createExtension(KHRDracoMeshCompression).setRequired(false);
    await io.write(out, doc);
    const b = statSync(file).size, a = statSync(out).size;
    total = { before: total.before + b, after: total.after + a };
    console.log(`[optimize] ${rel}: ${(b / 1024).toFixed(1)} KB → ${(a / 1024).toFixed(1)} KB`);
  }
  console.log(`[optimize] total ${(total.before / 1024).toFixed(1)} KB → ${(total.after / 1024).toFixed(1)} KB`);
}

main().catch((err) => { console.error(err); process.exit(1); });
