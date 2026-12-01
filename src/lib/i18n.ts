/*
 * Translation lookup over lang/pl.json and lang/en.json.
 *
 * Both files hold the same flat keys. A {name} placeholder is replaced from the
 * vars argument. A missing key falls back to the key itself, which the unit
 * tests catch, so a gap never reaches a reader silently.
 */

import en from '../../lang/en.json';
import pl from '../../lang/pl.json';
import type { Lang } from './site';

const dictionaries: Record<Lang, Record<string, string>> = { pl, en };

export type Translate = (key: string, vars?: Record<string, string | number>) => string;

export const translator =
  (lang: Lang): Translate =>
  (key, vars) => {
    const template = dictionaries[lang][key] ?? key;
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      vars[name] === undefined ? match : String(vars[name]),
    );
  };

export const dictionaryKeys = (lang: Lang) => Object.keys(dictionaries[lang]);
