/*
 * One number on a city page: what it measures, the value with its unit, and
 * the source with the year (or quarter) it belongs to. A missing value says so
 * plainly instead of leaving a blank.
 */

import { useLang } from '../lib/use-lang';

type Props = {
  title: string;
  measure: string;
  value: string | null;
  source: string;
  period: string | number | null;
  pastel?: string;
};

export function StatCard({ title, measure, value, source, period, pastel = 'bg-surface' }: Props) {
  const { t } = useLang();
  return (
    <div className={`rounded-2xl border-[1.5px] border-line p-4 ${pastel}`}>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <p className="text-sm">{measure}</p>
      {value ? (
        <p className="tabular mt-2 font-display text-3xl font-extrabold">{value}</p>
      ) : (
        <p className="mt-3 inline-block rounded-full border-[1.5px] border-dashed border-line px-3 py-0.5 font-semibold">
          {t('city.noData')}
        </p>
      )}
      <p className="mt-1 text-sm">
        {value && period !== null
          ? t('city.sourceYear', { source, period })
          : t('city.sourceOnly', { source })}
      </p>
    </div>
  );
}
