/*
 * Salary to square metres: how many square metres of a flat a year of average
 * gross pay buys in each Polish city.
 *
 * The main measure divides twelve months of the GUS average gross wage by the
 * GUS median price per m² of flats sold in market transactions, both for the
 * newest year the two share, so the numbers come from one source and one year.
 * A second table does the same with the newest NBP quarterly transaction price
 * for the 17 cities NBP covers, and says which wage year it used. The chart and
 * the table of the main measure are two tabs (Base UI) with the same numbers;
 * the chart draws one end of the list at a time, so it fits a screen.
 */

import { Tabs } from '@base-ui/react/tabs';
import { useMemo, useState } from 'react';
import { Chart } from '../components/Chart';
import { SourceNote } from '../components/SourceNote';
import { loadCities } from '../lib/data.server';
import { formatNumber, formatQuarter } from '../lib/format';
import { JsonLd } from '../components/JsonLd';
import { PageHead } from '../components/PageHead';
import { SqmTable } from '../components/SqmTable';
import { SegmentField } from '../components/ui/SegmentField';
import { pageTrail } from '../lib/breadcrumbs';
import { translator } from '../lib/i18n';
import { absolute, seo } from '../lib/seo';
import { langFromPath, PAGES, type Lang } from '../lib/site';
import { useLang } from '../lib/use-lang';
import { squareMetres } from '../lib/values';
import type { Route } from './+types/sqm';

export const loader = () => {
  const data = loadCities();
  const gus = data.pl
    .map((city) => {
      const years = city.details.wageHistory
        .map((w) => w[1])
        .filter((year) => city.details.priceHistory.some((p) => p[1] === year));
      const year = years.at(-1);
      const wage = city.details.wageHistory.find((w) => w[1] === year)?.[0];
      const price = city.details.priceHistory.find((p) => p[1] === year)?.[0];
      if (!year || !wage || !price) return null;
      return {
        slug: city.slug,
        name: city.name,
        year,
        wage,
        price,
        sqm: squareMetres(wage, price),
      };
    })
    .filter((row) => row !== null)
    .sort((a, b) => b.sqm - a.sqm);
  const nbp = data.pl
    .map((city) => {
      const price = city.details.nbp?.secondaryTransaction;
      const wage = city.values.pay;
      if (!price || !wage) return null;
      return {
        slug: city.slug,
        name: city.name,
        quarter: price[1],
        price: price[0],
        wage: wage[0],
        wageYear: wage[1],
        sqm: squareMetres(wage[0], price[0]),
      };
    })
    .filter((row) => row !== null)
    .sort((a, b) => b.sqm - a.sqm);
  return { gus, nbp };
};

type GusRow = Awaited<ReturnType<typeof loader>>['gus'][number];

export const meta: Route.MetaFunction = ({ location }) => {
  const lang = langFromPath(location.pathname);
  const t = translator(lang);
  return seo({
    lang,
    title: t('sqm.meta.title'),
    description: t('sqm.meta.description'),
    paths: PAGES.sqm,
  });
};

const sqmJsonLd = (lang: Lang) => {
  const t = translator(lang);
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: t('sqm.title'),
    description: t('sqm.meta.description'),
    url: absolute(PAGES.sqm[lang]),
    creator: { '@type': 'Organization', name: 'Główny Urząd Statystyczny' },
    isBasedOn: 'https://bdl.stat.gov.pl/',
    license: 'https://stat.gov.pl/copyright',
    spatialCoverage: 'Poland',
  };
};

const RANGES = ['most', 'least', 'all'] as const;
type Range = (typeof RANGES)[number];
const RANGE_SIZE = 15;
const BAR_HEIGHT = 26;

function GusResult({ rows }: { rows: GusRow[] }) {
  const { lang, t } = useLang();
  const [range, setRange] = useState<Range>('most');
  const drawn = useMemo(() => {
    if (range === 'all') return rows;
    return range === 'most' ? rows.slice(0, RANGE_SIZE) : rows.slice(-RANGE_SIZE);
  }, [rows, range]);
  const names = useMemo(() => drawn.map((row) => row.name), [drawn]);
  const seriesName = t('sqm.short');
  const series = useMemo(
    () => [{ name: seriesName, values: drawn.map((row) => row.sqm) }],
    [drawn, seriesName],
  );
  const top = drawn[0];
  const bottom = drawn.at(-1);
  return (
    <Tabs.Root defaultValue="chart" className="mt-4">
      <Tabs.List className="segments" aria-label={t('sqm.view')}>
        <Tabs.Tab value="chart" className="segment">
          {t('sqm.viewChart')}
        </Tabs.Tab>
        <Tabs.Tab value="table" className="segment">
          {t('sqm.viewTable')}
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="chart" keepMounted>
        <div className="card mt-3 p-3 sm:p-4">
          <SegmentField
            label={t('sqm.range')}
            showLabel
            value={range}
            options={RANGES.map((value) => ({
              value,
              label: t(`sqm.range.${value}`, { count: value === 'all' ? rows.length : RANGE_SIZE }),
            }))}
            onChange={setRange}
          />
          <Chart
            kind="bar"
            horizontal
            categories={names}
            series={series}
            label={t('sqm.chartLabel', {
              count: drawn.length,
              top: top?.name ?? '',
              topValue: formatNumber(lang, top?.sqm ?? 0, 1),
              bottom: bottom?.name ?? '',
              bottomValue: formatNumber(lang, bottom?.sqm ?? 0, 1),
            })}
            height={drawn.length * BAR_HEIGHT + 56}
            unit=" m²"
            max={Math.ceil((rows[0]?.sqm ?? 0) / 10) * 10}
          />
        </div>
      </Tabs.Panel>
      <Tabs.Panel value="table" keepMounted>
        <SqmTable
          caption={t('sqm.tableCaption')}
          rows={rows}
          columns={[
            {
              key: 'wage',
              label: t('criterion.pay.name'),
              first: 'descending',
              cell: (row) => t('criterion.pay.pl.unit', { value: formatNumber(lang, row.wage) }),
            },
            {
              key: 'price',
              label: t('criterion.housing.name'),
              first: 'ascending',
              cell: (row) =>
                t('criterion.housing.pl.unit', { value: formatNumber(lang, row.price) }),
            },
            {
              key: 'year',
              label: t('sqm.year'),
              first: 'descending',
              cell: (row) => row.year,
            },
          ]}
        />
      </Tabs.Panel>
    </Tabs.Root>
  );
}

export default function SquareMetres({ loaderData }: Route.ComponentProps) {
  const { lang, t } = useLang();
  const { gus, nbp } = loaderData;
  return (
    <>
      <JsonLd data={sqmJsonLd(lang)} />
      <PageHead
        trail={pageTrail(lang, 'sqm')}
        title={t('sqm.title')}
        lead={t('sqm.lead')}
        seed="square-metres"
      />
      {gus.length === 0 ? (
        <p className="card mt-6 bg-p-housing p-4">{t('data.notConnected')}</p>
      ) : (
        <section aria-labelledby="gus-title" className="mt-8">
          <h2 id="gus-title" className="text-2xl font-extrabold">
            {t('sqm.gusTitle')}
          </h2>
          <p className="mt-1 max-w-prose text-ink-soft">{t('sqm.gusLead')}</p>
          <GusResult rows={gus} />
        </section>
      )}
      {nbp.length ? (
        <section aria-labelledby="nbp-title" className="mt-10">
          <h2 id="nbp-title" className="text-2xl font-extrabold">
            {t('sqm.nbpTitle')}
          </h2>
          <p className="mt-1 max-w-prose text-ink-soft">{t('sqm.nbpLead')}</p>
          <SqmTable
            caption={t('sqm.nbpCaption')}
            rows={nbp}
            columns={[
              {
                key: 'price',
                label: t('nbp.secondaryTransaction'),
                first: 'ascending',
                cell: (row) => (
                  <>
                    {t('nbp.perSqm', { value: formatNumber(lang, row.price) })}
                    <span className="block text-xs text-ink-soft">
                      {formatQuarter(lang, row.quarter)}
                    </span>
                  </>
                ),
              },
              {
                key: 'wage',
                label: t('criterion.pay.name'),
                first: 'descending',
                cell: (row) => (
                  <>
                    {t('criterion.pay.pl.unit', { value: formatNumber(lang, row.wage) })}
                    <span className="block text-xs text-ink-soft">{row.wageYear}</span>
                  </>
                ),
              },
            ]}
          />
        </section>
      ) : null}
      <SourceNote keys={['gus', 'nbp']} />
    </>
  );
}
