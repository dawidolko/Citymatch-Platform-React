/*
 * Salary to square metres: how many square metres of a flat a year of average
 * gross pay buys in each Polish city.
 *
 * The main measure divides twelve months of the GUS average gross wage by the
 * GUS median price per m² of flats sold in market transactions, both for the
 * newest year the two share, so the numbers come from one source and one year.
 * A second table does the same with the newest NBP quarterly transaction price
 * for the 17 cities NBP covers, and says which wage year it used.
 */

import { Link } from 'react-router';
import { Chart } from '../components/Chart';
import { SourceNote } from '../components/SourceNote';
import { loadCities } from '../lib/data.server';
import { formatNumber, formatQuarter } from '../lib/format';
import { JsonLd } from '../components/JsonLd';
import { PageHead } from '../components/PageHead';
import { pageTrail } from '../lib/breadcrumbs';
import { translator } from '../lib/i18n';
import { absolute, seo } from '../lib/seo';
import { cityPath, langFromPath, PAGES, type Lang } from '../lib/site';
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

export default function SquareMetres({ loaderData }: Route.ComponentProps) {
  const { lang, t } = useLang();
  const { gus, nbp } = loaderData;
  const top = gus[0];
  const bottom = gus.at(-1);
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
          <h2 id="gus-title" className="section-title text-2xl font-extrabold">
            {t('sqm.gusTitle')}
          </h2>
          <p className="mt-1 max-w-prose text-ink-soft">{t('sqm.gusLead')}</p>
          <div className="card mt-4 p-4">
            <Chart
              kind="bar"
              horizontal
              categories={gus.map((r) => r.name)}
              series={[{ name: t('sqm.short'), values: gus.map((r) => r.sqm) }]}
              label={t('sqm.chartLabel', {
                count: gus.length,
                top: top?.name ?? '',
                topValue: formatNumber(lang, top?.sqm ?? 0, 1),
                bottom: bottom?.name ?? '',
                bottomValue: formatNumber(lang, bottom?.sqm ?? 0, 1),
              })}
              height={Math.max(320, gus.length * 22)}
              unit=" m²"
            />
          </div>
          <div className="card mt-4 overflow-x-auto">
            <table className="city-table w-full text-left sm:min-w-[36rem]">
              <caption className="p-3 text-left font-semibold">{t('sqm.tableCaption')}</caption>
              <thead>
                <tr className="border-b-2 border-[var(--rule-strong)]">
                  <th scope="col" className="p-3">
                    {t('cities.city')}
                  </th>
                  <th scope="col" className="p-3 text-right">
                    {t('sqm.short')}
                  </th>
                  <th scope="col" className="p-3 text-right">
                    {t('criterion.pay.name')}
                  </th>
                  <th scope="col" className="p-3 text-right">
                    {t('criterion.housing.name')}
                  </th>
                  <th scope="col" className="p-3 text-right">
                    {t('sqm.year')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {gus.map((row) => (
                  <tr key={row.slug} className="border-b border-rule">
                    <th scope="row" className="p-3">
                      <Link to={cityPath(lang, row.slug)} className="font-bold underline">
                        {row.name}
                      </Link>
                    </th>
                    <td className="tabular p-3 text-right font-bold" data-label={t('sqm.short')}>
                      {t('sqm.value', { value: formatNumber(lang, row.sqm, 1) })}
                    </td>
                    <td className="tabular p-3 text-right" data-label={t('criterion.pay.name')}>
                      {t('criterion.pay.pl.unit', { value: formatNumber(lang, row.wage) })}
                    </td>
                    <td className="tabular p-3 text-right" data-label={t('criterion.housing.name')}>
                      {t('criterion.housing.pl.unit', { value: formatNumber(lang, row.price) })}
                    </td>
                    <td className="tabular p-3 text-right" data-label={t('sqm.year')}>
                      {row.year}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {nbp.length ? (
        <section aria-labelledby="nbp-title" className="mt-10">
          <h2 id="nbp-title" className="section-title text-2xl font-extrabold">
            {t('sqm.nbpTitle')}
          </h2>
          <p className="mt-1 max-w-prose text-ink-soft">{t('sqm.nbpLead')}</p>
          <div className="card mt-4 overflow-x-auto">
            <table className="city-table w-full text-left sm:min-w-[36rem]">
              <caption className="p-3 text-left font-semibold">{t('sqm.nbpCaption')}</caption>
              <thead>
                <tr className="border-b-2 border-[var(--rule-strong)]">
                  <th scope="col" className="p-3">
                    {t('cities.city')}
                  </th>
                  <th scope="col" className="p-3 text-right">
                    {t('sqm.short')}
                  </th>
                  <th scope="col" className="p-3 text-right">
                    {t('nbp.secondaryTransaction')}
                  </th>
                  <th scope="col" className="p-3 text-right">
                    {t('criterion.pay.name')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {nbp.map((row) => (
                  <tr key={row.slug} className="border-b border-rule">
                    <th scope="row" className="p-3">
                      <Link to={cityPath(lang, row.slug)} className="font-bold underline">
                        {row.name}
                      </Link>
                    </th>
                    <td className="tabular p-3 text-right font-bold" data-label={t('sqm.short')}>
                      {t('sqm.value', { value: formatNumber(lang, row.sqm, 1) })}
                    </td>
                    <td
                      className="tabular p-3 text-right"
                      data-label={t('nbp.secondaryTransaction')}
                    >
                      {t('nbp.perSqm', { value: formatNumber(lang, row.price) })}
                      <span className="block text-xs text-ink-soft">
                        {formatQuarter(lang, row.quarter)}
                      </span>
                    </td>
                    <td className="tabular p-3 text-right" data-label={t('criterion.pay.name')}>
                      {t('criterion.pay.pl.unit', { value: formatNumber(lang, row.wage) })}
                      <span className="block text-xs text-ink-soft">{row.wageYear}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
      <SourceNote keys={['gus', 'nbp']} />
    </>
  );
}
