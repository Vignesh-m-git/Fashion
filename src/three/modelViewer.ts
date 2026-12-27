/**
 * Reusable GLB turntable viewer (explorer 3D tab, ornament inspector).
 *
 * - Loads one or more optimised GLBs (Draco) on demand; nothing loads until mounted.
 * - Auto-fits each model into a unit box so framing never depends on authoring scale.
 * - Plays the model's own animation (if any) with an AnimationMixer; otherwise
 *   it turns the model slowly. Reduced motion freezes on the first frame.
 * - The render loop belongs to createManagedRenderer, which only runs while the
 *   canvas is on screen, so hidden viewers do not animate or draw.
 * - dispose() removes the scene, geometries, materials, textures and GL context.
 */
import {
  AmbientLight,
  AnimationMixer,
  Box3,
  Color,
  DirectionalLight,
  LoopRepeat,
  PerspectiveCamera,
  Scene,
  Vector3,
  type Object3D,
  type AnimationClip,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { createManagedRenderer, disposeObject, type ManagedRenderer } from './renderer';

export interface ModelViewerOptions {
  modelUrls: string[];
  decoderPath: string;
  maxDpr: number;
  reducedMotion: boolean;
  /** Scale of the fitted model inside a unit box (1 = fills the frame). */
  fill?: number;
  /** Radians per second for models without their own animation. */
  spin?: number;
  /** Called after each model is parsed and fitted; used to label the active model. */
  onReady?: (index: number) => void;
}

export interface ModelViewerHandle {
  /** Shows model i (loaded lazily on first use). */
  setActive(index: number): Promise<void>;
  readonly count: number;
  dispose(): void;
}

interface Slot {
  root: Object3D | null;
  mixer: AnimationMixer | null;
  clips: AnimationClip[];
}

export async function mountModelViewer(canvas: HTMLCanvasElement, opts: ModelViewerOptions): Promise<ModelViewerHandle> {
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.05, 50);
  camera.position.set(0, 0.15, 3.2);
  camera.lookAt(0, 0, 0);

  scene.add(new AmbientLight(new Color('#f3e7d0'), 0.6));
  const key = new DirectionalLight(new Color('#ffe2a8'), 2.4);
  key.position.set(-2.5, 3, 3.5);
  scene.add(key);
  const rim = new DirectionalLight(new Color('#c9a24b'), 1.2);
  rim.position.set(3, -1, -2.5);
  scene.add(rim);

  const mgr: ManagedRenderer = createManagedRenderer({ canvas, maxDpr: opts.maxDpr, antialias: true });
  mgr.setScene(scene, camera);

  const draco = new DRACOLoader().setDecoderPath(opts.decoderPath);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const slots: Slot[] = opts.modelUrls.map(() => ({ root: null, mixer: null, clips: [] }));
  const pending = new Map<number, Promise<void>>();
  let active = -1;
  let disposed = false;
  const fill = opts.fill ?? 0.9;
  const spin = opts.spin ?? 0.35;

  const fit = (root: Object3D) => {
    const box = new Box3().setFromObject(root);
    const size = box.getSize(new Vector3());
    const centre = box.getCenter(new Vector3());
    const largest = Math.max(size.x, size.y, size.z) || 1;
    root.position.sub(centre);
    const wrapper = new Scene();
    wrapper.add(root);
    root.scale.setScalar((fill * 1.6) / largest);
    return wrapper;
  };

  const load = async (i: number) => {
    const url = opts.modelUrls[i];
    if (!url) return;
    const gltf = await loader.loadAsync(url);
    if (disposed) {
      disposeObject(gltf.scene);
      return;
    }
    const wrapper = fit(gltf.scene);
    const slot = slots[i]!;
    slot.root = wrapper;
    slot.clips = gltf.animations;
    // Reduced motion: no clip is played, so the model stays in its bind pose.
    if (gltf.animations.length && !opts.reducedMotion) {
      const mixer = new AnimationMixer(gltf.scene);
      for (const clip of gltf.animations) mixer.clipAction(clip).setLoop(LoopRepeat, Infinity).play();
      slot.mixer = mixer;
    }
  };

  const unsubscribe = mgr.onFrame((dt) => {
    if (disposed) return;
    const slot = slots[active];
    if (!slot?.root) return;
    if (slot.mixer) slot.mixer.update(dt);
    else if (!opts.reducedMotion && !slot.clips.length) slot.root.rotation.y += dt * spin;
  });

  const showOnly = (i: number) => {
    for (let j = 0; j < slots.length; j++) {
      const r = slots[j]?.root;
      if (r) scene.remove(r);
    }
    const r = slots[i]?.root;
    if (r) scene.add(r);
    active = i;
    opts.onReady?.(i);
  };

  const sizeTo = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mgr.resize(rect.width, rect.height);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(sizeTo);
  ro.observe(canvas);
  sizeTo();

  const handle: ModelViewerHandle = {
    count: opts.modelUrls.length,
    async setActive(i) {
      if (disposed || i < 0 || i >= slots.length) return;
      if (!slots[i]?.root) {
        let p = pending.get(i);
        if (!p) {
          p = load(i);
          pending.set(i, p);
        }
        await p;
        if (disposed) return;
      }
      showOnly(i);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      ro.disconnect();
      unsubscribe();
      for (const slot of slots) {
        if (slot.root) disposeObject(slot.root);
        slot.mixer?.stopAllAction();
        slot.root = null;
      }
      draco.dispose();
      mgr.dispose();
    },
  };
  return handle;
}
