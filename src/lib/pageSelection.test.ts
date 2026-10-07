import { describe, expect, it } from 'vitest';
import { parsePageSelection } from './pageSelection';

describe('parsePageSelection', () => {
  it('parses single pages, ranges and open ranges', () => {
    expect(parsePageSelection('1-3, 5', 10)).toEqual([1, 2, 3, 5]);
    expect(parsePageSelection('8-', 10)).toEqual([8, 9, 10]);
    expect(parsePageSelection('-2', 10)).toEqual([1, 2]);
    expect(parsePageSelection(' 3 , 1-2 ,3', 10)).toEqual([1, 2, 3]);
  });

  it('rejects invalid input with a helpful message', () => {
    expect(parsePageSelection('', 5)).toHaveProperty('error');
    expect(parsePageSelection('abc', 5)).toEqual({ error: '“abc” is not a page or range.' });
    expect(parsePageSelection('4-2', 5)).toEqual({ error: '“4-2” goes backwards. Write it as 2-4.' });
    expect(parsePageSelection('6', 5)).toEqual({ error: 'This PDF has 5 pages; “6” is out of range.' });
    expect(parsePageSelection('0', 5)).toEqual({ error: 'Page numbers start at 1.' });
    expect(parsePageSelection('1 3', 5)).toEqual({ error: '“1 3” is not a page or range.' });
  });

  it('accepts the en and em dashes phone keyboards substitute for a hyphen', () => {
    expect(parsePageSelection('1–3, 5—', 6)).toEqual([1, 2, 3, 5, 6]);
  });
});
