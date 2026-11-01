/** Stable visual variation without changing values during a render. Returns [0, 1). */
export function scatter(index: number): number {
  const value = Math.sin((index + 1) * 127.1) * 43758.5453;
  return value - Math.floor(value);
}
