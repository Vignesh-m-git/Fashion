/** IntersectionObserver-based lazy triggering with a clean teardown. */

export interface LazyOptions {
  rootMargin?: string;
  threshold?: number | number[];
  /** Fire only the first time the element enters the viewport. */
  once?: boolean;
}

export function onIntersect(
  el: Element,
  cb: (entry: IntersectionObserverEntry) => void,
  opts: LazyOptions = {},
): () => void {
  const { rootMargin = '200px', threshold = 0, once = true } = opts;
  if (typeof IntersectionObserver === 'undefined') {
    // No IO support → act immediately so content is never blocked.
    cb({ isIntersecting: true } as IntersectionObserverEntry);
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          cb(entry);
          if (once) io.unobserve(entry.target);
        }
      }
    },
    { rootMargin, threshold },
  );
  io.observe(el);
  return () => io.disconnect();
}
