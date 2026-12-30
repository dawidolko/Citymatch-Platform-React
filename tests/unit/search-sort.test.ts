/*
 * Unit tests of the helpers behind the controls: the city search (folded
 * accents, best match first), the table sort (missing values last, ties by
 * name, what a press on a header does) and the slide-or-scroll decision of a
 * finger on a slider.
 */

import { describe, expect, it } from 'vitest';
import { fold, matchLevel, searchByName } from '../../src/lib/search';
import { nextSort, sortFromText, sortRows, sortToText } from '../../src/lib/sort';
import { touchIntent } from '../../src/lib/touch-intent';

const named = (...names: string[]) => names.map((name) => ({ name }));

describe('city search', () => {
  it('folds Polish and other accents', () => {
    expect(fold(' Łódź ')).toBe('lodz');
    expect(fold('Málaga')).toBe('malaga');
    expect(fold('Gießen')).toBe('giessen');
    expect(fold('Tromsø')).toBe('tromso');
  });

  it('puts the exact name first, then a start, a later word and any match', () => {
    const list = named('Stare Opole', 'Nowe Topole', 'Opole Lubelskie', 'Opole', 'Kraków');
    expect(searchByName(list, 'opole').map((c) => c.name)).toEqual([
      'Opole',
      'Opole Lubelskie',
      'Stare Opole',
      'Nowe Topole',
    ]);
  });

  it('finds a second part after a hyphen and keeps the list for an empty query', () => {
    expect(matchLevel('Bielsko-Biała', 'biala')).toBe(2);
    expect(matchLevel('Kraków', 'gdansk')).toBe(-1);
    const list = named('B', 'A');
    expect(searchByName(list, '  ')).toBe(list);
  });
});

describe('table sort', () => {
  const rows = [
    { name: 'B', value: 2 },
    { name: 'Ł', value: null },
    { name: 'A', value: 2 },
    { name: 'C', value: 9 },
  ];
  const names = (direction: 'ascending' | 'descending') =>
    sortRows(rows, (row) => row.value, direction, 'pl').map((row) => row.name);

  it('keeps missing values last in both directions and settles ties by name', () => {
    expect(names('ascending')).toEqual(['A', 'B', 'C', 'Ł']);
    expect(names('descending')).toEqual(['C', 'A', 'B', 'Ł']);
  });

  it('sorts names in the order of the language and does not change the input', () => {
    const list = named('Łódź', 'Lublin', 'Zabrze', 'Świdnica', 'Sopot');
    expect(sortRows(list, (c) => c.name, 'ascending', 'pl').map((c) => c.name)).toEqual([
      'Lublin',
      'Łódź',
      'Sopot',
      'Świdnica',
      'Zabrze',
    ]);
    expect(list[0]?.name).toBe('Łódź');
  });

  it('starts another column with its own direction and turns the same one round', () => {
    const sort = { key: 'name', direction: 'ascending' as const };
    expect(nextSort(sort, 'pay', 'descending')).toEqual({ key: 'pay', direction: 'descending' });
    expect(nextSort(sort, 'name', 'ascending')).toEqual({ key: 'name', direction: 'descending' });
    expect(sortFromText(sortToText(sort))).toEqual(sort);
  });
});

describe('finger on a slider', () => {
  it('waits for a clear move, then tells a slide from a scroll', () => {
    expect(touchIntent(3, 5)).toBe('pending');
    expect(touchIntent(-20, 6)).toBe('slide');
    expect(touchIntent(9, 30)).toBe('scroll');
  });
});
