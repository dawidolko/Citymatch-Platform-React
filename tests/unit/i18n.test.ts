/*
 * Unit tests of the language files and the freshness rule: both languages hold
 * the same keys, no value is empty, placeholders match, and a snapshot older
 * than three refresh periods counts as stale.
 */

import { describe, expect, it } from 'vitest';
import { isStale } from '../../src/components/Freshness';
import { dictionaryKeys, translator } from '../../src/lib/i18n';

describe('language files', () => {
  it('have the same keys', () => {
    expect(dictionaryKeys('pl').sort()).toEqual(dictionaryKeys('en').sort());
  });

  it('have no empty value and the same placeholders', () => {
    const pl = translator('pl');
    const en = translator('en');
    const names = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of dictionaryKeys('pl')) {
      expect(pl(key).trim(), key).not.toBe('');
      expect(en(key).trim(), key).not.toBe('');
      expect(names(pl(key)), key).toEqual(names(en(key)));
    }
  });
});

describe('isStale', () => {
  const now = Date.parse('2026-12-01T00:00:00Z');
  it('is false inside three refresh periods and true after', () => {
    expect(isStale('2026-10-15T00:00:00Z', now)).toBe(false);
    expect(isStale('2026-08-01T00:00:00Z', now)).toBe(true);
    expect(isStale(null, now)).toBe(false);
  });
});
