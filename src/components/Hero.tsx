/*
 * The home hero: the question the site answers, the way in, and a live result
 * from the latest snapshot (the best-fitting city with the default weights,
 * how many cities were ranked, the source and its date). The result is
 * computed at build time from data/cities.json, never typed in by hand.
 */

import { Link } from 'react-router';
import { formatDate, formatNumber } from '../lib/format';
import type { HeroSummary } from '../lib/data.server';
import { cityPath, PAGES } from '../lib/site';
import { useLang } from '../lib/use-lang';
import { Freshness } from './Freshness';
import { Skyline } from './Skyline';

export function Hero({ summary }: { summary: HeroSummary }) {
  const { lang, t } = useLang();
  const { top } = summary;
  const sourceKey = summary.scope === 'pl' ? 'source.gus' : 'source.eurostat';
  return (
    <section
      aria-labelledby="hero-title"
      className="grid grid-cols-[minmax(0,1fr)] gap-8 py-4 lg:grid-cols-[1.15fr_1fr] lg:items-center"
    >
      <div>
        <p className="inline-block rounded-full border-[1.5px] border-line bg-p-climate px-3 py-1 text-sm font-bold text-ink">
          {t('hero.eyebrow')}
        </p>
        <h1 id="hero-title" className="mt-4 text-4xl font-extrabold sm:text-5xl lg:text-6xl">
          {t('home.title')}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-ink-soft">{t('home.lead')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn btn-primary" href="#weights">
            {t('hero.cta')}
          </a>
          <Link className="btn" to={PAGES.sqm[lang]}>
            {t('hero.cta2')}
          </Link>
        </div>
      </div>
      {top ? (
        <aside aria-labelledby="hero-live" className="card overflow-hidden bg-p-pay p-5">
          <h2 id="hero-live" className="font-display text-base font-bold">
            {t('hero.live.title')}
          </h2>
          <Skyline slug={top.slug} className="mt-2 h-28 w-full" animate fill="var(--surface)" />
          <p className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            <Link to={cityPath(lang, top.plSlug ?? top.slug)} className="underline">
              {top.name}
            </Link>
          </p>
          <p className="tabular mt-1 text-lg font-semibold">
            {t('hero.live.score', { score: formatNumber(lang, top.score, 0) })}
          </p>
          <p className="tabular mt-3 text-sm">
            {t('hero.live.count', {
              count: formatNumber(lang, summary.count),
              scope: t(`hero.live.scope.${summary.scope}`),
            })}
          </p>
          <p className="mt-1 text-sm">
            {t('hero.live.asof', { source: t(sourceKey), date: formatDate(lang, summary.asOf) })}
          </p>
          <Freshness iso={summary.asOf} />
        </aside>
      ) : (
        <aside className="card bg-p-housing p-5">
          <p>{t('data.notConnected')}</p>
        </aside>
      )}
    </section>
  );
}
