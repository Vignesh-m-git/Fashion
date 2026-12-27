/**
 * Section 01 — Cinematic fabric unfold.
 *
 * A subdivided plane (ShaderMaterial) whose folds relax as `uUnfold` goes 0→1.
 * GSAP owns the timing (timeline in main/intro.ts); this module only exposes
 * a typed handle. Loaded via dynamic import so the hero text and CSS fallback
 * are never blocked by three.js.
 *
 * Refs: three.js ShaderMaterial + uniforms; PlaneGeometry segments;
 * GSAP quickTo for pointer parallax (see docs/gsap-animation-spec.md).
 */
import gsap from 'gsap';
import { AmbientLight, DirectionalLight, PerspectiveCamera, PlaneGeometry, Scene, Mesh, ShaderMaterial, Vector2, type Texture } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { createManagedRenderer, disposeObject, type ManagedRenderer } from './renderer';
import { createFpsSampler } from '../lib/perf';
import { createSilkTexture } from './textures';

export interface HeroHandle {
  /** Play the unfold (0→1). Resolves when finished. */
  unfold(duration?: number): gsap.core.Tween;
  /** Instantly set the unfold (reduced motion / skip). */
  setUnfold(v: number): void;
  setScrollLift(v: number): void;
  dispose(): void;
}

const VERT = /* glsl */ `
uniform float uTime;
uniform float uUnfold;
uniform float uLift;
varying vec2 vUv;
varying float vFold;
varying vec3 vN;

void main() {
  vUv = uv;
  vec3 p = position;
  float fold = 1.0 - uUnfold;

  // Folded state: fabric gathered narrow; unfolds to full width.
  p.x *= mix(0.22, 1.0, smoothstep(0.0, 1.0, uUnfold));

  // Pleats relax as the cloth opens.
  float pleat = sin(p.x * 5.0 + 1.3);
  p.z += fold * pleat * 0.9 * (1.0 - uv.y * 0.3);

  // Gentle living motion once open.
  float wave = sin(p.x * 2.2 + uTime * 0.6) * 0.12 + sin(p.y * 3.1 - uTime * 0.4) * 0.06;
  p.z += wave * uUnfold;

  // Scroll lift: cloth drifts up and away.
  p.y += uLift * 1.4;
  p.z -= uLift * 2.0;

  vFold = fold;
  vec3 n = normalize(vec3(-cos(p.x * 5.0 + 1.3) * fold * 4.5, 0.0, 1.0));
  vN = n;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform float uTime;
uniform vec2 uMouse;
varying vec2 vUv;
varying float vFold;
varying vec3 vN;

void main() {
  vec2 uv = vUv * vec2(2.4, 1.6) + vec2(uTime * 0.01, 0.0);
  vec3 silk = texture2D(uMap, uv).rgb;

  // Light from upper-left with a warm champagne key and a soft sheen.
  vec3 L = normalize(vec3(-0.5 + uMouse.x * 0.3, 0.6 + uMouse.y * 0.2, 0.8));
  float diff = clamp(dot(normalize(vN), L), 0.0, 1.0);
  float sheen = pow(1.0 - abs(vN.z), 2.0);

  vec3 gold = vec3(0.79, 0.64, 0.29);
  vec3 col = silk * (0.35 + 0.75 * diff);
  col += gold * sheen * 0.28;
  col *= mix(1.0, 0.55, vFold * 0.6); // folds fall into shadow

  // Vignette toward the edges for cinematic framing.
  float v = smoothstep(1.1, 0.35, distance(vUv, vec2(0.5)));
  col *= mix(0.35, 1.0, v);

  gl_FragColor = vec4(col, 1.0);
}
`;

/** Load the silk GLB and return its morph-target mesh (the unfold target). */
async function loadSilkModel(url: string, decoderPath: string): Promise<Mesh> {
  const draco = new DRACOLoader().setDecoderPath(decoderPath);
  try {
    const gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync(url);
    const meshes: Mesh[] = [];
    gltf.scene.traverse((o) => {
      if ((o as Mesh).isMesh) meshes.push(o as Mesh);
    });
    const target = meshes.find((m) => (m.morphTargetInfluences?.length ?? 0) > 0);
    if (!target) throw new Error('silk model has no morph target');
    return target;
  } finally {
    draco.dispose();
  }
}

export async function mountHeroScene(
  canvas: HTMLCanvasElement,
  opts: { maxDpr: number; reducedMotion: boolean; segments: number; modelUrl?: string; decoderPath?: string },
): Promise<HeroHandle> {
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9.5);

  const map: Texture = createSilkTexture(512);
  const mouse = new Vector2(0, 0);
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uTime: { value: 0 },
      uUnfold: { value: 0 },
      uLift: { value: 0 },
      uMap: { value: map },
      uMouse: { value: mouse },
    },
  });
  const shaderGeometry = new PlaneGeometry(8.6, 5.2, opts.segments, Math.round(opts.segments * 0.6));
  const shaderMesh = new Mesh(shaderGeometry, material);

  // Prefer the silk GLB (morph-target unfold). If it fails to load, keep the shader plane.
  let modelMesh: Mesh | null = null;
  if (opts.modelUrl && opts.decoderPath) {
    try {
      modelMesh = await loadSilkModel(opts.modelUrl, opts.decoderPath);
    } catch {
      modelMesh = null;
    }
  }
  if (modelMesh) {
    modelMesh.scale.setScalar(2.8); // 3.0 m unfolded width → hero framing used by the shader plane
    const key = new DirectionalLight(0xfff1dc, 2.2);
    key.position.set(-3, 4, 5);
    const rim = new DirectionalLight(0xc9a24b, 0.9);
    rim.position.set(4, -2, -3);
    scene.add(modelMesh, new AmbientLight(0xffffff, 0.6), key, rim);
  } else {
    scene.add(shaderMesh);
  }

  const mgr: ManagedRenderer = createManagedRenderer({
    canvas,
    maxDpr: opts.maxDpr,
    onLost: () => document.body.classList.remove('webgl-ready'),
  });
  mgr.setScene(scene, camera);

  const sizeTo = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    mgr.resize(r.width, r.height);
    camera.aspect = r.width / r.height;
    // Keep the cloth framed on narrow (portrait) screens.
    camera.position.z = camera.aspect < 0.8 ? 12.5 : 9.5;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(sizeTo);
  ro.observe(canvas);
  sizeTo();

  // Pointer parallax with quickTo (cheap, no per-event tween allocation).
  const qx = gsap.quickTo(camera.position, 'x', { duration: 1.2, ease: 'power3.out' });
  const qy = gsap.quickTo(camera.position, 'y', { duration: 1.2, ease: 'power3.out' });
  const onMove = (e: PointerEvent) => {
    if (opts.reducedMotion || e.pointerType === 'touch') return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    mouse.set(nx, ny);
    qx(nx * 0.3);
    qy(-ny * 0.2);
  };
  if (!opts.reducedMotion) window.addEventListener('pointermove', onMove, { passive: true });

  // Adaptive quality: if sustained FPS drops, render at 70% resolution scale.
  const fps = createFpsSampler(() => mgr.setQualityScale(0.7));
  const unsub = mgr.onFrame((_dt, t) => {
    material.uniforms.uTime.value = opts.reducedMotion ? 0 : t;
    fps.tick(t * 1000);
  });

  // One progress value drives either the morph weight (GLB) or the shader uniform.
  const progress = { v: 0 };
  const applyUnfold = (v: number) => {
    progress.v = v;
    if (modelMesh?.morphTargetInfluences) modelMesh.morphTargetInfluences[0] = v;
    else material.uniforms.uUnfold.value = v;
  };
  const applyLift = (v: number) => {
    if (modelMesh) modelMesh.position.set(0, v * 1.4, -v * 2);
    else material.uniforms.uLift.value = v;
  };

  const unfold = (duration = 3.4) =>
    gsap.to(progress, {
      v: 1,
      duration: opts.reducedMotion ? 0 : duration,
      ease: 'power3.inOut',
      onUpdate: () => applyUnfold(progress.v),
    });

  return {
    unfold,
    setUnfold: applyUnfold,
    setScrollLift: applyLift,
    dispose() {
      window.removeEventListener('pointermove', onMove);
      ro.disconnect();
      unsub();
      disposeObject(scene);
      shaderGeometry.dispose();
      material.dispose();
      map.dispose();
      mgr.dispose();
    },
  };
}
