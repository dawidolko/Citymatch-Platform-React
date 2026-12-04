/*
 * The home hero: a photograph of a city skyline behind the question the site
 * answers, the way in, and four live tiles from the latest snapshot (best fit
 * with a score gauge and the top five scores, cities ranked, the data date,
 * and how many of the four sources are connected). The numbers are computed at
 * build time from data/cities.json, never typed in by hand. A dark scrim keeps
 * the text over the photo above 4.5:1, and the picture has a fixed aspect box
 * so nothing shifts while it loads.
 */

import { Link } from 'react-router';
import { formatDate, formatNumber } from '../lib/format';
import type { HeroSummary } from '../lib/data.server';
import { cityPath, PAGES } from '../lib/site';
import { useLang } from '../lib/use-lang';
import { Freshness } from './Freshness';

export const HERO_IMAGE = {
  widths: [640, 1024, 1600],
  sizes: '100vw',
  src: (width: number, ext: 'avif' | 'webp' | 'jpg') => `/img/hero-${width}.${ext}`,
  srcSet: (ext: 'avif' | 'webp' | 'jpg') =>
    [640, 1024, 1600].map((w) => `/img/hero-${w}.${ext} ${w}w`).join(', '),
};

function Tile({ label, children, id }: { label: string; children: React.ReactNode; id: string }) {
  return (
    <section aria-labelledby={id} className="card flex flex-col gap-2 p-4 text-ink">
      <h2 id={id} className="font-sans text-sm font-bold text-ink-soft">
        {label}
      </h2>
      {children}
    </section>
  );
}

function Sparkbars({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  return (
    <svg viewBox="0 0 60 24" className="h-6 w-16" aria-hidden="true" focusable="false">
      {values.map((value, i) => (
        <rect
          key={i}
          x={i * 12 + 1}
          y={24 - (value / max) * 22}
          width="9"
          height={(value / max) * 22}
          rx="2"
          fill="var(--bar)"
        />
      ))}
    </svg>
  );
}

export function Hero({ summary }: { summary: HeroSummary }) {
  const { lang, t } = useLang();
  const { top } = summary;
  const sourceKey = summary.scope === 'pl' ? 'source.gus' : 'source.eurostat';
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[#0b1218]">
      <picture>
        <source type="image/avif" srcSet={HERO_IMAGE.srcSet('avif')} sizes={HERO_IMAGE.sizes} />
        <source type="image/webp" srcSet={HERO_IMAGE.srcSet('webp')} sizes={HERO_IMAGE.sizes} />
        <img
          src={HERO_IMAGE.src(1024, 'jpg')}
          srcSet={HERO_IMAGE.srcSet('jpg')}
          sizes={HERO_IMAGE.sizes}
          width={1600}
          height={900}
          alt={t('hero.photoAlt')}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      </picture>
      <div className="hero-scrim absolute inset-0 -z-10" />
      <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-10 text-white sm:px-6 sm:pt-14">
        <p className="text-base font-bold text-[#9ff0e5]">{t('hero.eyebrow')}</p>
        <h1
          id="hero-title"
          className="mt-3 max-w-3xl text-5xl font-semibold sm:text-6xl lg:text-7xl"
        >
          {t('home.title')}
        </h1>
        <p className="mt-4 max-w-xl text-lg">{t('home.lead')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn btn-primary" href="#weights">
            {t('hero.cta')}
          </a>
          <Link className="btn" to={PAGES.sqm[lang]}>
            {t('hero.cta2')}
          </Link>
        </div>
        <div className="hero-tiles mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {top ? (
            <Tile id="tile-best" label={t('hero.tile.best')}>
              <p className="mt-auto font-display text-3xl font-semibold leading-tight">
                <Link
                  to={cityPath(lang, top.plSlug ?? top.slug)}
                  className="underline decoration-1 underline-offset-4"
                >
                  {top.name}
                </Link>
              </p>
              <div className="flex items-center gap-3">
                <span
                  className="h-2.5 flex-1 overflow-hidden rounded-full border border-line bg-[var(--bar-track)]"
                  aria-hidden="true"
                >
                  <span
                    className="block h-full bg-[var(--bar)]"
                    style={{ width: `${top.score}%` }}
                  />
                </span>
                <span className="tabular text-sm font-bold">
                  {t('rank.scoreShort', { score: formatNumber(lang, top.score, 0) })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-ink-soft">
                <Sparkbars values={summary.topScores} />
                <span>{t('hero.tile.top5', { list: summary.topScores.join(', ') })}</span>
              </div>
            </Tile>
          ) : (
            <Tile id="tile-best" label={t('hero.tile.best')}>
              <p className="text-sm">{t('data.notConnectedShort')}</p>
            </Tile>
          )}
          <Tile id="tile-cities" label={t('hero.tile.cities')}>
            <p className="tabular mt-auto font-display text-5xl font-semibold">
              {formatNumber(lang, summary.count)}
            </p>
            <p className="text-sm text-ink-soft">
              {summary.scope === 'pl'
                ? t('hero.tile.scope.pl')
                : t('hero.tile.scope.eu', { count: formatNumber(lang, summary.countries) })}
            </p>
          </Tile>
          <Tile id="tile-asof" label={t('hero.tile.asof')}>
            <p className="mt-auto font-display text-3xl font-semibold leading-tight">
              {formatDate(lang, summary.asOf)}
            </p>
            <p className="text-sm text-ink-soft">{t(sourceKey)}</p>
            <Freshness iso={summary.asOf} />
          </Tile>
          <Tile id="tile-sources" label={t('hero.tile.sources')}>
            <p className="tabular mt-auto font-display text-5xl font-semibold">
              {t('hero.tile.sourcesOf', { ok: summary.sourcesOk, all: 4 })}
            </p>
            <p className="text-sm text-ink-soft">{t('hero.tile.sourcesList')}</p>
          </Tile>
        </div>
      </div>
    </section>
  );
}
