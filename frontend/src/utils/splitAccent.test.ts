import { splitAccent } from './splitAccent';

test('the last word is the accent word', () => {
  expect(splitAccent('Frequently asked questions')).toEqual(['Frequently asked', 'questions']);
});

test('a one-word title is all accent', () => {
  expect(splitAccent('About')).toEqual(['', 'About']);
});

test('surrounding spaces are ignored', () => {
  expect(splitAccent('  Contact Us  ')).toEqual(['Contact', 'Us']);
});
