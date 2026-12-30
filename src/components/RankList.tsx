/*
 * The ranked list under the podium, one ruled sheet like a table in a city
 * yearbook: place, city, the criteria the city does best on, a note when its
 * score rests on only part of the reader's weights, and the score, which opens
 * the points behind it. A field finds one city and shows its place. The first
 * fifteen show at once; the rest open on request, a long list in steps, so the
 * page stays short on a phone.
 */

import { Popover } from '@base-ui/react/popover';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import type { Weights } from '../lib/criteria';
import { countryName } from '../lib/format';
import type { RankedCity } from '../lib/ranking';
import { searchByName } from '../lib/search';
import { cityPath } from '../lib/site';
import type { CompactCity, CriterionKey, Scope } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { Icon } from './Icon';
import { ScoreDetails, ScoreTrigger } from './ScoreDetails';

const FIRST = 15;
const STEP = 50;

type Props = { ranked: RankedCity<CompactCity>[]; scope: Scope; weights: Weights };

export function RankList({ ranked, scope, weights }: Props) {
  const { lang, t } = useLang();
  const [limit, setLimit] = useState(FIRST);
  const [query, setQuery] = useState('');
  const [handle] = useState(() => Popover.createHandle<RankedCity<CompactCity>>());

  const placed = useMemo(
    () => ranked.map((entry, index) => ({ entry, place: index + 1, name: entry.city.name })),
    [ranked],
  );
  const searching = query.trim() !== '';
  const matches = searching ? searchByName(placed, query) : placed;
  const shown = matches.slice(0, searching ? STEP : limit);
  const left = ranked.length - limit;
  const next = left > STEP * 2 ? STEP : left;

  return (
    <section aria-labelledby="ranking-title" className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h2 id="ranking-title" className="scroll-mt-4 text-2xl font-extrabold">
          {t('rank.title', { count: ranked.length })}
        </h2>
        <div className="w-full sm:w-64">
          <label htmlFor="rank-find" className="field-label">
            {t('rank.find')}
          </label>
          <div className="field-box">
            <Icon name="search" className="ml-3 h-5 w-5 flex-none text-ink-soft" />
            <input
              id="rank-find"
              type="search"
              className="field-input"
              value={query}
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {searching
          ? matches[0]
            ? t('rank.found', { city: matches[0].name, place: matches[0].place })
            : t('cities.none')
          : ''}
      </p>
      {shown.length ? (
        <ol className="card mt-3 px-3 sm:px-4">
          {shown.map(({ entry, place }) => {
            const strengths = (Object.entries(entry.parts) as [CriterionKey, number][])
              .filter(([, p]) => p >= 0.75)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3)
              .map(([key]) => t(`criterion.${key}.name`));
            const slug = entry.city.plSlug ?? entry.city.slug;
            return (
              <li key={entry.city.slug} value={place} className="rank-row">
                <span className="rank-place tabular">{place}</span>
                <div className="rank-city">
                  <Link
                    to={cityPath(lang, slug)}
                    className="font-display text-xl font-semibold underline decoration-1 underline-offset-4"
                  >
                    {entry.city.name}
                  </Link>
                  {scope === 'eu' ? (
                    <span className="ml-2 text-sm text-ink-soft">
                      {countryName(lang, entry.city.country)}
                    </span>
                  ) : null}
                  <p className="text-sm text-ink-soft">
                    {strengths.length
                      ? t('rank.strengths', { list: strengths.join(', ') })
                      : t('rank.noStrengths')}
                    {entry.coverage < 1
                      ? ` ${t('rank.coverage', { percent: Math.round(entry.coverage * 100) })}`
                      : ''}
                    {!entry.enoughData ? ` ${t('rank.tooLittle')}` : ''}
                  </p>
                </div>
                <div className="rank-score">
                  <ScoreTrigger handle={handle} entry={entry} />
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="card mt-3 p-4">{t('cities.none')}</p>
      )}
      <ScoreDetails handle={handle} scope={scope} weights={weights} />
      {!searching && ranked.length > FIRST ? (
        <div className="mt-4 flex flex-wrap gap-3">
          {left > 0 ? (
            <button type="button" className="btn" onClick={() => setLimit(limit + next)}>
              {next === left
                ? t('rank.showAll', { count: ranked.length })
                : t('rank.showMore', { count: next })}
            </button>
          ) : null}
          {limit > FIRST ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setLimit(FIRST);
                document.getElementById('ranking-title')?.scrollIntoView({ block: 'start' });
              }}
            >
              {t('rank.showFewer')}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
