/**
 * Verifies GLB files: geometry attributes, materials and textures, morph
 * targets, animations, bounding boxes and NaN values. Usage:
 *   npx tsx build/models/verify-models.ts <dir> [label]
 * Exits non-zero if any check fails. Writes a markdown report next to the label.
 */
import { NodeIO, type Document, type Material } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import { readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..');
const dirArg = resolve(ROOT, process.argv[2] ?? 'public/models');
const label = process.argv[3] ?? 'final';

interface Row { file: string; bytes: number; meshes: number; prims: number; verts: number; tris: number; materials: string[]; textures: number; uvOk: boolean; normalsOk: boolean; morphTargets: number; animations: string[]; bbox: string; nanFree: boolean; issues: string[]; }

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.glb') ? [p] : [];
  });
}

async function check(file: string): Promise<Row> {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
  });
  const doc: Document = await io.read(file);
  const issues: string[] = [];
  let verts = 0, tris = 0, prims = 0, morph = 0, uvOk = true, normalsOk = true, nanFree = true;
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  const meshes = doc.getRoot().listMeshes();
  for (const mesh of meshes) {
    for (const p of mesh.listPrimitives()) {
      prims++;
      const pos = p.getAttribute('POSITION');
      if (!pos) { issues.push(`${mesh.getName()}: no POSITION`); continue; }
      if (!p.getAttribute('TEXCOORD_0')) uvOk = false;
      if (!p.getAttribute('NORMAL')) normalsOk = false;
      if (!p.getMaterial()) issues.push(`${mesh.getName()}: primitive without material`);
      const arr = pos.getArray()!;
      verts += pos.getCount();
      for (let i = 0; i < arr.length; i += 3) {
        for (let k = 0; k < 3; k++) {
          const v = arr[i + k];
          if (!Number.isFinite(v)) nanFree = false;
          min[k] = Math.min(min[k], v); max[k] = Math.max(max[k], v);
        }
      }
      const idx = p.getIndices();
      tris += idx ? idx.getCount() / 3 : pos.getCount() / 3;
      morph += p.listTargets().length;
      // degenerate-free check on index range
      if (idx) {
        const n = pos.getCount();
        for (let i = 0; i < idx.getCount(); i++) if (idx.getScalar(i) >= n) { issues.push(`${mesh.getName()}: index out of range`); break; }
      }
    }
  }
  const mats: Material[] = doc.getRoot().listMaterials();
  let textures = 0;
  for (const m of mats) {
    for (const t of [m.getBaseColorTexture(), m.getNormalTexture(), m.getMetallicRoughnessTexture()]) {
      if (t) {
        textures++;
        if (!t.getImage() || t.getImage()!.byteLength === 0) issues.push(`${m.getName()}: empty texture image`);
      }
    }
  }
  const anims = doc.getRoot().listAnimations().map((a) => {
    const chans = a.listChannels();
    for (const c of chans) if (!c.getTargetNode()) issues.push(`${a.getName()}: channel without target`);
    return `${a.getName()} (${chans.map((c) => c.getTargetPath()).join(',')}, ${a.listSamplers()[0]?.getInput()?.getCount() ?? 0} keys)`;
  });
  if (!nanFree) issues.push('NaN/Infinity in positions');
  if (verts === 0) issues.push('no vertices');
  const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]].map((v) => (Number.isFinite(v) ? v : 0));
  return {
    file: relative(ROOT, file), bytes: statSync(file).size, meshes: meshes.length, prims, verts, tris: Math.round(tris),
    materials: mats.map((m) => m.getName()), textures, uvOk, normalsOk, morphTargets: morph, animations: anims,
    bbox: size.map((v) => v.toFixed(3)).join(' × ') + ' m', nanFree, issues,
  };
}

async function main() {
  const files = walk(dirArg).sort();
  if (files.length === 0) { console.error(`No GLB in ${dirArg}`); process.exit(1); }
  const rows: Row[] = [];
  for (const f of files) rows.push(await check(f));
  const lines = [
    `# Model verification: ${label}`, '', `Directory: \`${relative(ROOT, dirArg)}\``, '',
    '| File | Bytes | Meshes | Prims | Verts | Tris | UV | Normals | Morph | Materials | Textures | Animations | Bounds | Issues |',
    '|---|---:|---:|---:|---:|---:|:-:|:-:|---:|---|---:|---|---|---|',
  ];
  let failed = 0;
  for (const r of rows) {
    if (r.issues.length) failed++;
    lines.push(`| ${r.file} | ${r.bytes} | ${r.meshes} | ${r.prims} | ${r.verts} | ${r.tris} | ${r.uvOk ? 'yes' : 'NO'} | ${r.normalsOk ? 'yes' : 'NO'} | ${r.morphTargets} | ${r.materials.join(', ')} | ${r.textures} | ${r.animations.join('; ') || '—'} | ${r.bbox} | ${r.issues.join('; ') || 'none'} |`);
  }
  lines.push('', `Files checked: ${rows.length}. Files with issues: ${failed}.`);
  const outFile = resolve(ROOT, 'docs/qa', `model-verification-${label}.md`);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, lines.join('\n') + '\n');
  console.log(lines.join('\n'));
  if (failed > 0) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
