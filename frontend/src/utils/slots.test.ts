import { slotsLevel } from './slots';

test('plenty of places left is open', () => {
  expect(slotsLevel(6, 16)).toBe('open');
  expect(slotsLevel(0, 8)).toBe('open');
});

test('85 percent or more taken is almost full', () => {
  expect(slotsLevel(14, 16)).toBe('almost');
  expect(slotsLevel(7, 8)).toBe('almost');
});

test('every place taken is full', () => {
  expect(slotsLevel(8, 8)).toBe('full');
});
