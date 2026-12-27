/**
 * 3D asset generator (procedural). Produces the raw GLB models and the
 * PBR texture maps that the website loads. Blender's Python module could not
 * be run in this sandbox (missing system GL/X libraries, no root), so the
 * geometry and textures are generated with deterministic code instead:
 *   - meshes: Document API of glTF-Transform (lathe, grid, box and tube builders)
 *   - textures: sharp (libvips) encodes JPEG base colour and PNG normal /
 *     metallic-roughness maps from procedural fields
 *   - animation: glTF morph-target weights (fabric unfold) and a node
 *     rotation channel (turntable)
 *
 * Every model is a DEMONSTRATION asset. None depicts a real Fashion Outfits
 * garment, embroidery or customer's blouse. The mannequin is a generic form.
 *
 * Output: build/.raw/models/*.glb (raw), then optimised by optimize-models.ts
 *         into public/models/ and public/textures/.
 */
import { Buffer as GltfBuffer, Document, NodeIO, type Material, type Mesh, type Node, type Primitive, type Texture } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export type Rgb = [number, number, number];
export type Vec3 = [number, number, number];
export interface MeshData { pos: number[]; nrm: number[]; uv: number[]; idx: number[]; }

const ROOT = resolve(import.meta.dirname, '..', '..');
export const RAW_DIR = resolve(ROOT, 'build/.raw/models');
export const TEX_DIR = resolve(ROOT, 'public/textures');

/* ------------------------------------------------------------------ noise */

function hash(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function vnoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < octaves; i++) { s += a * vnoise(x * f, y * f, seed + i); f *= 2; a *= 0.5; }
  return s; // roughly 0..1
}

/* ------------------------------------------------------------- geometry */

export function computeNormals(pos: number[], idx: number[]): number[] {
  const n = new Array<number>(pos.length).fill(0);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const k of [a, b, c]) { n[k] += nx; n[k + 1] += ny; n[k + 2] += nz; }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
  }
  return n;
}

/** Grid over [0,1]² mapped by f. Front faces point +Z for a plane in XY. */
export function gridMesh(nx: number, ny: number, f: (u: number, v: number) => Vec3): MeshData {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, v = j / ny;
      pos.push(...f(u, v));
      uv.push(u, 1 - v);
    }
  }
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, c = a + (nx + 1), d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  return { pos, nrm: computeNormals(pos, idx), uv, idx };
}

/** Flip a closed/open face set so its first normal points along `dir`. */
export function faceTo(m: MeshData, dir: Vec3): MeshData {
  const dot = m.nrm[0] * dir[0] + m.nrm[1] * dir[1] + m.nrm[2] * dir[2];
  if (dot >= 0) return m;
  const idx = m.idx.slice();
  for (let t = 0; t < idx.length; t += 3) { const x = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = x; }
  return { pos: m.pos, nrm: m.nrm.map((v) => -v), uv: m.uv, idx };
}

export function concat(parts: MeshData[]): MeshData {
  const out: MeshData = { pos: [], nrm: [], uv: [], idx: [] };
  for (const p of parts) {
    const off = out.pos.length / 3;
    out.pos.push(...p.pos); out.nrm.push(...p.nrm); out.uv.push(...p.uv);
    for (const i of p.idx) out.idx.push(i + off);
  }
  return out;
}

/** Surface of revolution. profile = [radius, y] from bottom to top. */
export function lathe(profile: [number, number][], seg: number, uvScale = 1): MeshData {
  const m = profile.length;
  const pn: [number, number][] = profile.map((_, i) => {
    const a = profile[Math.max(0, i - 1)], b = profile[Math.min(m - 1, i + 1)];
    const dr = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dr, dy) || 1;
    return [dy / l, -dr / l];
  });
  const pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let s = 0; s <= seg; s++) {
    const th = (s / seg) * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
    for (let i = 0; i < m; i++) {
      const [r, y] = profile[i];
      pos.push(r * c, y, r * sn);
      nrm.push(pn[i][0] * c, pn[i][1], pn[i][0] * sn);
      uv.push((s / seg) * uvScale, i / (m - 1));
    }
  }
  for (let s = 0; s < seg; s++) {
    for (let i = 0; i < m - 1; i++) {
      const a = s * m + i, b = a + 1, c = a + m, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  return { pos, nrm, uv, idx };
}

/** Axis-aligned box centred on origin, outward normals, 0..1 UV per face. */
export function box(w: number, h: number, d: number): MeshData {
  const faces: MeshData[] = [
    faceTo(gridMesh(1, 1, (u, v) => [w / 2, (v - 0.5) * h, (0.5 - u) * d]), [1, 0, 0]),
    faceTo(gridMesh(1, 1, (u, v) => [-w / 2, (v - 0.5) * h, (u - 0.5) * d]), [-1, 0, 0]),
    faceTo(gridMesh(1, 1, (u, v) => [(u - 0.5) * w, h / 2, (v - 0.5) * d]), [0, 1, 0]),
    faceTo(gridMesh(1, 1, (u, v) => [(u - 0.5) * w, -h / 2, (0.5 - v) * d]), [0, -1, 0]),
    faceTo(gridMesh(1, 1, (u, v) => [(u - 0.5) * w, (v - 0.5) * h, d / 2]), [0, 0, 1]),
    faceTo(gridMesh(1, 1, (u, v) => [(0.5 - u) * w, (v - 0.5) * h, -d / 2]), [0, 0, -1]),
  ];
  return concat(faces);
}

/** Tube swept along a polyline with a circular section. */
export function tube(path: Vec3[], radius: number, seg: number): MeshData {
  const pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = [];
  const n = path.length;
  let prevN: Vec3 = [0, 0, 1];
  for (let i = 0; i < n; i++) {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)];
    let t: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const tl = Math.hypot(...t) || 1; t = [t[0] / tl, t[1] / tl, t[2] / tl];
    // stable frame: cross with the previous normal, keeps the tube from twisting
    let nv: Vec3 = [prevN[1] * t[2] - prevN[2] * t[1], prevN[2] * t[0] - prevN[0] * t[2], prevN[0] * t[1] - prevN[1] * t[0]];
    const nl = Math.hypot(...nv) || 1; nv = [nv[0] / nl, nv[1] / nl, nv[2] / nl];
    const bv: Vec3 = [t[1] * nv[2] - t[2] * nv[1], t[2] * nv[0] - t[0] * nv[2], t[0] * nv[1] - t[1] * nv[0]];
    prevN = nv;
    for (let s = 0; s <= seg; s++) {
      const th = (s / seg) * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
      const dir: Vec3 = [nv[0] * c + bv[0] * sn, nv[1] * c + bv[1] * sn, nv[2] * c + bv[2] * sn];
      pos.push(path[i][0] + dir[0] * radius, path[i][1] + dir[1] * radius, path[i][2] + dir[2] * radius);
      nrm.push(dir[0], dir[1], dir[2]);
      uv.push(s / seg, i / (n - 1));
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let s = 0; s < seg; s++) {
      const a = i * (seg + 1) + s, b = a + 1, c = a + (seg + 1), d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  return { pos, nrm, uv, idx };
}

/** Morph delta between two meshes with identical topology. */
export function delta(from: MeshData, to: MeshData): { dp: number[]; dn: number[] } {
  return { dp: to.pos.map((v, i) => v - from.pos[i]), dn: to.nrm.map((v, i) => v - from.nrm[i]) };
}

/* ------------------------------------------------------------ rasterising */

export function paint(size: number, f: (u: number, v: number) => Rgb): Uint8Array {
  const out = new Uint8Array(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const c = f((x + 0.5) / size, (y + 0.5) / size);
      const k = (y * size + x) * 3;
      out[k] = Math.max(0, Math.min(255, Math.round(c[0] * 255)));
      out[k + 1] = Math.max(0, Math.min(255, Math.round(c[1] * 255)));
      out[k + 2] = Math.max(0, Math.min(255, Math.round(c[2] * 255)));
    }
  }
  return out;
}

/** Tangent-space normal map from a height field (values 0..1). */
export function normalFromHeight(h: Float32Array, size: number, strength: number): Uint8Array {
  const out = new Uint8Array(size * size * 3);
  const at = (x: number, y: number) => h[Math.min(size - 1, Math.max(0, y)) * size + Math.min(size - 1, Math.max(0, x))];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const nx = -dx, ny = dy, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      const k = (y * size + x) * 3;
      out[k] = Math.round((nx / l * 0.5 + 0.5) * 255);
      out[k + 1] = Math.round((ny / l * 0.5 + 0.5) * 255);
      out[k + 2] = Math.round((nz / l * 0.5 + 0.5) * 255);
    }
  }
  return out;
}

/* ---------------------------------------------------------- texture files */

const encoded = new Map<string, { buf: Buffer; mime: 'image/jpeg' | 'image/png' }>();

async function encodeOnce(rel: string, size: number, data: Uint8Array, jpeg: boolean): Promise<{ buf: Buffer; mime: 'image/jpeg' | 'image/png' }> {
  const hit = encoded.get(rel);
  if (hit) return hit;
  const img = sharp(Buffer.from(data), { raw: { width: size, height: size, channels: 3 } });
  const buf = jpeg ? await img.jpeg({ quality: 88, mozjpeg: true }).toBuffer() : await img.png({ compressionLevel: 9 }).toBuffer();
  const file = resolve(TEX_DIR, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, buf);
  const mime = jpeg ? 'image/jpeg' : 'image/png';
  const rec = { buf, mime } as const;
  encoded.set(rel, { ...rec });
  return { buf, mime };
}

export interface PbrSpec {
  /** Path relative to public/textures, without extension, e.g. "silk/burgundy-silk". */
  rel: string;
  size: number;
  color: (u: number, v: number) => Rgb;
  /** G = roughness, B = metallic (glTF convention). */
  mr?: (u: number, v: number) => Rgb;
  height?: Float32Array;
  normalStrength?: number;
  /** Optional precomputed colour / mr / height fields (used for embroidery). */
}

export interface PbrMaps { base: Texture; normal?: Texture; mr?: Texture; }

export async function pbrTextures(doc: Document, spec: PbrSpec): Promise<PbrMaps> {
  const base = await encodeOnce(`${spec.rel}-basecolor.jpg`, spec.size, paint(spec.size, spec.color), true);
  const baseTex = doc.createTexture(`${spec.rel}-basecolor`).setMimeType(base.mime).setImage(base.buf);
  const out: PbrMaps = { base: baseTex };
  if (spec.mr) {
    const mr = await encodeOnce(`${spec.rel}-metallic-roughness.png`, spec.size, paint(spec.size, spec.mr), false);
    out.mr = doc.createTexture(`${spec.rel}-metallic-roughness`).setMimeType(mr.mime).setImage(mr.buf);
  }
  if (spec.height) {
    const nm = await encodeOnce(`${spec.rel}-normal.png`, spec.size, normalFromHeight(spec.height, spec.size, spec.normalStrength ?? 2), false);
    out.normal = doc.createTexture(`${spec.rel}-normal`).setMimeType(nm.mime).setImage(nm.buf);
  }
  return out;
}

export interface MatOpts {
  base?: [number, number, number, number];
  rough: number;
  metal?: number;
  maps?: PbrMaps;
  doubleSided?: boolean;
  blend?: boolean;
}

export function material(doc: Document, name: string, o: MatOpts): Material {
  const m = doc.createMaterial(name)
    .setBaseColorFactor(o.base ?? [1, 1, 1, 1])
    .setRoughnessFactor(o.rough)
    .setMetallicFactor(o.metal ?? 0)
    .setDoubleSided(o.doubleSided ?? false);
  if (o.blend) m.setAlphaMode('BLEND');
  if (o.maps?.base) m.setBaseColorTexture(o.maps.base);
  if (o.maps?.normal) m.setNormalTexture(o.maps.normal);
  if (o.maps?.mr) m.setMetallicRoughnessTexture(o.maps.mr);
  return m;
}

/* -------------------------------------------------------------- scene IO */

/** GLB permits one binary buffer: every accessor in a document shares it. */
export function mainBuffer(doc: Document): GltfBuffer {
  return doc.getRoot().listBuffers()[0] ?? doc.createBuffer('main');
}

export function primitive(doc: Document, name: string, d: MeshData, mat: Material): Primitive {
  const buf = mainBuffer(doc);
  const P = doc.createAccessor(`${name}-position`).setType('VEC3').setArray(new Float32Array(d.pos)).setBuffer(buf);
  const N = doc.createAccessor(`${name}-normal`).setType('VEC3').setArray(new Float32Array(d.nrm)).setBuffer(buf);
  const T = doc.createAccessor(`${name}-uv`).setType('VEC2').setArray(new Float32Array(d.uv)).setBuffer(buf);
  const I = doc.createAccessor(`${name}-indices`).setType('SCALAR')
    .setArray(d.pos.length / 3 > 65535 ? new Uint32Array(d.idx) : new Uint16Array(d.idx)).setBuffer(buf);
  return doc.createPrimitive().setAttribute('POSITION', P).setAttribute('NORMAL', N)
    .setAttribute('TEXCOORD_0', T).setIndices(I).setMaterial(mat);
}

export function meshNode(doc: Document, name: string, d: MeshData, mat: Material): { node: Node; mesh: Mesh; prim: Primitive } {
  const prim = primitive(doc, name, d, mat);
  const mesh = doc.createMesh(name).addPrimitive(prim);
  return { node: doc.createNode(name).setMesh(mesh), mesh, prim };
}

export function newScene(doc: Document, name: string) {
  return doc.createScene(name);
}

export function newIO(): NodeIO {
  return new NodeIO().registerExtensions(ALL_EXTENSIONS);
}

export async function writeRaw(doc: Document, file: string): Promise<void> {
  const out = resolve(RAW_DIR, file);
  mkdirSync(dirname(out), { recursive: true });
  await newIO().write(out, doc);
}
