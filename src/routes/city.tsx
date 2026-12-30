/*
 * City card: the key numbers of one city, each with its source and year.
 *
 * A Polish city shows the GUS, GIOŚ and NBP numbers and, when Eurostat's
 * Urban Audit covers it, its climate and median age, and a second tab (Base UI)
 * with the same criteria on the European measures. A European city shows its
 * Urban Audit numbers. A Polish city also shows its voivodeship's living
 * costs, labelled as the voivodeship's values. Prices over time are drawn
 * with ECharts next to a table holding the same values.
 */

import { Tabs } from '@base-ui/react/tabs';
import { data, Link } from 'react-router';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Chart } from '../components/Chart';
import { JsonLd } from '../components/JsonLd';
import { Skyline } from '../components/Skyline';
import { SourceNote } from '../components/SourceNote';
import { StatCard, StatSheet } from '../components/StatCard';
import { Disclosure } from '../components/ui/Disclosure';
import { pastelClass } from '../components/WeightPanel';
import { cityTrail } from '../lib/breadcrumbs';
import { criteriaFor } from '../lib/criteria';
import { findCity } from '../lib/data.server';
import { countryName, formatNumber, formatQuarter } from '../lib/format';
import { translator } from '../lib/i18n';
import { absolute, DESCRIPTION_MAX, fitText, seo, TITLE_MAX, TITLE_SUFFIX } from '../lib/seo';
import { cityPath, langFromPath, PAGES, type Lang } from '../lib/site';
import type { EuCity, PlCity, Scope, Value } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { squareMetres, valueText } from '../lib/values';
import type { Route } from './+types/city';

export const loader = ({ params }: Route.LoaderArgs) => {
  const found = findCity(params.slug);
  if (!found) throw data(null, { status: 404 });
  return found;
};

const TITLE_KEYS: Record<Scope, string[]> = {
  pl: [
    'city.meta.titlePl',
    'city.meta.titlePl2',
    'city.meta.titlePl3',
    'city.meta.titlePl4',
    'city.meta.titlePl5',
  ],
  eu: [
    'city.meta.titleEu',
    'city.meta.titleEu2',
    'city.meta.titleEu3',
    'city.meta.titleEu4',
    'city.meta.titleEu5',
  ],
};
const DESCRIPTION_KEYS: Record<Scope, string[]> = {
  pl: ['city.meta.descriptionPl', 'city.meta.descriptionPl2'],
  eu: ['city.meta.descriptionEu', 'city.meta.descriptionEu2', 'city.meta.descriptionEu3'],
};

const placeData = (lang: Lang, kind: Scope, city: PlCity | EuCity) => ({
  '@context': 'https://schema.org',
  '@type': 'Place',
  name: city.name,
  address: {
    '@type': 'PostalAddress',
    addressCountry: kind === 'pl' ? 'PL' : (city as EuCity).country,
  },
  url: absolute(cityPath(lang, city.slug)),
});

export const meta: Route.MetaFunction = ({ location, loaderData }) => {
  const lang = langFromPath(location.pathname);
  const t = translator(lang);
  if (!loaderData) return [{ title: t('error.notFound.title') }];
  const { city, kind } = loaderData;
  const slug = city.slug;
  const country =
    kind === 'pl' ? countryName(lang, 'PL') : countryName(lang, (city as EuCity).country);
  const vars = { city: city.name, country };
  const titles = TITLE_KEYS[kind].map((key) => t(key, vars));
  const branded = fitText(titles, TITLE_MAX, TITLE_SUFFIX.length);
  const title =
    branded.length + TITLE_SUFFIX.length <= TITLE_MAX
      ? `${branded}${TITLE_SUFFIX}`
      : fitText([...titles, city.name], TITLE_MAX);
  return seo({
    lang,
    title,
    description: fitText(
      DESCRIPTION_KEYS[kind].map((key) => t(key, vars)),
      DESCRIPTION_MAX,
    ),
    paths: { pl: cityPath('pl', slug), en: cityPath('en', slug) },
  });
};

const SOURCE: Record<string, string> = {
  gus: 'GUS BDL',
  eurostat: 'Eurostat',
  gios: 'GIOŚ',
  nbp: 'NBP',
};

function Criteria({ scope, city }: { scope: Scope; city: PlCity | EuCity }) {
  const { lang, t } = useLang();
  return (
    <StatSheet>
      {criteriaFor(scope).map((criterion) => {
        const value = city.values[criterion.key];
        return (
          <StatCard
            key={criterion.key}
            title={t(`criterion.${criterion.key}.name`)}
            measure={t(`criterion.${criterion.key}.${scope}.measure`)}
            value={value ? valueText(t, lang, scope, criterion.key, value[0]) : null}
            source={SOURCE[criterion.source[scope] ?? ''] ?? ''}
            period={value ? value[1] : null}
            pastel={pastelClass(criterion.key)}
          />
        );
      })}
    </StatSheet>
  );
}

const fmt = (lang: 'pl' | 'en', value: Value | null, decimals = 0) =>
  value ? formatNumber(lang, value[0], decimals) : null;

function PolishExtras({ city }: { city: PlCity }) {
  const { lang, t } = useLang();
  const d = city.details;
  const wage = city.values.pay;
  const price = city.values.housing;
  const commonYear = d.wageHistory
    .map((w) => w[1])
    .filter((year) => d.priceHistory.some((p) => p[1] === year))
    .at(-1);
  const wageThen = d.wageHistory.find((w) => w[1] === commonYear);
  const priceThen = d.priceHistory.find((p) => p[1] === commonYear);
  return (
    <>
      <section aria-labelledby="more-title" className="mt-10">
        <h2 id="more-title" className="text-2xl font-extrabold">
          {t('city.more')}
        </h2>
        <StatSheet>
          {wageThen && priceThen ? (
            <StatCard
              title={t('sqm.short')}
              measure={t('sqm.measure')}
              value={t('sqm.value', {
                value: formatNumber(lang, squareMetres(wageThen[0], priceThen[0]), 1),
              })}
              source="GUS BDL"
              period={commonYear ?? null}
              pastel="bg-p-housing"
            />
          ) : null}
          <StatCard
            title={t('extra.density.name')}
            measure={t('extra.density.measure')}
            value={fmt(lang, d.density)}
            source="GUS BDL"
            period={d.density?.[1] ?? null}
          />
          <StatCard
            title={t('extra.dwellings.name')}
            measure={t('extra.dwellings.measure')}
            value={fmt(lang, d.dwellings, 1)}
            source="GUS BDL"
            period={d.dwellings?.[1] ?? null}
          />
          <StatCard
            title={t('extra.pm25.name')}
            measure={t('extra.pm25.measure')}
            value={d.pm25 ? `${fmt(lang, d.pm25, 1)} µg/m³` : null}
            source="GIOŚ"
            period={d.pm25?.[1] ?? null}
            pastel="bg-p-air"
          />
          <StatCard
            title={t('extra.no2.name')}
            measure={t('extra.no2.measure')}
            value={d.no2 ? `${fmt(lang, d.no2, 1)} µg/m³` : null}
            source="GIOŚ"
            period={d.no2?.[1] ?? null}
            pastel="bg-p-air"
          />
          <StatCard
            title={t('extra.medianAge.name')}
            measure={t('extra.medianAge.measure')}
            value={
              d.medianAge ? t('extra.years', { value: fmt(lang, d.medianAge, 1) ?? '' }) : null
            }
            source="Eurostat"
            period={d.medianAge?.[1] ?? null}
            pastel="bg-p-age"
          />
          <StatCard
            title={t('extra.summer.name')}
            measure={t('extra.summer.measure')}
            value={d.warmest ? `${fmt(lang, d.warmest, 1)} °C` : null}
            source="Eurostat"
            period={d.warmest?.[1] ?? null}
            pastel="bg-p-climate"
          />
          <StatCard
            title={t('extra.winter.name')}
            measure={t('extra.winter.measure')}
            value={d.coldest ? `${fmt(lang, d.coldest, 1)} °C` : null}
            source="Eurostat"
            period={d.coldest?.[1] ?? null}
            pastel="bg-p-climate"
          />
        </StatSheet>
        {!wage || !price ? <p className="mt-3 text-sm text-ink-soft">{t('sqm.missing')}</p> : null}
      </section>
      <PolishCosts city={city} />
      {d.nbp ? <NbpSection city={city} /> : null}
    </>
  );
}

function PolishCosts({ city }: { city: PlCity }) {
  const { lang, t } = useLang();
  const d = city.details;
  const spending = city.values.cost;
  return (
    <section aria-labelledby="costs-title" className="mt-10">
      <h2 id="costs-title" className="text-2xl font-extrabold">
        {t('costs.title')}
      </h2>
      <p className="mt-1 max-w-prose text-ink-soft">
        {t('costs.leadPl', { voivodeship: d.voivodeship ?? '' })}
      </p>
      <StatSheet>
        <StatCard
          title={t('costs.spending.name')}
          measure={t('costs.spending.measure')}
          value={spending ? valueText(t, lang, 'pl', 'cost', spending[0]) : null}
          source="GUS BDL"
          period={spending?.[1] ?? null}
          pastel="bg-p-cost"
        />
        <StatCard
          title={t('costs.petrol.name')}
          measure={t('costs.petrol.measure')}
          value={d.petrol ? t('costs.petrol.unit', { value: fmt(lang, d.petrol, 2) ?? '' }) : null}
          source="GUS BDL"
          period={d.petrol?.[1] ?? null}
          pastel="bg-p-cost"
        />
        <StatCard
          title={t('costs.busTicket.name')}
          measure={t('costs.busTicket.measure')}
          value={
            d.busTicket
              ? t('costs.busTicket.unit', { value: fmt(lang, d.busTicket, 2) ?? '' })
              : null
          }
          source="GUS BDL"
          period={d.busTicket?.[1] ?? null}
          pastel="bg-p-cost"
        />
      </StatSheet>
      <p className="mt-3 max-w-prose text-sm text-ink-soft">{t('costs.fuelNote')}</p>
    </section>
  );
}

function NbpSection({ city }: { city: PlCity }) {
  const { lang, t } = useLang();
  const nbp = city.details.nbp!;
  const rows: [string, [number, string] | null][] = [
    [t('nbp.secondaryTransaction'), nbp.secondaryTransaction],
    [t('nbp.secondaryOffer'), nbp.secondaryOffer],
    [t('nbp.primaryTransaction'), nbp.primaryTransaction],
    [t('nbp.primaryOffer'), nbp.primaryOffer],
  ];
  const quarters = nbp.history.map((h) => formatQuarter(lang, h[1]));
  return (
    <section aria-labelledby="nbp-title" className="mt-10">
      <h2 id="nbp-title" className="text-2xl font-extrabold">
        {t('nbp.title')}
      </h2>
      <p className="mt-1 max-w-prose text-ink-soft">{t('nbp.lead')}</p>
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-2">
        <div className="card overflow-x-auto p-4">
          <table className="w-full text-left">
            <caption className="text-left font-semibold">
              {t('nbp.tableCaption', { city: city.name })}
            </caption>
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="py-2 pr-3">
                  {t('nbp.market')}
                </th>
                <th scope="col" className="py-2 pr-3 text-right">
                  {t('nbp.price')}
                </th>
                <th scope="col" className="py-2 text-right">
                  {t('nbp.quarter')}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label} className="border-b border-rule last:border-b-0">
                  <th scope="row" className="py-2 pr-3 font-normal">
                    {label}
                  </th>
                  <td className="tabular py-2 pr-3 text-right font-bold">
                    {value
                      ? t('nbp.perSqm', { value: formatNumber(lang, value[0]) })
                      : t('city.noData')}
                  </td>
                  <td className="tabular py-2 text-right">
                    {value ? formatQuarter(lang, value[1]) : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card p-4">
          <h3 className="font-bold">{t('nbp.chartTitle')}</h3>
          <Chart
            kind="line"
            categories={quarters}
            series={[{ name: t('nbp.secondaryTransaction'), values: nbp.history.map((h) => h[0]) }]}
            label={t('nbp.chartLabel', {
              city: city.name,
              from: quarters[0] ?? '',
              to: quarters.at(-1) ?? '',
              first: formatNumber(lang, nbp.history[0]?.[0] ?? 0),
              last: formatNumber(lang, nbp.history.at(-1)?.[0] ?? 0),
            })}
            height={260}
          />
          <Disclosure className="mt-2" label={t('chart.table')}>
            <table className="mt-2 w-full text-left text-sm">
              <thead>
                <tr>
                  <th scope="col">{t('nbp.quarter')}</th>
                  <th scope="col" className="text-right">
                    {t('nbp.price')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {nbp.history.map((h) => (
                  <tr key={h[1]}>
                    <th scope="row" className="font-normal">
                      {formatQuarter(lang, h[1])}
                    </th>
                    <td className="tabular text-right">
                      {t('nbp.perSqm', { value: formatNumber(lang, h[0]) })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Disclosure>
        </div>
      </div>
    </section>
  );
}

function EuropeanExtras({ city }: { city: EuCity }) {
  const { lang, t } = useLang();
  const d = city.details;
  return (
    <section aria-labelledby="more-title" className="mt-10">
      <h2 id="more-title" className="text-2xl font-extrabold">
        {t('city.more')}
      </h2>
      <StatSheet>
        <StatCard
          title={t('extra.no2.name')}
          measure={t('extra.no2.measure')}
          value={d.no2 ? `${fmt(lang, d.no2, 1)} µg/m³` : null}
          source="Eurostat"
          period={d.no2?.[1] ?? null}
          pastel="bg-p-air"
        />
        <StatCard
          title={t('extra.summer.name')}
          measure={t('extra.summer.measure')}
          value={d.warmest ? `${fmt(lang, d.warmest, 1)} °C` : null}
          source="Eurostat"
          period={d.warmest?.[1] ?? null}
          pastel="bg-p-climate"
        />
        <StatCard
          title={t('extra.winter.name')}
          measure={t('extra.winter.measure')}
          value={d.coldest ? `${fmt(lang, d.coldest, 1)} °C` : null}
          source="Eurostat"
          period={d.coldest?.[1] ?? null}
          pastel="bg-p-climate"
        />
      </StatSheet>
    </section>
  );
}

export default function City({ loaderData }: Route.ComponentProps) {
  const { lang, t } = useLang();
  const { kind, city, eu } = loaderData;
  const country = kind === 'pl' ? 'PL' : (city as EuCity).country;
  return (
    <article>
      <Breadcrumbs trail={cityTrail(lang, city)} />
      <JsonLd data={placeData(lang, kind, city)} />
      <div className="page-head city-head">
        <div className="min-w-0 pb-6 md:pb-8">
          <h1 className="text-5xl font-extrabold sm:text-6xl">{city.name}</h1>
          <p className="mt-3 max-w-prose text-lg text-ink-soft">
            <strong className="text-ink">{countryName(lang, country)}.</strong>{' '}
            {kind === 'pl' ? t('city.leadPl') : t('city.leadEu')}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link className="btn btn-primary" to={`${PAGES.compare[lang]}?c=${city.slug}`}>
              {t('city.compare')}
            </Link>
            <Link className="btn" to={PAGES.home[lang]}>
              {t('city.backToRanking')}
            </Link>
          </div>
        </div>
        <Skyline slug={city.slug} className="-mb-[2px] h-32 w-full md:h-40" animate />
      </div>

      <section aria-labelledby="key-title" className="mt-10">
        {kind === 'pl' && eu ? (
          <Tabs.Root defaultValue="pl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id="key-title" className="text-2xl font-extrabold">
                {t('city.key')}
              </h2>
              <Tabs.List className="segments" aria-label={t('city.scale')}>
                <Tabs.Tab value="pl" className="segment">
                  {t('scope.pl')}
                </Tabs.Tab>
                <Tabs.Tab value="eu" className="segment">
                  {t('scope.eu')}
                </Tabs.Tab>
              </Tabs.List>
            </div>
            <Tabs.Panel value="pl" keepMounted>
              <p className="mt-2 max-w-prose text-ink-soft">{t('city.polishViewLead')}</p>
              <Criteria scope="pl" city={city} />
            </Tabs.Panel>
            <Tabs.Panel value="eu" keepMounted>
              <p className="mt-2 max-w-prose text-ink-soft">{t('city.europeViewLead')}</p>
              <Criteria scope="eu" city={eu} />
            </Tabs.Panel>
          </Tabs.Root>
        ) : (
          <>
            <h2 id="key-title" className="text-2xl font-extrabold">
              {t('city.key')}
            </h2>
            <Criteria scope={kind} city={city} />
          </>
        )}
      </section>

      {kind === 'pl' ? (
        <PolishExtras city={city as PlCity} />
      ) : (
        <EuropeanExtras city={city as EuCity} />
      )}

      <SourceNote keys={kind === 'pl' ? ['gus', 'gios', 'nbp', 'eurostat'] : ['eurostat']} />
    </article>
  );
}
