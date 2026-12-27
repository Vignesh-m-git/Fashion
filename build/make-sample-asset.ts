/**
 * Step 1 of the 3D asset pipeline: create a RAW, unoptimised sample GLB.
 *
 * The model is an abstract draped fabric panel (a subdivided grid with
 * pleat-like displacement). It is a stand-in for the craftsmanship scene and
 * is NOT a depiction of any real Fashion Outfits garment or embroidery.
 *
 * Built with glTF-Transform's Document API (no Three.js needed at build time).
 * Output: build/.raw/fabric-drape.raw.glb  (then optimised by optimize-assets.ts)
 */
import { Document, NodeIO } from '@gltf-transform/core';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = resolve(ROOT, 'build/.raw/fabric-drape.raw.glb');

const COLS = 120; // deliberately dense so the optimiser has real work to do
const ROWS = 80;
const W = 4.0;
const H = 2.6;

function buildDrape(doc: Document) {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const height = (x: number, y: number) =>
    Math.sin(x * 5.0 + 1.3) * 0.16 * (1 - y * 0.2) + Math.sin(y * 7.0) * 0.05;

  for (let j = 0; j <= ROWS; j++) {
    for (let i = 0; i <= COLS; i++) {
      const u = i / COLS;
      const v = j / ROWS;
      const x = (u - 0.5) * W;
      const y = (v - 0.5) * H;
      const z = height(x, v);
      positions.push(x, y, z);
      uvs.push(u, v);
      // Finite-difference normal
      const e = 0.01;
      const dzdx = (height(x + e, v) - height(x - e, v)) / (2 * e);
      const dzdy = (height(x, v + e / H) - height(x, v - e / H)) / (2 * e);
      const n = [-dzdx, -dzdy, 1];
      const len = Math.hypot(n[0], n[1], n[2]);
      normals.push(n[0] / len, n[1] / len, n[2] / len);
    }
  }
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const a = j * (COLS + 1) + i;
      const b = a + 1;
      const c = a + (COLS + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const buffer = doc.createBuffer('main');
  const pos = doc.createAccessor('POSITION').setType('VEC3').setArray(new Float32Array(positions)).setBuffer(buffer);
  const nor = doc.createAccessor('NORMAL').setType('VEC3').setArray(new Float32Array(normals)).setBuffer(buffer);
  const uv = doc.createAccessor('TEXCOORD_0').setType('VEC2').setArray(new Float32Array(uvs)).setBuffer(buffer);
  const idx = doc.createAccessor('indices').setType('SCALAR').setArray(
    (indices.length > 65535 ? new Uint32Array(indices) : new Uint16Array(indices)),
  ).setBuffer(buffer);

  const material = doc
    .createMaterial('SilkDrape')
    .setBaseColorFactor([0.43, 0.1, 0.16, 1])
    .setRoughnessFactor(0.55)
    .setMetallicFactor(0.2);

  const prim = doc.createPrimitive().setAttribute('POSITION', pos).setAttribute('NORMAL', nor)
    .setAttribute('TEXCOORD_0', uv).setIndices(idx).setMaterial(material);
  const mesh = doc.createMesh('FabricDrape').addPrimitive(prim);
  const node = doc.createNode('FabricDrape').setMesh(mesh);
  const scene = doc.createScene('Scene').addChild(node);
  doc.getRoot().setDefaultScene(scene);
}

async function main() {
  mkdirSync(dirname(OUT), { recursive: true });
  const doc = new Document();
  doc.getRoot().getAsset().generator = 'Fashion Outfits sample pipeline';
  buildDrape(doc);
  await new NodeIO().write(OUT, doc);
  console.log(`[make-sample] wrote ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
