/*
 * The table of square metres per year of pay: the city and the square metres,
 * then the columns the page asks for, each sortable from its header (from a
 * select on a phone). Every row stays in the page, and the rows after the
 * first twenty show on request.
 */

import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { formatNumber } from '../lib/format';
import { cityPath } from '../lib/site';
import { nextSort, sortRows, type Sort, type SortDirection } from '../lib/sort';
import { useLang } from '../lib/use-lang';
import { SortHeader } from './ui/SortHeader';
import { SortSelect } from './ui/SortSelect';

const FIRST = 20;

type Row = { slug: string; name: string; sqm: number };

type Column<R> = {
  key: string & keyof R;
  label: string;
  first: SortDirection;
  cell: (row: R) => ReactNode;
};

type Props<R extends Row> = { caption: string; rows: R[]; columns: Column<R>[] };

export function SqmTable<R extends Row>({ caption, rows, columns }: Props<R>) {
  const { lang, t } = useLang();
  const [sort, setSort] = useState<Sort<string>>({ key: 'sqm', direction: 'descending' });
  const [all, setAll] = useState(false);

  const heads: { key: string; label: string; first: SortDirection }[] = [
    { key: 'name', label: t('cities.city'), first: 'ascending' },
    { key: 'sqm', label: t('sqm.short'), first: 'descending' },
    ...columns,
  ];
  const sorted = useMemo(
    () =>
      sortRows(rows, (row) => row[sort.key as keyof R] as string | number, sort.direction, lang),
    [rows, sort, lang],
  );

  return (
    <div className="mt-3">
      <SortSelect sort={sort} columns={heads} onSort={setSort} />
      <div className="card overflow-x-auto">
        <table className="city-table w-full text-left sm:min-w-[36rem]">
          <caption className="p-3 text-left font-semibold">{caption}</caption>
          <thead>
            <tr className="border-b-2 border-[var(--rule-strong)]">
              {heads.map(({ key, label, first }) => (
                <SortHeader
                  key={key}
                  label={label}
                  numeric={key !== 'name'}
                  direction={sort.key === key ? sort.direction : null}
                  onSort={() => setSort(nextSort(sort, key, first))}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, index) => (
              <tr
                key={row.slug}
                className="border-b border-rule last:border-b-0"
                hidden={!all && index >= FIRST}
              >
                <th scope="row" className="p-3">
                  <Link to={cityPath(lang, row.slug)} className="font-bold underline">
                    {row.name}
                  </Link>
                </th>
                <td className="tabular p-3 text-right font-bold" data-label={t('sqm.short')}>
                  {t('sqm.value', { value: formatNumber(lang, row.sqm, 1) })}
                </td>
                {columns.map((column) => (
                  <td key={column.key} className="tabular p-3 text-right" data-label={column.label}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > FIRST ? (
        <button
          type="button"
          className="btn mt-4"
          aria-expanded={all}
          onClick={() => setAll((value) => !value)}
        >
          {all ? t('rank.showFewer') : t('rank.showAll', { count: rows.length })}
        </button>
      ) : null}
    </div>
  );
}
