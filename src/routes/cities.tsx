/*
 * All cities: a table of the Polish cities with their key numbers, and the
 * European Urban Audit cities grouped by country, with a filter by name. Every
 * row links to the city card.
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router';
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

const normalise = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/gi, 'l').toLowerCase();

export default function Cities({ loaderData }: Route.ComponentProps) {
  const { lang, t } = useLang();
  const [query, setQuery] = useState('');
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

  return (
    <>
      <h1 className="text-4xl font-extrabold sm:text-5xl">{t('cities.title')}</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-soft">{t('cities.lead')}</p>
      <div className="mt-6 max-w-md">
        <label htmlFor="city-filter" className="font-semibold">
          {t('cities.filter')}
        </label>
        <input
          id="city-filter"
          type="search"
          className="mt-1 w-full"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
      </div>

      <section aria-labelledby="pl-title" className="mt-8">
        <h2 id="pl-title" className="text-2xl font-extrabold">
          {t('cities.pl', { count: plShown.length })}
        </h2>
        {loaderData.pl.length === 0 ? (
          <p className="card mt-3 bg-p-housing p-4">{t('data.notConnected')}</p>
        ) : null}
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left">
            <caption className="sr-only">{t('cities.plCaption')}</caption>
            <thead>
              <tr className="border-b-[1.5px] border-line">
                <th scope="col" className="p-3">
                  {t('cities.city')}
                </th>
                {COLUMNS.map((key) => (
                  <th key={key} scope="col" className="p-3 text-right">
                    {t(`criterion.${key}.name`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {plShown.map((city) => (
                <tr key={city.slug} className="border-b border-rule">
                  <th scope="row" className="p-3">
                    <Link to={cityPath(lang, city.slug)} className="font-bold underline">
                      {city.name}
                    </Link>
                  </th>
                  {COLUMNS.map((key) => {
                    const value = city.values[key];
                    return (
                      <td key={key} className="tabular whitespace-nowrap p-3 text-right">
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
      </section>

      <section aria-labelledby="eu-title" className="mt-10">
        <h2 id="eu-title" className="text-2xl font-extrabold">
          {t('cities.eu')}
        </h2>
        <p className="mt-1 text-ink-soft">{t('cities.euLead')}</p>
        <div className="mt-4 columns-1 gap-6 sm:columns-2 lg:columns-3">
          {groups.map((group) => (
            <section
              key={group.code}
              aria-labelledby={`country-${group.code}`}
              className="mb-5 break-inside-avoid"
            >
              <h3 id={`country-${group.code}`} className="font-display text-lg font-bold">
                {group.name}
              </h3>
              <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                {group.list.map((city) => (
                  <li key={city.slug}>
                    <Link to={cityPath(lang, city.slug)} className="underline">
                      {city.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {groups.length === 0 ? <p>{t('cities.none')}</p> : null}
      </section>
      <SourceNote keys={['gus', 'gios', 'eurostat']} />
    </>
  );
}
