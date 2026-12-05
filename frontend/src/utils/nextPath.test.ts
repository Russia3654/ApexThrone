import { nextQuery, safeNext } from './nextPath';

const TOKEN = 'a'.repeat(64);

describe('safeNext', () => {
  test('accepts an invitation path', () => {
    expect(safeNext(`/invite/${TOKEN}`)).toBe(`/invite/${TOKEN}`);
  });

  test('no value gives the dashboard', () => {
    expect(safeNext(null)).toBe('/dashboard');
    expect(safeNext('')).toBe('/dashboard');
  });

  test.each([
    ['another site', 'https://evil.example/invite/' + TOKEN],
    ['a protocol-relative address', '//evil.example'],
    ['another page of the site', '/admin'],
    ['a token that is too short', '/invite/abc'],
    ['a token with other characters', '/invite/' + 'g'.repeat(64)],
    ['extra path after the token', `/invite/${TOKEN}/more`],
    ['a query after the token', `/invite/${TOKEN}?x=1`],
    ['a leading space', ` /invite/${TOKEN}`],
  ])('refuses %s', (_name, value) => {
    expect(safeNext(value)).toBe('/dashboard');
  });
});

describe('nextQuery', () => {
  test('the default path adds nothing', () => {
    expect(nextQuery('/dashboard')).toBe('');
  });

  test('an invitation path is encoded into the query', () => {
    expect(nextQuery(`/invite/${TOKEN}`)).toBe(`?next=%2Finvite%2F${TOKEN}`);
  });
});
