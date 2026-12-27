/**
 * Device & WebGL capability detection.
 * Drives: whether 3D is attempted at all, render resolution cap, particle/
 * geometry density, and whether expensive effects are disabled.
 */

export type DeviceTier = 'high' | 'mid' | 'low';

export interface Capabilities {
  webgl: boolean;
  webgl2: boolean;
  tier: DeviceTier;
  reducedMotion: boolean;
  saveData: boolean;
  maxDpr: number;
  coarsePointer: boolean;
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

export function detectWebGL(): { webgl: boolean; webgl2: boolean } {
  try {
    const c = document.createElement('canvas');
    const gl2 = c.getContext('webgl2');
    if (gl2) return { webgl: true, webgl2: true };
    const gl1 = c.getContext('webgl') ?? c.getContext('experimental-webgl');
    return { webgl: !!gl1, webgl2: false };
  } catch {
    return { webgl: false, webgl2: false };
  }
}

export function detectCapabilities(): Capabilities {
  const nav = navigator as NavigatorWithHints;
  const { webgl, webgl2 } = detectWebGL();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const saveData = !!nav.connection?.saveData;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;

  let tier: DeviceTier = 'high';
  if (!webgl2 || mem <= 2 || cores <= 2 || saveData) tier = 'low';
  else if (coarsePointer || mem <= 4 || cores <= 4) tier = 'mid';

  const maxDpr = tier === 'high' ? 2 : tier === 'mid' ? 1.5 : 1;
  return { webgl, webgl2, tier, reducedMotion, saveData, maxDpr, coarsePointer };
}
