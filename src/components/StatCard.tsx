/*
 * One number on a city page: what it measures, the value with its unit set
 * low on the sheet, and the source with the year (or quarter) it belongs to
 * under a hairline rule. A criterion's colour key sits before its name. A missing value says so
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
    <div className="card flex flex-col p-4">
      <h3 className="flex items-center gap-2 font-sans text-base font-bold">
        {pastel !== 'bg-surface' ? <span className={`key ${pastel}`} aria-hidden="true" /> : null}
        {title}
      </h3>
      <p className="text-sm text-ink-soft">{measure}</p>
      {value ? (
        <p className="tabular mt-auto pt-3 font-display text-4xl font-semibold">{value}</p>
      ) : (
        <p className="mt-auto pt-3 font-display text-2xl text-ink-soft">{t('city.noData')}</p>
      )}
      <p className="mt-1 border-t border-rule pt-2 text-sm text-ink-soft">
        {value && period !== null
          ? t('city.sourceYear', { source, period })
          : t('city.sourceOnly', { source })}
      </p>
    </div>
  );
}
