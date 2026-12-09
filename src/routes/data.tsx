/*
 * Data and method: each source with what it gives, the exact measures used,
 * their years, the time of the last fetch and the attribution its terms ask
 * for, followed by how the ranking turns those numbers into a score.
 */

import { SourceNote } from '../components/SourceNote';
import { loadCities, loadCredits } from '../lib/data.server';
import { formatDate, formatQuarter } from '../lib/format';
import { JsonLd } from '../components/JsonLd';
import { PageHead } from '../components/PageHead';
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
        eyebrow={t('data.eyebrow')}
        title={t('data.title')}
        lead={t('data.lead')}
        seed="data-sources"
      />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {DATASETS.map((d) => (
          <section key={d.key} aria-labelledby={`src-${d.key}`} className="card flex flex-col p-5">
            <h2 id={`src-${d.key}`} className="text-xl font-extrabold">
              {t(`data.${d.key}.name`)}
            </h2>
            <p className="mt-2">{t(`data.${d.key}.gives`)}</p>
            <h3 className="mt-3 font-sans text-sm font-bold">{t('data.measures')}</h3>
            <p className="text-sm">{t(`data.${d.key}.measures`)}</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-rule pt-3 text-sm">
              <dt className="font-semibold">{t('data.status')}</dt>
              <dd>{status[d.key]}</dd>
              <dt className="font-semibold">{t('data.access')}</dt>
              <dd>{t(`data.${d.key}.access`)}</dd>
              <dt className="font-semibold">{t('data.terms')}</dt>
              <dd>{t(`data.${d.key}.terms`)}</dd>
            </dl>
            <p className="mt-auto pt-3 text-sm">
              <a href={d.url} className="inline-flex min-h-6 items-center underline">
                {t('data.visit', { name: d.publisher })}
              </a>
            </p>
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

      <section aria-labelledby="missing-title" className="mt-10 max-w-3xl">
        <h2 id="missing-title" className="section-title text-2xl font-extrabold">
          {t('data.missing.title')}
        </h2>
        <p className="mt-2">{t('data.missing.lead')}</p>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {MISSING.map((key) => (
            <li key={key}>{t(`data.missing.${key}`)}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="method-title" className="mt-10 max-w-3xl">
        <h2 id="method-title" className="section-title text-2xl font-extrabold">
          {t('method.title')}
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6">
          <li>{t('method.step1')}</li>
          <li>{t('method.step2')}</li>
          <li>{t('method.step3')}</li>
          <li>{t('method.step4')}</li>
        </ol>
        <h3 className="mt-6 font-display text-xl font-bold">{t('method.limitsTitle')}</h3>
        <ul className="mt-2 list-disc space-y-2 pl-6">
          <li>{t('method.limit1')}</li>
          <li>{t('method.limit2')}</li>
          <li>{t('method.limit3')}</li>
          <li>{t('method.limit4')}</li>
        </ul>
      </section>
      <section aria-labelledby="credits-title" className="mt-10 max-w-3xl">
        <h2 id="credits-title" className="section-title text-2xl font-extrabold">
          {t('credits.title')}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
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
      </section>
      <SourceNote keys={['gus', 'eurostat', 'nbp', 'gios']} />
    </>
  );
}
