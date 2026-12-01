/*
 * Turns a criterion value into text with its unit, in the reader's language,
 * using the unit templates in the language files.
 */

import { CRITERIA } from './criteria';
import { formatNumber } from './format';
import type { Translate } from './i18n';
import type { Lang } from './site';
import type { CriterionKey, Scope } from './types';

export const valueText = (
  t: Translate,
  lang: Lang,
  scope: Scope,
  key: CriterionKey,
  value: number,
) => {
  const decimals = CRITERIA.find((c) => c.key === key)?.decimals[scope] ?? 0;
  return t(`criterion.${key}.${scope}.unit`, { value: formatNumber(lang, value, decimals) });
};

export const squareMetres = (wage: number, price: number) =>
  Math.round(((wage * 12) / price) * 10) / 10;
