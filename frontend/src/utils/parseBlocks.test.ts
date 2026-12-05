import { parseBlocks } from './parseBlocks';

test('plain text is one paragraph', () => {
  expect(parseBlocks('Hello there.')).toEqual([{ kind: 'paragraph', text: 'Hello there.' }]);
});

test('a blank line splits two paragraphs', () => {
  expect(parseBlocks('One.\n\nTwo.')).toEqual([
    { kind: 'paragraph', text: 'One.' },
    { kind: 'paragraph', text: 'Two.' },
  ]);
});

test('lines starting with "- " become one bullet list without the marker', () => {
  expect(parseBlocks('- A\n- B')).toEqual([{ kind: 'bullets', items: ['A', 'B'] }]);
});

test('lines starting with "1. " become one numbered list without the marker', () => {
  expect(parseBlocks('1. First\n2. Second')).toEqual([
    { kind: 'numbers', items: ['First', 'Second'] },
  ]);
});

test('text before a list stays a separate paragraph', () => {
  expect(parseBlocks('Steps:\n- A')).toEqual([
    { kind: 'paragraph', text: 'Steps:' },
    { kind: 'bullets', items: ['A'] },
  ]);
});

test('a dash without a space is not a list', () => {
  expect(parseBlocks('-A')).toEqual([{ kind: 'paragraph', text: '-A' }]);
});

test('HTML stays plain text', () => {
  expect(parseBlocks('<b>x</b>')).toEqual([{ kind: 'paragraph', text: '<b>x</b>' }]);
});

test('empty text gives no blocks', () => {
  expect(parseBlocks('')).toEqual([]);
});
