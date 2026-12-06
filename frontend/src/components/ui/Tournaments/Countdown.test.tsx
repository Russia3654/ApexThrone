import { act, render, screen } from '@testing-library/react';
import Countdown from './Countdown';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

test('shows the days, hours, minutes and seconds left', () => {
  jest.setSystemTime(new Date(2031, 0, 2, 20, 55, 55));
  render(<Countdown startDate="2031-01-05" />);

  const timer = screen.getByRole('timer');
  expect(timer).toHaveTextContent('02Days');
  expect(timer).toHaveTextContent('03Hours');
  expect(timer).toHaveTextContent('04Min');
  expect(timer).toHaveTextContent('05Sec');
});

test('counts down every second', () => {
  jest.setSystemTime(new Date(2031, 0, 4, 23, 59, 50));
  render(<Countdown startDate="2031-01-05" />);

  act(() => {
    jest.advanceTimersByTime(3000);
  });

  expect(screen.getByRole('timer')).toHaveTextContent('07Sec');
});

test('on the start day it says the tournament starts today', () => {
  jest.setSystemTime(new Date(2031, 0, 5, 9, 0, 0));
  render(<Countdown startDate="2031-01-05" />);

  expect(screen.getByRole('timer')).toHaveTextContent('Starts today');
});
