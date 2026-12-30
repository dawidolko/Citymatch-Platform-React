/*
 * The sort order of a table as one select, for phones, where the header row
 * with its sort buttons is hidden. It lists every column in both directions.
 */

import { sortFromText, sortToText, type Sort } from '../../lib/sort';
import { useLang } from '../../lib/use-lang';
import { SelectField } from './SelectField';

type Props<K extends string> = {
  sort: Sort<K>;
  columns: { key: K; label: string }[];
  onSort: (sort: Sort<K>) => void;
};

export function SortSelect<K extends string>({ sort, columns, onSort }: Props<K>) {
  const { t } = useLang();
  const options = columns.flatMap(({ key, label }) =>
    (['ascending', 'descending'] as const).map((direction) => ({
      value: sortToText({ key, direction }),
      label: t(key === 'name' ? `sort.name.${direction}` : `sort.${direction}`, { name: label }),
    })),
  );
  return (
    <SelectField
      className="mb-3 sm:hidden"
      label={t('sort.label')}
      value={sortToText(sort)}
      options={options}
      onChange={(text) => onSort(sortFromText<K>(text))}
    />
  );
}
