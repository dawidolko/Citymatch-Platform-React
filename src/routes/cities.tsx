/*
 * All cities: a sortable table of the Polish cities with their key numbers,
 * and the European Urban Audit cities grouped by country (Base UI accordion,
 * its closed lists stay findable in the page). The search suggests cities as
 * the reader types and narrows both lists. Every row links to the city card.
 */

import { Accordion } from '@base-ui/react/accordion';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Icon } from '../components/Icon';
import { PageHead } from '../components/PageHead';
import type { CityOption } from '../components/ui/CityPicker';
import { CitySearch } from '../components/ui/CitySearch';
import { SortHeader } from '../components/ui/SortHeader';
import { SortSelect } from '../components/ui/SortSelect';
import { pageTrail } from '../lib/breadcrumbs';
import { SourceNote } from '../components/SourceNote';
import { CRITERIA } from '../lib/criteria';
import { loadCities } from '../lib/data.server';
import { countryName } from '../lib/format';
import { translator } from '../lib/i18n';
import { searchByName } from '../lib/search';
import { seo } from '../lib/seo';
import { cityPath, langFromPath, PAGES } from '../lib/site';
import { nextSort, sortRows, type Sort, type SortDirection } from '../lib/sort';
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

type SortKey = 'name' | CriterionKey;

const firstDirection = (key: SortKey): SortDirection =>
  key === 'name' || CRITERIA.find((c) => c.key === key)?.direction === 'lower'
    ? 'ascending'
    : 'descending';

export default function Cities({ loaderData }: Route.ComponentProps) {
  const { lang, t } = useLang();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<Sort<SortKey>>({ key: 'name', direction: 'ascending' });
  const [opened, setOpened] = useState<string[]>([]);
  const everyCity = useMemo<CityOption[]>(
    () => [
      ...loaderData.pl.map(({ slug, name }) => ({ slug, name, country: 'PL' })),
      ...loaderData.eu,
    ],
    [loaderData.pl, loaderData.eu],
  );
  const groups = useMemo(() => {
    const map = new Map<string, { slug: string; name: string }[]>();
    for (const city of searchByName(loaderData.eu, query)) {
      const list = map.get(city.country) ?? [];
      list.push(city);
      map.set(city.country, list);
    }
    return [...map.entries()]
      .map(([code, list]) => ({ code, name: countryName(lang, code), list }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [loaderData.eu, query, lang]);
  const searching = query.trim() !== '';

  const plShown = useMemo(
    () =>
      sortRows(
        searchByName(loaderData.pl, query),
        (city) => (sort.key === 'name' ? city.name : (city.values[sort.key]?.[0] ?? null)),
        sort.direction,
        lang,
      ),
    [loaderData.pl, query, sort, lang],
  );
  const shownColumns = COLUMNS.filter((key) => loaderData.pl.some((c) => c.values[key]));
  const pages = Math.max(1, Math.ceil(plShown.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const plPage = plShown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const columns: { key: SortKey; label: string }[] = [
    { key: 'name', label: t('cities.city') },
    ...shownColumns.map((key) => ({ key, label: t(`criterion.${key}.name`) })),
  ];
  const sortBy = (next: Sort<SortKey>) => {
    setSort(next);
    setPage(1);
  };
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
          <CitySearch
            id="city-filter"
            label={t('cities.filter')}
            cities={everyCity}
            query={query}
            onQuery={(next) => {
              setQuery(next);
              setPage(1);
            }}
          />
        </div>
      </PageHead>

      <section aria-labelledby="pl-title" className="mt-8">
        <h2 id="pl-title" className="scroll-mt-24 text-2xl font-extrabold">
          {t('cities.pl', { count: plShown.length })}
        </h2>
        {loaderData.pl.length === 0 ? (
          <p className="card mt-3 bg-p-housing p-4">{t('data.notConnected')}</p>
        ) : null}
        {plShown.length ? (
          <div className="mt-3">
            <SortSelect sort={sort} columns={columns} onSort={sortBy} />
            <div className="card overflow-x-auto">
              <table className="city-table city-table-3 w-full text-left sm:min-w-[40rem]">
                <caption className="sr-only">{t('cities.plCaption')}</caption>
                <thead>
                  <tr className="border-b-2 border-[var(--rule-strong)]">
                    {columns.map(({ key, label }) => (
                      <SortHeader
                        key={key}
                        label={label}
                        numeric={key !== 'name'}
                        direction={sort.key === key ? sort.direction : null}
                        onSort={() => sortBy(nextSort(sort, key, firstDirection(key)))}
                      />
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
                            {value
                              ? valueText(t, lang, 'pl', key, value[0])
                              : t('city.noDataShort')}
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
          </div>
        ) : (
          <p className="mt-2 text-ink-soft">{t('cities.nonePl')}</p>
        )}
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
                <Icon name="chevron" className="h-4 w-4 rotate-90 sm:hidden" />
                <span className="max-sm:sr-only">{t('cities.prev')}</span>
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
                <span className="max-sm:sr-only">{t('cities.next')}</span>
                <Icon name="chevron" className="h-4 w-4 -rotate-90 sm:hidden" />
              </button>
            </div>
          </nav>
        ) : null}
      </section>

      <section aria-labelledby="eu-title" className="mt-10">
        <h2 id="eu-title" className="text-2xl font-extrabold">
          {t('cities.eu')}
        </h2>
        <p className="mt-1 text-ink-soft">{t('cities.euLead')}</p>
        <Accordion.Root
          multiple
          hiddenUntilFound
          className="countries mt-4"
          value={searching ? groups.map((group) => group.code) : opened}
          onValueChange={(next) => {
            if (!searching) setOpened(next as string[]);
          }}
        >
          {groups.map((group) => (
            <Accordion.Item key={group.code} value={group.code} className="country">
              <Accordion.Header>
                <Accordion.Trigger className="accordion-trigger">
                  <span className="font-display text-lg">{group.name}</span>
                  <span className="country-count tabular">{group.list.length}</span>
                  <Icon name="chevron" className="accordion-arrow h-4 w-4" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Panel>
                <ul className="flex flex-wrap gap-x-4 pb-4">
                  {group.list.map((city) => (
                    <li key={city.slug}>
                      <Link
                        to={cityPath(lang, city.slug)}
                        className="inline-flex min-h-11 items-center underline sm:min-h-8"
                      >
                        {city.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion.Root>
        {groups.length === 0 ? <p className="text-ink-soft">{t('cities.noneEu')}</p> : null}
      </section>
      <SourceNote keys={['gus', 'gios', 'eurostat']} />
    </>
  );
}
