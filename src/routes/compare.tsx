/*
 * Head to head: two or three cities side by side, criterion by criterion.
 *
 * Polish cities are compared on the Polish measures. As soon as a European
 * city joins, every city is shown on the Eurostat Urban Audit measures,
 * Polish ones included, so the numbers in one row always mean the same thing.
 * On the Polish scale, rows with the voivodeship prices of petrol and a city
 * bus ticket follow the criteria.
 * The chosen cities live in the address (?c=krakow,leipzig-de).
 */

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { PageHead } from '../components/PageHead';
import { pageTrail } from '../lib/breadcrumbs';
import { Skyline } from '../components/Skyline';
import { SourceNote } from '../components/SourceNote';
import { pastelClass } from '../components/WeightPanel';
import { criteriaFor } from '../lib/criteria';
import { compactPl, loadCities } from '../lib/data.server';
import { translator } from '../lib/i18n';
import { seo } from '../lib/seo';
import { cityPath, langFromPath, PAGES } from '../lib/site';
import { countryName, formatNumber } from '../lib/format';
import type { CityValues, CompactCity, CostDetails, Scope } from '../lib/types';
import { useEurope } from '../lib/use-europe';
import { useLang } from '../lib/use-lang';
import { valueText } from '../lib/values';
import type { Route } from './+types/compare';

export const loader = () => ({ pl: loadCities().pl.map(compactPl) });

export const meta: Route.MetaFunction = ({ location }) => {
  const lang = langFromPath(location.pathname);
  const t = translator(lang);
  return seo({
    lang,
    title: t('compare.meta.title'),
    description: t('compare.meta.description'),
    paths: PAGES.compare,
  });
};

const SLOTS = 3;

const QUICK_PICKS = [
  ['krakow', 'wroclaw'],
  ['warszawa', 'gdansk', 'poznan'],
  ['lodz', 'leipzig-de'],
  ['krakow', 'praha-cz'],
];

type CostRow = { key: 'petrol' | 'busTicket'; decimals: number };

const COST_ROWS: Record<Scope, CostRow[]> = {
  pl: [
    { key: 'petrol', decimals: 2 },
    { key: 'busTicket', decimals: 2 },
  ],
  eu: [],
};

const costOf = (costs: CostDetails | undefined, key: CostRow['key']) => costs?.[key] ?? null;

const EMPTY_VALUES: CityValues = {
  pay: null,
  housing: null,
  air: null,
  age: null,
  climate: null,
  size: null,
  jobs: null,
  commute: null,
  cost: null,
};

export default function Compare({ loaderData }: Route.ComponentProps) {
  const { lang, t } = useLang();
  const europe = useEurope(true);
  const [chosen, setChosen] = useState<string[]>(['', '', '']);

  useEffect(() => {
    const list =
      new URLSearchParams(window.location.search).get('c')?.split(',').filter(Boolean) ?? [];
    if (list.length) setChosen([...list, '', '', ''].slice(0, SLOTS));
  }, []);

  const apply = (next: string[]) => {
    setChosen(next);
    const c = next.filter(Boolean).join(',');
    window.history.replaceState(
      window.history.state,
      '',
      c ? `${window.location.pathname}?c=${c}` : window.location.pathname,
    );
  };

  const choose = (index: number, slug: string) =>
    apply(chosen.map((value, i) => (i === index ? slug : value)));

  const euList = useMemo(() => (europe.cities ?? []).filter((c) => !c.plSlug), [europe.cities]);
  const euGroups = useMemo(() => {
    const map = new Map<string, CompactCity[]>();
    for (const city of euList) map.set(city.country, [...(map.get(city.country) ?? []), city]);
    return [...map.entries()]
      .map(([code, list]) => ({ code, name: countryName(lang, code), list }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [euList, lang]);

  const plBySlug = new Map(loaderData.pl.map((c) => [c.slug, c]));
  const euBySlug = new Map((europe.cities ?? []).map((c) => [c.slug, c]));
  const euByPl = new Map((europe.cities ?? []).filter((c) => c.plSlug).map((c) => [c.plSlug!, c]));
  const picked = chosen.filter(Boolean);
  const scope: Scope = picked.some((slug) => !plBySlug.has(slug)) ? 'eu' : 'pl';
  const columns = picked
    .map((slug) => {
      const pl = plBySlug.get(slug);
      if (scope === 'pl') return pl ? { link: slug, city: pl } : null;
      const eu = pl ? euByPl.get(slug) : euBySlug.get(slug);
      if (eu) return { link: slug, city: eu };
      return pl ? { link: slug, city: { ...pl, values: EMPTY_VALUES, costs: {} } } : null;
    })
    .filter((c): c is { link: string; city: CompactCity } => c !== null);

  const nameOf = (slug: string) => plBySlug.get(slug)?.name ?? euBySlug.get(slug)?.name;
  const picks = QUICK_PICKS.map((slugs) => ({ slugs, names: slugs.map(nameOf) })).filter(
    (pick): pick is { slugs: string[]; names: string[] } => pick.names.every(Boolean),
  );

  return (
    <>
      <PageHead
        trail={pageTrail(lang, 'compare')}
        eyebrow={t('compare.eyebrow')}
        title={t('compare.title')}
        lead={t('compare.lead')}
        seed="compare-postcards"
      />

      <form className="mt-8 grid gap-3 sm:grid-cols-3" onSubmit={(event) => event.preventDefault()}>
        {Array.from({ length: SLOTS }, (_, index) => (
          <div key={index} className="slot">
            <label htmlFor={`city-${index}`} className="field-label flex items-center">
              <span className="slot-number" aria-hidden="true">
                {index + 1}
              </span>
              {t('compare.slot', { number: index + 1 })}
            </label>
            <select
              id={`city-${index}`}
              className="w-full"
              value={chosen[index]}
              onChange={(event) => choose(index, event.target.value)}
            >
              <option value="">{t('compare.none')}</option>
              <optgroup label={countryName(lang, 'PL')}>
                {loaderData.pl.map((city) => (
                  <option key={city.slug} value={city.slug}>
                    {city.name}
                  </option>
                ))}
              </optgroup>
              {euGroups.map((group) => (
                <optgroup key={group.code} label={group.name}>
                  {group.list.map((city) => (
                    <option key={city.slug} value={city.slug}>
                      {city.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {chosen[index] ? <Skyline slug={chosen[index]} className="mt-3 h-14 w-full" /> : null}
          </div>
        ))}
      </form>
      {europe.status === 'loading' ? <p className="mt-2 text-sm">{t('scope.loading')}</p> : null}

      {columns.length < 2 ? (
        <section aria-labelledby="picks-title" className="card mt-8 p-5 sm:p-6">
          <h2 id="picks-title" className="section-title text-xl font-extrabold">
            {t('compare.picksTitle')}
          </h2>
          <p className="mt-1 max-w-prose">{t('compare.pick')}</p>
          {picks.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {picks.map((pick) => (
                <li key={pick.slugs.join(',')}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => apply([...pick.slugs, '', '', ''].slice(0, SLOTS))}
                  >
                    {pick.names.join(', ')}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : (
        <section aria-labelledby="table-title" className="mt-8">
          <h2 id="table-title" className="section-title text-2xl font-extrabold">
            {t(scope === 'pl' ? 'compare.scalePl' : 'compare.scaleEu')}
          </h2>
          <div className="card mt-3 overflow-x-auto">
            <table
              className={`compare-table compare-cols-${columns.length} w-full text-left sm:min-w-[36rem]`}
            >
              <caption className="sr-only">{t('compare.caption')}</caption>
              <thead>
                <tr className="border-b-2 border-[var(--rule-strong)]">
                  <th scope="col" className="p-3">
                    {t('compare.criterion')}
                  </th>
                  {columns.map(({ link, city }) => (
                    <th key={link} scope="col" className="p-3">
                      <Link
                        to={cityPath(lang, link)}
                        className="font-display text-lg font-bold underline"
                      >
                        {city.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {criteriaFor(scope).map((criterion) => {
                  const values = columns.map(({ city }) => city.values[criterion.key]?.[0] ?? null);
                  const present = values.filter((v): v is number => v !== null);
                  const best =
                    criterion.direction === 'preference' || present.length < 2
                      ? null
                      : criterion.direction === 'higher'
                        ? Math.max(...present)
                        : Math.min(...present);
                  return (
                    <tr key={criterion.key} className="border-b border-rule align-top">
                      <th scope="row" className="p-3">
                        <span className="flex items-center gap-2 font-bold">
                          <span
                            className={`key ${pastelClass(criterion.key)}`}
                            aria-hidden="true"
                          />
                          {t(`criterion.${criterion.key}.name`)}
                        </span>
                        <span className="mt-1 block text-sm font-normal text-ink-soft">
                          {t(`criterion.${criterion.key}.${scope}.measure`)}
                        </span>
                      </th>
                      {columns.map(({ link, city }) => {
                        const value = city.values[criterion.key];
                        const isBest = value !== null && best !== null && value[0] === best;
                        return (
                          <td key={link} className="tabular p-3" data-label={city.name}>
                            {value ? (
                              <>
                                <span className="text-lg font-bold">
                                  {valueText(t, lang, scope, criterion.key, value[0])}
                                </span>
                                <span className="block text-xs text-ink-soft">{value[1]}</span>
                                {isBest ? (
                                  <span className="mt-1 inline-block rounded-md bg-accent px-2 text-sm font-bold text-accent-ink">
                                    {t('compare.best')}
                                  </span>
                                ) : null}
                              </>
                            ) : (
                              t('city.noDataShort')
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                {COST_ROWS[scope].length ? (
                  <tr className="border-b-2 border-[var(--rule-strong)]">
                    <th scope="colgroup" colSpan={columns.length + 1} className="p-3 pt-6">
                      <span className="flex items-center gap-2 font-display text-lg font-bold">
                        <span className="key bg-p-cost" aria-hidden="true" />
                        {t('compare.costsTitle')}
                      </span>
                    </th>
                  </tr>
                ) : null}
                {COST_ROWS[scope].map((row) => (
                  <tr key={row.key} className="border-b border-rule align-top">
                    <th scope="row" className="p-3">
                      <span className="block font-bold">{t(`costs.${row.key}.name`)}</span>
                      <span className="mt-1 block text-sm font-normal text-ink-soft">
                        {t(`costs.${row.key}.measure`)}
                      </span>
                    </th>
                    {columns.map(({ link, city }) => {
                      const value = costOf(city.costs, row.key);
                      return (
                        <td key={link} className="tabular p-3" data-label={city.name}>
                          {value ? (
                            <>
                              <span className="text-lg font-bold">
                                {t(`costs.${row.key}.unit`, {
                                  value: formatNumber(lang, value[0], row.decimals),
                                })}
                              </span>
                              <span className="block text-xs text-ink-soft">{value[1]}</span>
                            </>
                          ) : (
                            t('city.noDataShort')
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <SourceNote keys={scope === 'pl' ? ['gus', 'gios', 'eurostat'] : ['eurostat']} />
    </>
  );
}
