/*
 * One number on a city page, a cell of a ruled sheet (StatSheet): what it
 * measures, the value with its unit, and the source with the year (or quarter)
 * it belongs to. A criterion's colour key sits before its name. A missing
 * value says so plainly instead of leaving a blank. On a phone the value moves
 * up beside the name, so a sheet of numbers stays short.
 */

import type { ReactNode } from 'react';
import { useLang } from '../lib/use-lang';

type Props = {
  title: string;
  measure: string;
  value: string | null;
  source: string;
  period: string | number | null;
  pastel?: string;
};

export function StatSheet({ children }: { children: ReactNode }) {
  return <div className="stat-sheet card mt-4">{children}</div>;
}

export function StatCard({ title, measure, value, source, period, pastel }: Props) {
  const { t } = useLang();
  return (
    <div className="stat">
      <h3 className="stat-name">
        {pastel ? <span className={`key ${pastel}`} aria-hidden="true" /> : null}
        {title}
      </h3>
      <p className="stat-measure">{measure}</p>
      <p className={`stat-value tabular ${value ? '' : 'is-missing'}`}>
        {value ?? t('city.noData')}
      </p>
      <p className="stat-source">
        {value && period !== null
          ? t('city.sourceYear', { source, period })
          : t('city.sourceOnly', { source })}
      </p>
    </div>
  );
}
