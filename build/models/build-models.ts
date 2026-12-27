/**
 * Step 1 of the 3D pipeline: build the raw models and textures.
 * Run with `npx tsx build/models/build-models.ts`. Then `optimize-models.ts`.
 * All models are DEMONSTRATION assets (see lib.ts header).
 */
import { Document } from '@gltf-transform/core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  type Rgb, type Vec3, box, delta, faceTo, fbm, gridMesh, lathe, material, meshNode,
  newScene, pbrTextures, tube, writeRaw, type PbrMaps, type PbrSpec, RAW_DIR, mainBuffer,
} from './lib';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/* ------------------------------------------------------ embroidery field */

type Pt = [number, number];

/** Gold vine embroidery on burgundy silk, with purple/green stones. Height in 0..1. */
function embroideryFields(size: number): { rgb: Float32Array; mr: Float32Array; h: Float32Array } {
  const specs = [
    { bx: 0.12, by: 0.92, a: -1.2, L: 0.9, A: 0.05, f: 1.5, ph: 0 },
    { bx: 0.5, by: 0.96, a: -1.57, L: 0.85, A: 0.06, f: 2, ph: 1 },
    { bx: 0.88, by: 0.92, a: -1.9, L: 0.9, A: 0.05, f: 1.5, ph: 2 },
    { bx: 0.3, by: 0.06, a: 1.0, L: 0.6, A: 0.04, f: 1.2, ph: 0.5 },
    { bx: 0.72, by: 0.06, a: 1.9, L: 0.6, A: 0.04, f: 1.2, ph: 3 },
  ];
  const vine: Pt[] = [];
  const leaves: Pt[] = [];
  for (const s of specs) {
    const pts: Pt[] = [];
    for (let i = 0; i <= 240; i++) {
      const t = i / 240;
      const sway = s.A * Math.sin(s.f * t * Math.PI * 2 + s.ph);
      pts.push([s.bx + t * s.L * Math.cos(s.a) - sway * Math.sin(s.a), s.by + t * s.L * Math.sin(s.a) + sway * Math.cos(s.a)]);
    }
    vine.push(...pts);
    for (let i = 10; i < pts.length - 10; i += 20) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i + 1];
      const tl = Math.hypot(x1 - x0, y1 - y0) || 1;
      const nx = -(y1 - y0) / tl, ny = (x1 - x0) / tl;
      leaves.push([pts[i][0] + nx * 0.014, pts[i][1] + ny * 0.014], [pts[i][0] - nx * 0.014, pts[i][1] - ny * 0.014]);
    }
  }
  const stones: { c: Pt; purple: boolean }[] = [];
  for (let k = 0; k < 14; k++) {
    stones.push({ c: [0.15 + 0.7 * (((k * 37) % 13) / 13), 0.2 + 0.6 * (((k * 53) % 11) / 11)], purple: k % 2 === 0 });
  }
  const rgb = new Float32Array(size * size * 3), mr = new Float32Array(size * size * 3), h = new Float32Array(size * size);
  const nearest = (pts: Pt[], x: number, y: number) => {
    let best = Infinity;
    for (const [px, py] of pts) { const d = (px - x) * (px - x) + (py - y) * (py - y); if (d < best) best = d; }
    return Math.sqrt(best);
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size, v = (y + 0.5) / size;
      const dv = nearest(vine, u, v);
      const hv = Math.sqrt(Math.max(0, 1 - (dv / 0.0065) ** 2));
      const dl = nearest(leaves, u, v);
      const hl = 0.9 * Math.sqrt(Math.max(0, 1 - (dl / 0.011) ** 2));
      let hs = 0, stoneRgb: Rgb | null = null;
      for (const st of stones) {
        const ds = Math.hypot(u - st.c[0], v - st.c[1]);
        const hh = Math.sqrt(Math.max(0, 1 - (ds / 0.012) ** 2));
        if (hh > hs) {
          hs = hh;
          const facet = 0.75 + 0.25 * Math.cos(Math.atan2(v - st.c[1], u - st.c[0]) * 8);
          stoneRgb = st.purple ? [0.45 * facet, 0.15 * facet, 0.6 * facet] : [0.1 * facet, 0.5 * facet, 0.32 * facet];
        }
      }
      const gold = clamp01(Math.max(hv, hl) * 1.2);
      const shimmer = 0.92 + 0.08 * fbm(u * 90, v * 90, 5);
      const silk: Rgb = [0.36, 0.07, 0.13].map((c) => c * (0.9 + 0.1 * fbm(u * 8, v * 8, 2))) as Rgb;
      const goldRgb: Rgb = [0.86 * shimmer, 0.7 * shimmer, 0.36 * shimmer];
      let col: Rgb = silk.map((c, i) => c * (1 - gold) + goldRgb[i] * gold) as Rgb;
      let m: Rgb = [0, 0.42, 0];
      m = [0, 0.42 * (1 - gold) + 0.28 * gold, gold];
      if (hs > 0.05 && hs > gold && stoneRgb) { col = stoneRgb; m = [0, 0.08, 0]; }
      const k = y * size + x;
      rgb.set(col, k * 3); mr.set(m, k * 3);
      h[k] = Math.max(gold, hs * 0.6);
    }
  }
  return { rgb, mr, h };
}

function sampleField(f: Float32Array, size: number, u: number, v: number): Rgb {
  const x = Math.min(size - 1, Math.max(0, Math.floor(u * size)));
  const y = Math.min(size - 1, Math.max(0, Math.floor(v * size)));
  const k = (y * size + x) * 3;
  return [f[k], f[k + 1], f[k + 2]];
}

async function embroideryMaps(doc: Document, size = 512): Promise<PbrMaps> {
  const e = embroideryFields(size);
  const spec: PbrSpec = {
    rel: 'embroidery/gold-vine-burgundy', size,
    color: (u, v) => sampleField(e.rgb, size, u, v),
    mr: (u, v) => sampleField(e.mr, size, u, v),
    height: e.h, normalStrength: 3,
  };
  return pbrTextures(doc, spec);
}

/* ---------------------------------------------------------- silk fabric */

const silkColor = (u: number, v: number): Rgb => {
  const px = u * 512, py = v * 512;
  const weave = 0.5 + 0.5 * Math.sin((px * Math.PI * 2) / 3) * Math.sin((py * Math.PI * 2) / 3);
  const n = fbm(u * 6, v * 6, 1);
  const k = 0.82 + 0.1 * weave + 0.12 * n;
  return [0.36 * k, 0.07 * k, 0.13 * k];
};
const silkMr = (u: number, v: number): Rgb => [0, 0.3 + 0.08 * fbm(u * 6, v * 6, 1), 0];

async function buildSilk(): Promise<Document> {
  const doc = new Document();
  const size = 512;
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    h[y * size + x] = 0.5 + 0.5 * Math.sin((x * Math.PI * 2) / 3) * Math.sin((y * Math.PI * 2) / 3);
  }
  const maps = await pbrTextures(doc, { rel: 'silk/burgundy-silk', size, color: silkColor, mr: silkMr, height: h, normalStrength: 1.5 });
  const mat = material(doc, 'burgundy-silk', { rough: 0.38, maps, doubleSided: true });

  const W = 3.0, H = 2.0, NX = 110, NY = 70;
  // Folded (base) state: gathered and pleated. Unfolded state is the morph target.
  const folded = gridMesh(NX, NY, (u, v) => {
    const x = (u - 0.5) * W, y = (v - 0.5) * H;
    return [x * 0.3, y * 0.92 + 0.04 * Math.sin(x * 11), 0.26 * Math.abs(Math.sin(x * 4.2)) + 0.03 * Math.sin(y * 9)];
  });
  const open = gridMesh(NX, NY, (u, v) => {
    const x = (u - 0.5) * W, y = (v - 0.5) * H;
    return [x, y, 0.1 * Math.sin(2.2 * x + 0.6) * (0.6 + 0.2 * (y + 1)) + 0.05 * Math.sin(5.3 * y + x)];
  });
  const { node, mesh, prim } = meshNode(doc, 'silk-fabric', folded, mat);
  const d = delta(folded, open);
  const buf = mainBuffer(doc);
  const target = doc.createPrimitiveTarget('unfold')
    .setAttribute('POSITION', doc.createAccessor('unfold-dp').setType('VEC3').setArray(new Float32Array(d.dp)).setBuffer(buf))
    .setAttribute('NORMAL', doc.createAccessor('unfold-dn').setType('VEC3').setArray(new Float32Array(d.dn)).setBuffer(buf));
  prim.addTarget(target);
  mesh.setWeights([0]);

  const times = [0, 0.5, 1, 1.5, 2, 2.5, 3];
  const weights = times.map((t) => smooth(t / 3));
  const input = doc.createAccessor('unfold-times').setType('SCALAR').setArray(new Float32Array(times)).setBuffer(buf);
  const output = doc.createAccessor('unfold-weights').setType('SCALAR').setArray(new Float32Array(weights)).setBuffer(buf);
  const sampler = doc.createAnimationSampler('unfold-sampler').setInput(input).setOutput(output).setInterpolation('LINEAR');
  const channel = doc.createAnimationChannel('unfold-weights').setTargetNode(node).setTargetPath('weights').setSampler(sampler);
  doc.createAnimation('unfold').addSampler(sampler).addChannel(channel);

  newScene(doc, 'silk-scene').addChild(node);
  return doc;
}

/* ------------------------------------------------- embroidered surface */

async function buildEmbroidered(): Promise<Document> {
  const doc = new Document();
  const maps = await embroideryMaps(doc, 512);
  const mat = material(doc, 'embroidered-silk', { rough: 0.42, maps, doubleSided: false });
  const plane = gridMesh(128, 96, (u, v) => [(u - 0.5) * 1.2, (v - 0.5) * 0.8, 0]);
  const { node } = meshNode(doc, 'embroidered-surface', plane, mat);
  newScene(doc, 'embroidery-scene').addChild(node);
  return doc;
}

/* ------------------------------------------------------------ showroom */

async function buildShowroom(): Promise<Document> {
  const doc = new Document();
  const marble = await pbrTextures(doc, {
    rel: 'surfaces/ivory-marble', size: 512,
    color: (u, v) => {
      const n = fbm(u * 3, v * 3, 7);
      const vein = Math.abs(Math.sin((u * 6 + fbm(u * 4, v * 4, 9) * 5) * Math.PI));
      const c = 0.93 - 0.12 * Math.pow(vein, 8) + 0.02 * n;
      return [c, c * 0.985, c * 0.97];
    },
    mr: () => [0, 0.18, 0],
  });
  const plaster = await pbrTextures(doc, {
    rel: 'surfaces/ivory-plaster', size: 256,
    color: (u, v) => { const n = fbm(u * 10, v * 10, 3); return [0.9 - 0.04 * n, 0.86 - 0.04 * n, 0.78 - 0.04 * n]; },
    mr: () => [0, 0.85, 0],
  });
  const walnut = await pbrTextures(doc, {
    rel: 'surfaces/walnut', size: 512,
    color: (u, v) => {
      const g = 0.5 + 0.5 * Math.sin(v * 60 + fbm(u * 3, v * 3, 4) * 8);
      return [0.3 + 0.1 * g, 0.18 + 0.06 * g, 0.1 + 0.03 * g];
    },
    mr: () => [0, 0.55, 0],
  });
  const velvet = await pbrTextures(doc, {
    rel: 'fabrics/maroon-velvet', size: 256,
    color: (u, v) => [0.42, 0.09, 0.15].map((c) => c * (0.85 + 0.15 * fbm(u * 40, v * 40, 3))) as Rgb,
    mr: () => [0, 0.9, 0],
  });
  const matFloor = material(doc, 'ivory-marble', { rough: 0.18, maps: marble });
  const matWall = material(doc, 'ivory-plaster', { rough: 0.85, maps: plaster });
  const matWalnut = material(doc, 'walnut', { rough: 0.55, maps: walnut });
  const matVelvet = material(doc, 'maroon-velvet', { rough: 0.9, maps: velvet });

  const scene = newScene(doc, 'showroom-scene');
  const floor = meshNode(doc, 'showroom-floor', faceTo(gridMesh(1, 1, (u, v) => [(u - 0.5) * 8, 0, (v - 0.5) * 8]), [0, 1, 0]), matFloor);
  const back = meshNode(doc, 'showroom-wall-back', gridMesh(1, 1, (u, v) => [(u - 0.5) * 8, v * 3.2, -4]), matWall);
  const left = meshNode(doc, 'showroom-wall-left', faceTo(gridMesh(1, 1, (u, v) => [-4, v * 3.2, (u - 0.5) * 8]), [1, 0, 0]), matWall);
  scene.addChild(floor.node).addChild(back.node).addChild(left.node);
  for (const [i, x] of [-1.6, 0, 1.6].entries()) {
    const p = meshNode(doc, `plinth-0${i + 1}`, box(0.5, 0.9, 0.5), matWalnut);
    p.node.setTranslation([x, 0.45, -1]);
    const top = meshNode(doc, `velvet-top-0${i + 1}`, box(0.54, 0.03, 0.54), matVelvet);
    top.node.setTranslation([x, 0.915, -1]);
    scene.addChild(p.node).addChild(top.node);
  }
  return doc;
}

/* ------------------------------------------------------------ ornaments */

async function buildGem(name: string, base: Rgb, rel: string): Promise<Document> {
  const doc = new Document();
  const maps = await pbrTextures(doc, {
    rel, size: 256,
    color: (u, v) => {
      const facet = 0.75 + 0.25 * Math.cos(Math.atan2(v - 0.5, u - 0.5) * 8);
      return base.map((c) => c * facet) as Rgb;
    },
    mr: () => [0, 0.06, 0],
  });
  const mat = material(doc, name, { rough: 0.06, maps });
  const R = 0.009, H = 0.007;
  const profile: [number, number][] = [[0, 0]];
  for (let k = 0; k <= 16; k++) { const th = (k / 16) * (Math.PI / 2); profile.push([R * Math.cos(th), H * Math.sin(th)]); }
  const { node } = meshNode(doc, name, lathe(profile, 32), mat);
  newScene(doc, name).addChild(node);
  return doc;
}

async function buildBead(): Promise<Document> {
  const doc = new Document();
  const mat = material(doc, 'transparent-bead', { base: [0.92, 0.9, 0.85, 0.35], rough: 0.05, blend: true, doubleSided: true });
  const profile: [number, number][] = [];
  for (let k = 0; k <= 16; k++) { const th = Math.PI - (k / 16) * Math.PI; profile.push([0.006 * Math.sin(th), 0.006 * Math.cos(th)]); }
  const { node } = meshNode(doc, 'transparent-bead', lathe(profile, 24), mat);
  newScene(doc, 'transparent-bead').addChild(node);
  return doc;
}

async function buildGoldMotif(): Promise<Document> {
  const doc = new Document();
  const maps = await pbrTextures(doc, {
    rel: 'gold/zari-gold', size: 256,
    color: (u, v) => { const s = 0.85 + 0.15 * Math.sin((u + v) * 400); return [0.85 * s, 0.68 * s, 0.32 * s]; },
    mr: () => [0, 0.28, 1],
  });
  const mat = material(doc, 'antique-gold-zari', { rough: 0.28, metal: 1, maps });
  const path: Vec3[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, th = t * 4 * Math.PI, r = 0.04 * (1 - 0.6 * t);
    path.push([r * Math.cos(th), r * Math.sin(th), 0.002 * Math.sin(t * 6)]);
  }
  const { node } = meshNode(doc, 'gold-motif-spiral', tube(path, 0.0045, 10), mat);
  newScene(doc, 'gold-motif').addChild(node);
  return doc;
}

/* ------------------------------------------------- bridal blouse display */

const TORSO: [number, number][] = [
  [0, 0.8], [0.17, 0.82], [0.175, 0.86], [0.168, 0.92], [0.15, 1.02], [0.125, 1.1], [0.14, 1.2],
  [0.165, 1.28], [0.165, 1.33], [0.18, 1.38], [0.15, 1.43], [0.085, 1.47], [0.06, 1.5], [0.06, 1.54], [0, 1.55],
];

async function buildDisplay(): Promise<Document> {
  const doc = new Document();
  const linen = await pbrTextures(doc, {
    rel: 'fabrics/ivory-linen', size: 256,
    color: (u, v) => { const t = 0.92 + 0.08 * Math.sin(u * 400) * Math.sin(v * 400); return [0.9 * t, 0.86 * t, 0.78 * t]; },
    mr: () => [0, 0.8, 0],
  });
  const linenMat = material(doc, 'ivory-linen-form', { rough: 0.8, maps: linen });
  const wood = await pbrTextures(doc, {
    rel: 'surfaces/walnut', size: 512,
    color: (u, v) => { const g = 0.5 + 0.5 * Math.sin(v * 60 + fbm(u * 3, v * 3, 4) * 8); return [0.3 + 0.1 * g, 0.18 + 0.06 * g, 0.1 + 0.03 * g]; },
    mr: () => [0, 0.55, 0],
  });
  const woodMat = material(doc, 'walnut-stand', { rough: 0.55, maps: wood });
  const blouseMaps = await embroideryMaps(doc, 512);
  const blouseMat = material(doc, 'burgundy-embroidered-silk', { rough: 0.42, maps: blouseMaps, doubleSided: true });

  const root = doc.createNode('turntable');
  const form = meshNode(doc, 'mannequin-torso', lathe(TORSO, 40), linenMat);
  const rod = meshNode(doc, 'mannequin-stand-rod', lathe([[0, 0], [0.02, 0], [0.02, 0.03], [0.012, 0.035], [0.012, 0.8], [0, 0.8]], 16), woodMat);
  const base = meshNode(doc, 'mannequin-stand-base', lathe([[0, 0], [0.22, 0], [0.22, 0.02], [0, 0.02]], 40), woodMat);
  // Blouse: a shell offset from the form between the waist and the shoulder line (open-ended).
  const blouseProfile = TORSO.filter(([, y]) => y >= 1.0 && y <= 1.4).map(([r, y]) => [r + 0.008, y] as [number, number]);
  const blouse = meshNode(doc, 'bridal-blouse-shell', lathe(blouseProfile, 40, 1), blouseMat);
  root.addChild(form.node).addChild(rod.node).addChild(base.node).addChild(blouse.node);
  newScene(doc, 'display-scene').addChild(root);

  // Turntable: 0 → 2π in 12 s, quaternion keys around Y.
  const times = [0, 3, 6, 9, 12];
  const values: number[] = [];
  for (let k = 0; k < times.length; k++) {
    const th = (k / (times.length - 1)) * Math.PI * 2;
    values.push(0, Math.sin(th / 2), 0, Math.cos(th / 2));
  }
  const buf = mainBuffer(doc);
  const input = doc.createAccessor('turntable-times').setType('SCALAR').setArray(new Float32Array(times)).setBuffer(buf);
  const output = doc.createAccessor('turntable-rotation').setType('VEC4').setArray(new Float32Array(values)).setBuffer(buf);
  const sampler = doc.createAnimationSampler('turntable-sampler').setInput(input).setOutput(output).setInterpolation('LINEAR');
  const channel = doc.createAnimationChannel('turntable-rotation').setTargetNode(root).setTargetPath('rotation').setSampler(sampler);
  doc.createAnimation('turntable').addSampler(sampler).addChannel(channel);
  return doc;
}

/* ------------------------------------------------------------- driver */

async function main() {
  const jobs: { file: string; build: () => Promise<Document> }[] = [
    { file: 'silk-fabric.glb', build: buildSilk },
    { file: 'embroidered-fabric.glb', build: buildEmbroidered },
    { file: 'fashion-showroom.glb', build: buildShowroom },
    { file: 'bridal-blouse-display.glb', build: buildDisplay },
    { file: 'ornaments/gem-purple.glb', build: () => buildGem('gem-purple', [0.45, 0.15, 0.6], 'stones/purple-stone') },
    { file: 'ornaments/gem-green.glb', build: () => buildGem('gem-green', [0.1, 0.5, 0.32], 'stones/green-stone') },
    { file: 'ornaments/bead-transparent.glb', build: buildBead },
    { file: 'ornaments/gold-motif.glb', build: buildGoldMotif },
  ];
  mkdirSync(RAW_DIR, { recursive: true });
  for (const j of jobs) {
    const doc = await j.build();
    await writeRaw(doc, j.file.replace(/\.glb$/, '.raw.glb'));
    console.log(`[build] ${j.file}`);
  }
  writeFileSync(resolve(RAW_DIR, 'manifest.json'), JSON.stringify(jobs.map((j) => j.file), null, 2));
}

main().catch((err) => { console.error(err); process.exit(1); });
