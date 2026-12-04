/*
 * The podium for the three best-fitting cities, each with its skyline on top.
 *
 * The list is in rank order for screen readers and on narrow screens; from the
 * small breakpoint up, CSS order puts first place in the middle, second on the
 * left and third on the right, the way a podium stands.
 */

import { Link } from 'react-router';
import { formatNumber } from '../lib/format';
import type { RankedCity } from '../lib/ranking';
import { cityPath } from '../lib/site';
import type { CompactCity } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { Skyline } from './Skyline';

const STEP = [
  { height: 'sm:min-h-40', order: 'sm:order-2', fill: 'var(--gold)' },
  { height: 'sm:min-h-32', order: 'sm:order-1', fill: 'var(--silver)' },
  { height: 'sm:min-h-24', order: 'sm:order-3', fill: 'var(--bronze)' },
];

export function Podium({ ranked }: { ranked: RankedCity<CompactCity>[] }) {
  const { lang, t } = useLang();
  const top = ranked.filter((r) => r.enoughData).slice(0, 3);
  if (top.length === 0) return null;
  return (
    <section aria-labelledby="podium-title" className="card overflow-hidden p-4 sm:p-6">
      <h2 id="podium-title" className="text-2xl font-extrabold">
        {t('podium.title')}
      </h2>
      <ol className="mt-4 grid items-end gap-3 border-b-2 border-[var(--rule-strong)] sm:grid-cols-3">
        {top.map((entry, index) => {
          const step = STEP[index] ?? STEP[2]!;
          const slug = entry.city.plSlug ?? entry.city.slug;
          return (
            <li key={entry.city.slug} className={`flex flex-col ${step.order}`}>
              <Skyline
                slug={entry.city.slug}
                className="h-20 w-full sm:h-24"
                animate
                fill="var(--surface)"
              />
              <div
                className={`flex flex-col items-center justify-start gap-1 rounded-t-md border border-b-0 border-[var(--rule-strong)] px-2 py-3 text-center ${step.height}`}
                style={{ background: step.fill }}
              >
                <span className="text-sm font-bold">{t('podium.place', { place: index + 1 })}</span>
                <Link
                  to={cityPath(lang, slug)}
                  className="font-display text-2xl font-semibold leading-tight underline decoration-1 underline-offset-4"
                >
                  {entry.city.name}
                </Link>
                <span className="tabular text-sm font-semibold">
                  {t('rank.score', { score: formatNumber(lang, entry.score, 0) })}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
