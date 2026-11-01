import { measureTarget } from '../measureTarget';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
});

it.each(['missing', 'empty', 'detached'])('shows fallback controls for a %s target', (kind) => {
  const ready = jest.fn();
  const target = kind === 'missing' ? undefined : {
    measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => {
      if (kind === 'empty') cb(0, 0, 0, 0);
    },
  };
  measureTarget(() => target, ready);
  jest.advanceTimersByTime(3000);
  expect(ready).toHaveBeenCalledTimes(1);
  expect(ready).toHaveBeenCalledWith(null);
  expect(jest.getTimerCount()).toBe(0);
});

it('finds the new screen when its target mounts later', () => {
  const ready = jest.fn();
  const target = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => cb(10, 20, 300, 200) };
  let mounted = false;
  measureTarget(() => mounted ? target : undefined, ready);
  jest.advanceTimersByTime(500);
  mounted = true;
  jest.advanceTimersByTime(3000);
  expect(ready).toHaveBeenCalledTimes(1);
  expect(ready).toHaveBeenCalledWith({ x: 10, y: 20, w: 300, h: 200 });
});

it('ignores a late measurement after leaving the step or starting a replay', () => {
  const ready = jest.fn();
  let callback: ((x: number, y: number, w: number, h: number) => void) | undefined;
  const target = { measureInWindow: (cb: NonNullable<typeof callback>) => { callback = cb; } };
  const cancel = measureTarget(() => target, ready);
  jest.advanceTimersByTime(350);
  cancel();
  callback?.(10, 20, 300, 200);
  jest.advanceTimersByTime(3000);
  expect(ready).not.toHaveBeenCalled();
  expect(jest.getTimerCount()).toBe(0);
});
