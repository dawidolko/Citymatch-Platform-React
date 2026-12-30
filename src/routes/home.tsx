/*
 * Home: the ranking. The reader sets the weights, picks Poland or Europe, and
 * the podium and the list re-rank at once in the browser. Polish cities come
 * with the page; the European list loads on demand. On a phone the leading city
 * stays in view while the weights are set, because the list is further down.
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
import { MAX_WEIGHT, type Weights } from '../lib/criteria';
import { formatNumber } from '../lib/format';
import type { CriterionKey } from '../lib/types';
import { Freshness } from '../components/Freshness';
import { Hero, HERO_IMAGE } from '../components/Hero';
import { HomeSections } from '../components/HomeSections';
import { Icon } from '../components/Icon';
import { JsonLd } from '../components/JsonLd';
import { Podium } from '../components/Podium';
import { RankList } from '../components/RankList';
import { SourceNote } from '../components/SourceNote';
import { SegmentField } from '../components/ui/SegmentField';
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

  const focusOn = (keys: CriterionKey[]) => {
    update({
      weights: {
        ...state.weights,
        ...(Object.fromEntries(keys.map((key) => [key, MAX_WEIGHT])) as Partial<Weights>),
      },
    });
    const heading = document.getElementById('weights');
    heading?.scrollIntoView({ block: 'start' });
    heading?.focus({ preventScroll: true });
  };

  const leader = ranked[0]?.enoughData ? ranked[0] : null;

  return (
    <>
      <JsonLd data={homeJsonLd(lang)} />
      <Hero summary={loaderData.hero} />

      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="weights" tabIndex={-1} className="scroll-mt-4 text-3xl font-extrabold">
            {t('ranking.heading')}
          </h2>
          <SegmentField
            label={t('scope.legend')}
            value={state.scope}
            options={(['pl', 'eu'] as const).map((scope) => ({
              value: scope,
              label: t(`scope.${scope}`),
            }))}
            onChange={(scope) => update({ scope })}
          />
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-soft">{t(`scope.${state.scope}.note`)}</p>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
          <div className="weights-column">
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
            {leader ? (
              <a className="leader-bar" href="#ranking-title">
                <span className="min-w-0 truncate">
                  <span className="sr-only">{t('rank.leader')} </span>
                  <strong>1. {leader.city.name}</strong>
                </span>
                <span className="tabular flex-none font-bold">
                  {t('rank.scoreShort', { score: formatNumber(lang, leader.score, 0) })}
                </span>
                <Icon name="chevron" className="h-4 w-4 flex-none" />
              </a>
            ) : null}
          </div>
          <div className="min-w-0" aria-busy={europe.status === 'loading'}>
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
            <RankList
              key={state.scope}
              ranked={ranked}
              scope={state.scope}
              weights={state.weights}
            />
            <Freshness iso={loaderData.hero.asOf} />
            <SourceNote keys={state.scope === 'pl' ? ['gus', 'gios', 'eurostat'] : ['eurostat']} />
          </div>
        </div>
      </div>
      <HomeSections onFocusOn={focusOn} />
    </>
  );
}
