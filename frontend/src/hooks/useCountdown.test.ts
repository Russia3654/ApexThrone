import { act, renderHook } from '@testing-library/react';
import { useCountdown } from './useCountdown';

beforeEach(() => {
  jest.useFakeTimers('modern');
  jest.setSystemTime(new Date(2026, 11, 11, 23, 59, 50));
});
afterEach(() => jest.useRealTimers());

test('starts with the time left and ticks down every second', () => {
  const { result } = renderHook(() => useCountdown('2026-12-12'));
  expect(result.current.seconds).toBe(10);

  act(() => {
    jest.advanceTimersByTime(3000);
  });

  expect(result.current.seconds).toBe(7);
});

test('stops its timer when unmounted', () => {
  const { unmount } = renderHook(() => useCountdown('2026-12-12'));

  unmount();

  expect(jest.getTimerCount()).toBe(0);
});
