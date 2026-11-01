/**
 * Set while a finger is on a swipe-to-delete row, so the sideways "next tab" swipe on the page behind it
 * stays out of the way. Gesture Handler and the page's PanResponder do not know about each other.
 */
let holders = 0;

export const swipeLock = {
  acquire(): void {
    holders += 1;
  },
  /** Released a moment late so the page's own release handler still sees the lock. */
  release(): void {
    setTimeout(() => {
      holders = Math.max(0, holders - 1);
    }, 350);
  },
  get active(): boolean {
    return holders > 0;
  },
};
