/*
 * The ranked list under the podium, one ruled sheet like a table in a city
 * yearbook: place, city, a score bar with its number,
 * the criteria the city does best on, and a note when its score rests on only
 * part of the reader's weights. The first fifteen show at once; the rest open
 * on request so the page stays short on a phone.
 */

import { useState } from 'react';
import { Link } from 'react-router';
import { countryName, formatNumber } from '../lib/format';
import type { RankedCity } from '../lib/ranking';
import { cityPath } from '../lib/site';
import type { CompactCity, CriterionKey, Scope } from '../lib/types';
import { useLang } from '../lib/use-lang';

const FIRST = 15;

export function RankList({ ranked, scope }: { ranked: RankedCity<CompactCity>[]; scope: Scope }) {
  const { lang, t } = useLang();
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? ranked : ranked.slice(0, FIRST);
  return (
    <section aria-labelledby="ranking-title" className="mt-6">
      <h2 id="ranking-title" className="text-2xl font-extrabold">
        {t('rank.title', { count: ranked.length })}
      </h2>
      <ol className="card mt-3 px-3 sm:px-4">
        {shown.map((entry, index) => {
          const strengths = (Object.entries(entry.parts) as [CriterionKey, number][])
            .filter(([, p]) => p >= 0.75)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([key]) => t(`criterion.${key}.name`));
          const slug = entry.city.plSlug ?? entry.city.slug;
          return (
            <li
              key={entry.city.slug}
              className="rank-row grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 py-3 sm:grid-cols-[3rem_minmax(0,1fr)_14rem]"
            >
              <span className="tabular row-span-2 self-center text-center font-display text-3xl font-semibold text-ink-soft">
                {index + 1}
              </span>
              <div className="min-w-0 break-words">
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
              <div className="col-start-2 flex items-center gap-2 sm:col-start-3 sm:row-start-1 sm:row-span-2">
                <span
                  className="h-3 flex-1 overflow-hidden rounded-full border border-line bg-[var(--bar-track)]"
                  aria-hidden="true"
                >
                  <span
                    className="block h-full bg-[var(--bar)]"
                    style={{ width: `${entry.score}%` }}
                  />
                </span>
                <span className="tabular w-16 text-right text-sm font-bold">
                  {t('rank.scoreShort', { score: formatNumber(lang, entry.score, 0) })}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      {ranked.length > FIRST ? (
        <button
          type="button"
          className="btn mt-4"
          aria-expanded={showAll}
          onClick={() => setShowAll((v) => !v)}
        >
          {showAll ? t('rank.showFewer') : t('rank.showAll', { count: ranked.length })}
        </button>
      ) : null}
    </section>
  );
}
