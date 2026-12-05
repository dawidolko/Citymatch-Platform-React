/*
 * Home: the ranking. The reader sets the weights, picks Poland or Europe, and
 * the podium and the list re-rank at once in the browser. Polish cities come
 * with the page; the European list loads on demand.
 */

import { useMemo, useState } from 'react';
import { compactPl, heroSummary, loadCities } from '../lib/data.server';
import { rankCities } from '../lib/ranking';
import { homeJsonLd, seo } from '../lib/seo';
import { langFromPath, PAGES } from '../lib/site';
import { translator } from '../lib/i18n';
import { useEurope } from '../lib/use-europe';
import { useLang } from '../lib/use-lang';
import { useRankingState } from '../lib/use-ranking-state';
import type { Scope } from '../lib/types';
import { Freshness } from '../components/Freshness';
import { Hero, HERO_IMAGE } from '../components/Hero';
import { HomeSections } from '../components/HomeSections';
import { JsonLd } from '../components/JsonLd';
import { Podium } from '../components/Podium';
import { RankList } from '../components/RankList';
import { SourceNote } from '../components/SourceNote';
import { WeightPanel } from '../components/WeightPanel';
import type { Route } from './+types/home';

export const loader = () => {
  const data = loadCities();
  return { pl: data.pl.map(compactPl), hero: heroSummary() };
};

export const links: Route.LinksFunction = () => [
  {
    rel: 'preload',
    as: 'image',
    href: HERO_IMAGE.src(1024, 'avif'),
    imageSrcSet: HERO_IMAGE.srcSet('avif'),
    imageSizes: HERO_IMAGE.sizes,
    type: 'image/avif',
    fetchPriority: 'high',
  },
];

export const meta: Route.MetaFunction = ({ location }) => {
  const lang = langFromPath(location.pathname);
  const t = translator(lang);
  return seo({
    lang,
    title: t('home.meta.title'),
    description: t('home.meta.description'),
    paths: PAGES.home,
  });
};

export default function Home({ loaderData }: Route.ComponentProps) {
  const { lang, t } = useLang();
  const { state, update, setWeight, reset } = useRankingState(loaderData.hero.scope);
  const europe = useEurope(state.scope === 'eu');
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');

  const ranked = useMemo(() => {
    const cities = state.scope === 'pl' ? loaderData.pl : (europe.cities ?? []);
    return rankCities(cities, state.scope, state.weights, state.sizePreference);
  }, [loaderData.pl, europe.cities, state.scope, state.weights, state.sizePreference]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
  };

  const scopes: Scope[] = ['pl', 'eu'];

  return (
    <>
      <JsonLd data={homeJsonLd(lang)} />
      <Hero summary={loaderData.hero} />

      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6">
        <div id="weights" className="flex scroll-mt-4 flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold">{t('ranking.heading')}</h2>
          <fieldset className="flex rounded-md border border-line bg-surface p-0.5">
            <legend className="sr-only">{t('scope.legend')}</legend>
            {scopes.map((scope) => (
              <label
                key={scope}
                className={`inline-flex min-h-10 min-w-24 cursor-pointer items-center justify-center rounded-[3px] px-4 font-bold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--focus)] ${
                  state.scope === scope ? 'bg-accent text-accent-ink' : ''
                }`}
              >
                <input
                  type="radio"
                  name="scope"
                  value={scope}
                  checked={state.scope === scope}
                  onChange={() => update({ scope })}
                  className="sr-only"
                />
                {t(`scope.${scope}`)}
              </label>
            ))}
          </fieldset>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-soft">{t(`scope.${state.scope}.note`)}</p>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
          <div className="lg:sticky lg:top-4">
            <WeightPanel
              scope={state.scope}
              weights={state.weights}
              sizePreference={state.sizePreference}
              onWeight={setWeight}
              onSizePreference={(sizePreference) => update({ sizePreference })}
              onReset={reset}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" className="btn" onClick={copyLink}>
                {t('share.copy')}
              </button>
              <span role="status" className="text-sm">
                {copied === 'done' ? t('share.done') : copied === 'failed' ? t('share.failed') : ''}
              </span>
            </div>
          </div>
          <div aria-busy={europe.status === 'loading'}>
            <p role="status" className="sr-only">
              {ranked.length
                ? t('rank.announce', {
                    list: ranked
                      .slice(0, 3)
                      .map((r, i) => `${i + 1}. ${r.city.name}`)
                      .join(', '),
                  })
                : ''}
            </p>
            {state.scope === 'eu' && europe.status === 'loading' ? (
              <p>{t('scope.loading')}</p>
            ) : null}
            {state.scope === 'eu' && europe.status === 'error' ? <p>{t('scope.error')}</p> : null}
            {state.scope === 'pl' && loaderData.pl.length === 0 ? (
              <p className="card bg-p-housing p-4">{t('data.notConnected')}</p>
            ) : null}
            <Podium ranked={ranked} />
            <RankList ranked={ranked} scope={state.scope} />
            <Freshness iso={loaderData.hero.asOf} />
            <SourceNote keys={state.scope === 'pl' ? ['gus', 'gios', 'eurostat'] : ['eurostat']} />
          </div>
        </div>
      </div>
      <HomeSections />
    </>
  );
}
