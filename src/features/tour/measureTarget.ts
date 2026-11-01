export interface TourRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Target {
  measureInWindow: (callback: (x: number, y: number, w: number, h: number) => void) => void;
}

/** Retry while a screen mounts, but never leave the tour waiting on a detached view. */
export function measureTarget(getTarget: () => Target | undefined, onReady: (rect: TourRect | null) => void): () => void {
  let stopped = false;
  let retry: ReturnType<typeof setTimeout>;
  const finish = (rect: TourRect | null) => {
    if (stopped) return;
    stopped = true;
    clearTimeout(retry);
    clearTimeout(deadline);
    onReady(rect);
  };
  const deadline = setTimeout(() => finish(null), 2800);
  const find = () => {
    if (stopped) return;
    // Retry independently of the callback: detached native views may never invoke it.
    retry = setTimeout(find, 80);
    const node = getTarget();
    node?.measureInWindow((x, y, w, h) => {
      if (node !== getTarget()) return;
      if ([x, y, w, h].every(Number.isFinite) && w > 0 && h > 0) finish({ x, y, w, h });
    });
  };
  retry = setTimeout(find, 350);
  return () => {
    stopped = true;
    clearTimeout(retry);
    clearTimeout(deadline);
  };
}
