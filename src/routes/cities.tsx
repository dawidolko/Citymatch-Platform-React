/*
 * All cities: a table of the Polish cities with their key numbers, and the
 * European Urban Audit cities grouped by country, with a filter by name. Every
 * row links to the city card.
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { PageHead } from '../components/PageHead';
import { pageTrail } from '../lib/breadcrumbs';
import { SourceNote } from '../components/SourceNote';
import { loadCities } from '../lib/data.server';
import { countryName } from '../lib/format';
import { translator } from '../lib/i18n';
import { seo } from '../lib/seo';
import { cityPath, langFromPath, PAGES } from '../lib/site';
import type { CriterionKey } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { valueText } from '../lib/values';
import type { Route } from './+types/cities';

export const loader = () => {
  const data = loadCities();
  return {
    pl: data.pl.map((c) => ({ slug: c.slug, name: c.name, values: c.values })),
    eu: data.eu
      .filter((c) => !c.plSlug)
      .map((c) => ({ slug: c.slug, name: c.name, country: c.country })),
  };
};

export const meta: Route.MetaFunction = ({ location }) => {
  const lang = langFromPath(location.pathname);
  const t = translator(lang);
  return seo({
    lang,
    title: t('cities.meta.title'),
    description: t('cities.meta.description'),
    paths: PAGES.cities,
  });
};

const COLUMNS: CriterionKey[] = ['pay', 'housing', 'air', 'size', 'jobs'];

const PAGE_SIZE = 20;

const normalise = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/gi, 'l').toLowerCase();

export default function Cities({ loaderData }: Route.ComponentProps) {
  const { lang, t } = useLang();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const groups = useMemo(() => {
    const q = normalise(query.trim());
    const map = new Map<string, { slug: string; name: string }[]>();
    for (const city of loaderData.eu) {
      if (q && !normalise(city.name).includes(q)) continue;
      const list = map.get(city.country) ?? [];
      list.push(city);
      map.set(city.country, list);
    }
    return [...map.entries()]
      .map(([code, list]) => ({ code, name: countryName(lang, code), list }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [loaderData.eu, query, lang]);

  const plShown = loaderData.pl.filter(
    (c) => !query || normalise(c.name).includes(normalise(query.trim())),
  );
  const shownColumns = COLUMNS.filter((key) => loaderData.pl.some((c) => c.values[key]));
  const pages = Math.max(1, Math.ceil(plShown.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const plPage = plShown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const goTo = (next: number) => {
    setPage(next);
    document.getElementById('pl-title')?.scrollIntoView({ block: 'start' });
  };

  return (
    <>
      <PageHead
        trail={pageTrail(lang, 'cities')}
        title={t('cities.title')}
        lead={t('cities.lead')}
        seed="cities-atlas"
      >
        <div className="mt-6 max-w-md">
          <label htmlFor="city-filter" className="field-label">
            {t('cities.filter')}
          </label>
          <input
            id="city-filter"
            type="search"
            className="w-full"
            value={query}
            placeholder={t('cities.filterHint')}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            autoComplete="off"
          />
        </div>
      </PageHead>

      <section aria-labelledby="pl-title" className="mt-8">
        <h2 id="pl-title" className="section-title scroll-mt-24 text-2xl font-extrabold">
          {t('cities.pl', { count: plShown.length })}
        </h2>
        {loaderData.pl.length === 0 ? (
          <p className="card mt-3 bg-p-housing p-4">{t('data.notConnected')}</p>
        ) : null}
        <div className="card mt-3 overflow-x-auto">
          <table className="city-table w-full text-left sm:min-w-[40rem]">
            <caption className="sr-only">{t('cities.plCaption')}</caption>
            <thead>
              <tr className="border-b-2 border-[var(--rule-strong)]">
                <th scope="col" className="p-3">
                  {t('cities.city')}
                </th>
                {shownColumns.map((key) => (
                  <th key={key} scope="col" className="p-3 text-right">
                    {t(`criterion.${key}.name`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {plPage.map((city) => (
                <tr key={city.slug} className="border-b border-rule last:border-b-0">
                  <th scope="row" className="p-3">
                    <Link to={cityPath(lang, city.slug)} className="font-bold underline">
                      {city.name}
                    </Link>
                  </th>
                  {shownColumns.map((key) => {
                    const value = city.values[key];
                    return (
                      <td
                        key={key}
                        data-label={t(`criterion.${key}.name`)}
                        className="tabular whitespace-nowrap p-3 text-right"
                      >
                        {value ? valueText(t, lang, 'pl', key, value[0]) : t('city.noDataShort')}
                        {value ? (
                          <span className="block text-xs text-ink-soft">{value[1]}</span>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pages > 1 ? (
          <nav className="pager" aria-label={t('cities.pager')}>
            <p className="text-sm text-ink-soft" aria-live="polite">
              {t('cities.range', {
                from: (current - 1) * PAGE_SIZE + 1,
                to: Math.min(current * PAGE_SIZE, plShown.length),
                total: plShown.length,
              })}
            </p>
            <div className="pager-pages">
              <button
                type="button"
                className="btn"
                disabled={current === 1}
                onClick={() => goTo(current - 1)}
              >
                {t('cities.prev')}
              </button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className="btn tabular"
                  aria-current={n === current ? 'page' : undefined}
                  aria-label={t('cities.page', { number: n })}
                  onClick={() => goTo(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className="btn"
                disabled={current === pages}
                onClick={() => goTo(current + 1)}
              >
                {t('cities.next')}
              </button>
            </div>
          </nav>
        ) : null}
      </section>

      <section aria-labelledby="eu-title" className="mt-10">
        <h2 id="eu-title" className="section-title text-2xl font-extrabold">
          {t('cities.eu')}
        </h2>
        <p className="mt-1 text-ink-soft">{t('cities.euLead')}</p>
        <div className="mt-4 grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <details
              key={`${group.code}-${query ? 'found' : 'all'}`}
              open={query ? true : undefined}
              className="country card"
            >
              <summary>
                <h3 className="font-display text-lg font-bold">{group.name}</h3>
                <span className="country-count tabular">{group.list.length}</span>
              </summary>
              <ul className="flex flex-wrap gap-x-3 gap-y-1 px-4 pb-4">
                {group.list.map((city) => (
                  <li key={city.slug}>
                    <Link to={cityPath(lang, city.slug)} className="underline">
                      {city.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
        {groups.length === 0 ? <p>{t('cities.none')}</p> : null}
      </section>
      <SourceNote keys={['gus', 'gios', 'eurostat']} />
    </>
  );
}
