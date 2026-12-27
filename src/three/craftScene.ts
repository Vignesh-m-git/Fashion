/**
 * Section 05 — Craftsmanship close-up.
 *
 * Loads the OPTIMISED sample GLB (Draco-compressed, produced by
 * build/optimize-assets.ts) only when the section approaches the viewport.
 * A ScrollTrigger scrub moves the camera from a wide drape view into a
 * close, grazing-light inspection of the weave. The model is an abstract
 * drape used as a material stand-in — it is NOT a depiction of a real garment.
 *
 * Refs: GLTFLoader + DRACOLoader (three.js examples/jsm), ScrollTrigger scrub.
 */
import { PerspectiveCamera, Scene, Mesh, MeshStandardMaterial, DirectionalLight, AmbientLight, Color, type Object3D, type Texture } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { createManagedRenderer, disposeObject, type ManagedRenderer } from './renderer';
import { createSilkTexture } from './textures';
import { ScrollTrigger } from '../motion/scroll';
import { createFpsSampler } from '../lib/perf';

export interface CraftHandle {
  dispose(): void;
}

export async function mountCraftScene(
  canvas: HTMLCanvasElement,
  trigger: HTMLElement,
  opts: { maxDpr: number; modelUrl: string; decoderPath: string; reducedMotion: boolean; keepModelMaterials?: boolean },
): Promise<CraftHandle> {
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.4, 6.5);

  scene.add(new AmbientLight(new Color('#f3e7d0'), 0.55));
  const key = new DirectionalLight(new Color('#ffe2a8'), 2.2);
  key.position.set(-3, 4, 4);
  scene.add(key);
  const rim = new DirectionalLight(new Color('#c9a24b'), 1.1);
  rim.position.set(4, -1, -3);
  scene.add(rim);

  const mgr: ManagedRenderer = createManagedRenderer({ canvas, maxDpr: opts.maxDpr, antialias: false });
  mgr.setScene(scene, camera);

  const silk: Texture = createSilkTexture(512);
  const material = new MeshStandardMaterial({
    map: silk,
    roughness: 0.55,
    metalness: 0.25,
    color: new Color('#ffffff'),
  });

  // Draco decoder lives in /draco/gltf (copied from three/examples by the build).
  const draco = new DRACOLoader().setDecoderPath(opts.decoderPath);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const gltf = await loader.loadAsync(opts.modelUrl);
  draco.dispose();

  const root: Object3D = gltf.scene;
  if (opts.keepModelMaterials) {
    // Embroidered model: keep its own PBR maps (gold on burgundy). Scale to the
    // footprint of the earlier 4 m drape so the scroll framing still fits.
    root.scale.setScalar(3.3);
    material.dispose();
  } else {
    root.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) {
        m.material = material;
      }
    });
  }
  scene.add(root);

  const sizeTo = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    mgr.resize(r.width, r.height);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(sizeTo);
  ro.observe(canvas);
  sizeTo();

  // Scroll scrub: wide → close inspection. Reduced motion pins the wide view.
  const state = { p: 0 };
  const st = opts.reducedMotion
    ? null
    : ScrollTrigger.create({
        trigger,
        start: 'top 80%',
        end: 'bottom 40%',
        scrub: 0.8,
        onUpdate: (self) => {
          state.p = self.progress;
        },
      });

  const fps = createFpsSampler(() => mgr.setQualityScale(0.7));
  const unsub = mgr.onFrame((dt, t) => {
    fps.tick(t * 1000);
    const p = state.p;
    const targetZ = 6.5 - p * 3.6;
    camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * 6);
    root.rotation.y = Math.sin(p * Math.PI) * 0.35;
    root.rotation.x = -0.12 + p * 0.1;
  });

  return {
    dispose() {
      st?.kill();
      ro.disconnect();
      unsub();
      disposeObject(scene);
      silk.dispose();
      mgr.dispose();
    },
  };
}
