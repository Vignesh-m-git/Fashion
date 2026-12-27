/**
 * Shared WebGLRenderer factory.
 *
 * Responsibilities (see docs/threejs-scene-architecture.md):
 *  - Adaptive pixel ratio capped by device tier (setPixelRatio, not CSS scaling).
 *  - Render loop runs ONLY while the owning canvas is on screen and the tab is visible.
 *  - Handles WebGL context loss: emits onLost so the page can show the static fallback.
 *  - dispose() releases renderer and forces context release.
 */
import { WebGLRenderer, SRGBColorSpace, ACESFilmicToneMapping, type Scene, type Camera } from 'three';

export interface ManagedRenderer {
  renderer: WebGLRenderer;
  /** Set what gets drawn each frame. */
  setScene(scene: Scene, camera: Camera): void;
  /** Per-frame work (animation, uniforms). Returns an unsubscribe fn. */
  onFrame(fn: (dt: number, t: number) => void): () => void;
  /** Adaptive quality scale 0.5..1 applied to pixel ratio. */
  setQualityScale(scale: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

export interface RendererOptions {
  canvas: HTMLCanvasElement;
  maxDpr: number;
  antialias?: boolean;
  onLost?: () => void;
}

export function createManagedRenderer(opts: RendererOptions): ManagedRenderer {
  const renderer = new WebGLRenderer({
    canvas: opts.canvas,
    antialias: opts.antialias ?? false,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  let scene: Scene | null = null;
  let camera: Camera | null = null;
  let qualityScale = 1;
  let cssW = 1;
  let cssH = 1;
  let visible = false;
  let running = false;
  let rafId = 0;
  let last = 0;
  let disposed = false;
  const frameFns = new Set<(dt: number, t: number) => void>();

  const applySize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, opts.maxDpr) * qualityScale;
    renderer.setPixelRatio(Math.max(0.5, dpr));
    renderer.setSize(cssW, cssH, false);
  };

  const loop = (now: number) => {
    if (!running) return;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    for (const fn of frameFns) fn(dt, now / 1000);
    if (scene && camera) renderer.render(scene, camera);
    rafId = requestAnimationFrame(loop);
  };

  const start = () => {
    if (disposed || running || !visible || document.hidden) return;
    running = true;
    last = 0;
    rafId = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(rafId);
  };

  // Only render while the canvas is actually on screen.
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible) start();
      else stop();
    },
    { rootMargin: '100px' },
  );
  io.observe(opts.canvas);

  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);

  const onLost = (e: Event) => {
    e.preventDefault();
    stop();
    opts.onLost?.();
  };
  opts.canvas.addEventListener('webglcontextlost', onLost, false);

  applySize();

  return {
    renderer,
    setScene(s, c) {
      scene = s;
      camera = c;
    },
    onFrame(fn) {
      frameFns.add(fn);
      start();
      return () => frameFns.delete(fn);
    },
    setQualityScale(scale) {
      qualityScale = Math.min(1, Math.max(0.5, scale));
      applySize();
    },
    resize(w, h) {
      cssW = Math.max(1, w);
      cssH = Math.max(1, h);
      applySize();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      opts.canvas.removeEventListener('webglcontextlost', onLost);
      frameFns.clear();
      scene = null;
      camera = null;
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** Recursively dispose geometries, materials and every texture slot in a scene graph. */
export function disposeObject(root: { traverse(cb: (o: unknown) => void): void }): void {
  root.traverse((obj) => {
    const o = obj as {
      geometry?: { dispose(): void };
      material?: { dispose(): void } | ({ dispose(): void })[];
    };
    o.geometry?.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      // GLB materials carry normal / roughness / metalness / emissive maps as well as `map`.
      for (const value of Object.values(m as unknown as Record<string, unknown>)) {
        if (value && typeof value === 'object' && (value as { isTexture?: boolean }).isTexture) {
          (value as { dispose(): void }).dispose();
        }
      }
      m.dispose();
    }
  });
}
