/**
 * Showroom walk-through (story section).
 *
 * The camera follows a smooth path through the demonstration showroom
 * (fashion-showroom.glb, procedural geometry). Plinth positions are read from
 * the GLB node names at runtime, so the path follows the model rather than
 * hard-coded coordinates. Scroll progress scrubs the camera; with reduced
 * motion the camera holds the wide establishing view.
 */
import {
  AmbientLight,
  Box3,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  PerspectiveCamera,
  Scene,
  Vector3,
  type Object3D,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { createManagedRenderer, disposeObject, type ManagedRenderer } from './renderer';
import { ScrollTrigger } from '../motion/scroll';
import { createFpsSampler } from '../lib/perf';

export interface ShowroomHandle {
  dispose(): void;
}

export async function mountShowroomScene(
  canvas: HTMLCanvasElement,
  trigger: HTMLElement,
  opts: { maxDpr: number; modelUrl: string; decoderPath: string; reducedMotion: boolean },
): Promise<ShowroomHandle> {
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 60);

  scene.add(new AmbientLight(new Color('#f3e7d0'), 0.7));
  const key = new DirectionalLight(new Color('#ffe2a8'), 1.8);
  key.position.set(-3, 5, 4);
  scene.add(key);

  const mgr: ManagedRenderer = createManagedRenderer({ canvas, maxDpr: opts.maxDpr, antialias: false });
  mgr.setScene(scene, camera);

  const draco = new DRACOLoader().setDecoderPath(opts.decoderPath);
  const gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync(opts.modelUrl);
  draco.dispose();
  const root: Object3D = gltf.scene;
  scene.add(root);

  // Plinth tops from the model itself.
  const tops = ['plinth-01', 'plinth-02', 'plinth-03']
    .map((name) => root.getObjectByName(name))
    .filter((o): o is Object3D => !!o)
    .map((o) => {
      const box = new Box3().setFromObject(o);
      const c = box.getCenter(new Vector3());
      return new Vector3(c.x, box.max.y, c.z);
    });
  const roomCentre = new Box3().setFromObject(root).getCenter(new Vector3());

  // Keyframes: wide establishing view, then one close view per plinth.
  const wideEye = new Vector3(roomCentre.x, 1.7, roomCentre.z + 5.2);
  const wideLook = new Vector3(roomCentre.x, 0.6, roomCentre.z);
  const eyes = [wideEye, ...tops.map((t) => new Vector3(t.x + 0.4, t.y + 1.05, t.z + 1.9))];
  const looks = [wideLook, ...tops.map((t) => new Vector3(t.x, t.y + 0.45, t.z))];
  const eyeCurve = new CatmullRomCurve3(eyes, false, 'centripetal');
  const lookCurve = new CatmullRomCurve3(looks, false, 'centripetal');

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

  const state = { p: 0 };
  const st = opts.reducedMotion
    ? null
    : ScrollTrigger.create({
        trigger,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          state.p = self.progress;
        },
      });

  const eye = new Vector3();
  const look = new Vector3();
  const place = (p: number) => {
    eyeCurve.getPointAt(Math.min(1, Math.max(0, p)), eye);
    lookCurve.getPointAt(Math.min(1, Math.max(0, p)), look);
    camera.position.copy(eye);
    camera.lookAt(look);
  };
  place(0);

  const fps = createFpsSampler(() => mgr.setQualityScale(0.7));
  const unsub = mgr.onFrame((_dt, t) => {
    if (opts.reducedMotion) return;
    fps.tick(t * 1000);
    // Map scroll progress across the full curve, easing the ends.
    const p = state.p;
    place(p * p * (3 - 2 * p));
  });

  return {
    dispose() {
      st?.kill();
      ro.disconnect();
      unsub();
      disposeObject(scene);
      mgr.dispose();
    },
  };
}
