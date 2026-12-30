/*
 * How a city got its score: a popover (Base UI) with the points of each
 * criterion the reader gave a weight to, the weight, and the value behind it
 * with its year. One popover serves the whole ranking: every score in the list
 * is a trigger that hands over its own city.
 */

import { Popover } from '@base-ui/react/popover';
import { useRef } from 'react';
import { Link } from 'react-router';
import { criteriaFor, type Weights } from '../lib/criteria';
import { formatNumber } from '../lib/format';
import type { RankedCity } from '../lib/ranking';
import { PAGES } from '../lib/site';
import type { CompactCity, Scope } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { valueText } from '../lib/values';
import { pastelClass } from './WeightPanel';

export type ScoreHandle = Popover.Handle<RankedCity<CompactCity>>;

type TriggerProps = { handle: ScoreHandle; entry: RankedCity<CompactCity> };

export function ScoreTrigger({ handle, entry }: TriggerProps) {
  const { lang, t } = useLang();
  const score = formatNumber(lang, entry.score, 0);
  return (
    <Popover.Trigger
      handle={handle}
      payload={entry}
      className="score-trigger"
      aria-label={t('rank.explain', { city: entry.city.name, score })}
    >
      <span className="score-bar" aria-hidden="true">
        <span style={{ width: `${entry.score}%` }} />
      </span>
      <span className="score-number tabular">{t('rank.scoreShort', { score })}</span>
    </Popover.Trigger>
  );
}

type DetailsProps = { handle: ScoreHandle; scope: Scope; weights: Weights };

export function ScoreDetails({ handle, scope, weights }: DetailsProps) {
  const { lang, t } = useLang();
  const popup = useRef<HTMLDivElement>(null);
  const active = criteriaFor(scope).filter((criterion) => weights[criterion.key] > 0);
  return (
    <Popover.Root handle={handle}>
      {({ payload: entry }) => (
        <Popover.Portal>
          <Popover.Positioner className="popup-layer" sideOffset={4} collisionPadding={12}>
            <Popover.Popup ref={popup} initialFocus={popup} className="popup popover score-popover">
              {entry ? (
                <>
                  <Popover.Title className="popover-title">
                    {t('rank.explainTitle', {
                      city: entry.city.name,
                      score: formatNumber(lang, entry.score, 0),
                    })}
                  </Popover.Title>
                  <ul className="score-parts">
                    {active.map(({ key }) => {
                      const part = entry.parts[key];
                      const value = entry.city.values[key];
                      return (
                        <li key={key}>
                          <span className="flex items-center gap-2 font-bold">
                            <span className={`key ${pastelClass(key)}`} aria-hidden="true" />
                            {t(`criterion.${key}.name`)}
                          </span>
                          <span className="tabular text-right font-bold">
                            {part === undefined
                              ? t('city.noDataShort')
                              : t('rank.points', { points: formatNumber(lang, part * 100, 0) })}
                          </span>
                          <span className="text-ink-soft">
                            {value
                              ? `${valueText(t, lang, scope, key, value[0])}, ${value[1]}`
                              : t('city.noData')}
                          </span>
                          <span className="text-right text-ink-soft">
                            {t('rank.weight', { weight: weights[key] })}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <Popover.Description className="mt-3 text-sm text-ink-soft">
                    {t('rank.explainText')}
                  </Popover.Description>
                  <p className="mt-1 text-sm">
                    <Link
                      to={`${PAGES.data[lang]}#method-title`}
                      className="inline-flex min-h-11 items-center underline"
                    >
                      {t('rank.explainMore')}
                    </Link>
                  </p>
                </>
              ) : null}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      )}
    </Popover.Root>
  );
}
