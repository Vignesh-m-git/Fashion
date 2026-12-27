/**
 * Lightweight performance monitoring (no third-party analytics).
 *  - Core Web Vitals via PerformanceObserver (LCP, CLS, INP-approximation via Event Timing).
 *  - Frame-rate sampler used to adapt render quality.
 * Metrics are exposed on window.__FO_PERF__ for QA and optionally logged in dev.
 */

export interface PerfSnapshot {
  lcp?: number;
  cls: number;
  inp?: number;
  fps?: number;
}

const snapshot: PerfSnapshot = { cls: 0 };
(window as unknown as { __FO_PERF__: PerfSnapshot }).__FO_PERF__ = snapshot;

export function observeVitals(): void {
  if (typeof PerformanceObserver === 'undefined') return;
  try {
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1] as PerformanceEntry & { startTime: number };
      snapshot.lcp = Math.round(last.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch { /* unsupported */ }

  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { hadRecentInput?: boolean; value: number })[]) {
        if (!e.hadRecentInput) snapshot.cls = +(snapshot.cls + e.value).toFixed(4);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch { /* unsupported */ }

  try {
    let worst = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { interactionId?: number; duration: number })[]) {
        if (e.interactionId) worst = Math.max(worst, e.duration);
      }
      snapshot.inp = Math.round(worst);
    }).observe({ type: 'event', buffered: true, durationThreshold: 40 } as PerformanceObserverInit);
  } catch { /* unsupported */ }
}

/**
 * Samples frame times; calls onChange when the average FPS drops below
 * `threshold` for a sustained window, so the caller can reduce quality.
 */
export function createFpsSampler(
  onDegrade: () => void,
  threshold = 45,
  windowMs = 2000,
): { tick: (now: number) => void } {
  let frames = 0;
  let start = 0;
  let degraded = false;
  return {
    tick(now: number) {
      if (degraded) return;
      if (!start) start = now;
      frames++;
      const elapsed = now - start;
      if (elapsed >= windowMs) {
        const fps = (frames * 1000) / elapsed;
        snapshot.fps = Math.round(fps);
        if (fps < threshold) {
          degraded = true;
          onDegrade();
        }
        frames = 0;
        start = now;
      }
    },
  };
}
