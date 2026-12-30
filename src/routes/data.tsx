/*
 * Data and method: each source with what it gives, the exact measures used,
 * their years, the time of the last fetch and the attribution its terms ask
 * for, followed by how the ranking turns those numbers into a score. The exact
 * tables and terms open on request.
 */

import { Fragment } from 'react';
import { Chapter } from '../components/Chapter';
import { SourceNote } from '../components/SourceNote';
import { loadCities, loadCredits } from '../lib/data.server';
import { formatDate, formatQuarter } from '../lib/format';
import { JsonLd } from '../components/JsonLd';
import { PageHead } from '../components/PageHead';
import { Disclosure } from '../components/ui/Disclosure';
import { pageTrail } from '../lib/breadcrumbs';
import { translator } from '../lib/i18n';
import { absolute, seo } from '../lib/seo';
import { langFromPath, PAGES, type Lang } from '../lib/site';
import { useLang } from '../lib/use-lang';
import type { Route } from './+types/data';

export const loader = () => {
  const { sources, generatedAt, pl, eu } = loadCities();
  return {
    credits: loadCredits(),
    sources,
    generatedAt,
    counts: {
      pl: pl.length,
      eu: eu.length,
      nbp: pl.filter((c) => c.details.nbp).length,
      gios: pl.filter((c) => c.values.air).length,
      costs: pl.filter((c) => c.values.cost).length,
    },
  };
};

const DATASETS = [
  { key: 'gus', url: 'https://bdl.stat.gov.pl/', publisher: 'Główny Urząd Statystyczny' },
  {
    key: 'eurostat',
    url: 'https://ec.europa.eu/eurostat/web/cities/database',
    publisher: 'Eurostat',
  },
  {
    key: 'nbp',
    url: 'https://nbp.pl/statystyka-i-sprawozdawczosc/rynek-nieruchomosci/',
    publisher: 'Narodowy Bank Polski',
  },
  {
    key: 'gios',
    url: 'https://powietrze.gios.gov.pl/',
    publisher: 'Główny Inspektorat Ochrony Środowiska',
  },
] as const;

const MISSING = ['commute', 'tickets', 'diesel', 'rent'] as const;

export const meta: Route.MetaFunction = ({ location }) => {
  const lang = langFromPath(location.pathname);
  const t = translator(lang);
  return seo({
    lang,
    title: t('data.meta.title'),
    description: t('data.meta.description'),
    paths: PAGES.data,
  });
};

const datasetsJsonLd = (lang: Lang) => {
  const t = translator(lang);
  return {
    '@context': 'https://schema.org',
    '@graph': DATASETS.map((d) => ({
      '@type': 'Dataset',
      name: t(`data.${d.key}.name`),
      description: t(`data.${d.key}.gives`),
      url: absolute(PAGES.data[lang]),
      isBasedOn: d.url,
      creator: { '@type': 'Organization', name: d.publisher },
      inLanguage: lang === 'pl' ? 'pl-PL' : 'en-GB',
    })),
  };
};

export default function Data({ loaderData }: Route.ComponentProps) {
  const { lang, t } = useLang();
  const { sources, counts, credits } = loaderData;
  const status = {
    gus: sources.gus
      ? t('data.fetched', { date: formatDate(lang, sources.gus.fetchedAt) })
      : t('data.notConnectedShort'),
    eurostat: sources.eurostat
      ? t('data.fetched', { date: formatDate(lang, sources.eurostat.fetchedAt) })
      : t('data.notConnectedShort'),
    nbp: sources.nbp
      ? t('data.fetchedQuarter', {
          date: formatDate(lang, sources.nbp.fetchedAt),
          quarter: sources.nbp.latestQuarter ? formatQuarter(lang, sources.nbp.latestQuarter) : '',
        })
      : t('data.notConnectedShort'),
    gios: sources.gios
      ? t('data.fetched', { date: formatDate(lang, sources.gios.fetchedAt) })
      : t('data.notConnectedShort'),
  };
  return (
    <>
      <JsonLd data={datasetsJsonLd(lang)} />
      <PageHead
        trail={pageTrail(lang, 'data')}
        title={t('data.title')}
        lead={t('data.lead')}
        seed="data-sources"
      />
      <div className="ruled card mt-8">
        {DATASETS.map((d) => (
          <section key={d.key} aria-labelledby={`src-${d.key}`} className="source-row">
            <div>
              <h2 id={`src-${d.key}`} className="text-xl font-extrabold">
                {t(`data.${d.key}.name`)}
              </h2>
              <p className="mt-2 text-sm text-ink-soft">{status[d.key]}</p>
            </div>
            <div className="min-w-0">
              <p>{t(`data.${d.key}.gives`)}</p>
              <p className="mt-1">
                <a href={d.url} className="inline-flex min-h-11 items-center underline">
                  {t('data.visit', { name: d.publisher })}
                </a>
              </p>
              <Disclosure label={t('data.details')}>
                <dl className="grid gap-x-6 gap-y-1 pt-1 pb-2 text-sm sm:grid-cols-[auto_1fr]">
                  {(['measures', 'access', 'terms'] as const).map((key) => (
                    <Fragment key={key}>
                      <dt className="font-bold">{t(`data.${key}`)}</dt>
                      <dd className="mb-2 max-w-prose break-words">{t(`data.${d.key}.${key}`)}</dd>
                    </Fragment>
                  ))}
                </dl>
              </Disclosure>
            </div>
          </section>
        ))}
      </div>
      <p className="mt-4 text-sm text-ink-soft">
        {t('data.counts', {
          pl: counts.pl,
          eu: counts.eu,
          nbp: counts.nbp,
          gios: counts.gios,
          costs: counts.costs,
        })}
      </p>

      <Chapter id="method-title" title={t('method.title')}>
        <ol className="list-decimal space-y-2 pl-6">
          <li>{t('method.step1')}</li>
          <li>{t('method.step2')}</li>
          <li>{t('method.step3')}</li>
          <li>{t('method.step4')}</li>
        </ol>
      </Chapter>
      <Chapter id="limits-title" title={t('method.limitsTitle')}>
        <ul className="list-disc space-y-2 pl-6">
          <li>{t('method.limit1')}</li>
          <li>{t('method.limit2')}</li>
          <li>{t('method.limit3')}</li>
          <li>{t('method.limit4')}</li>
        </ul>
      </Chapter>
      <Chapter id="missing-title" title={t('data.missing.title')}>
        <p>{t('data.missing.lead')}</p>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {MISSING.map((key) => (
            <li key={key}>{t(`data.missing.${key}`)}</li>
          ))}
        </ul>
      </Chapter>
      <Chapter id="credits-title" title={t('credits.title')}>
        <ul className="list-disc space-y-2 pl-6">
          {credits.map((credit) => (
            <li key={credit.file}>
              {t('credits.text', {
                title: credit.title,
                author: credit.author,
                licence: credit.licence,
              })}{' '}
              <a className="underline" href={credit.source} rel="noopener noreferrer">
                {t('credits.link')}
              </a>
              {' · '}
              <a className="underline" href={credit.licenceUrl} rel="noopener noreferrer">
                {credit.licence}
              </a>
            </li>
          ))}
        </ul>
      </Chapter>
      <SourceNote keys={['gus', 'eurostat', 'nbp', 'gios']} />
    </>
  );
}
