/*
 * A table header that sorts its column. The th carries aria-sort, the button
 * inside fills the cell, and the arrow shows the direction of the sorted
 * column. On a phone the header row is hidden and a select sorts instead.
 */

import type { SortDirection } from '../../lib/sort';
import { Icon } from '../Icon';

type Props = {
  label: string;
  direction: SortDirection | null;
  onSort: () => void;
  numeric?: boolean;
};

export function SortHeader({ label, direction, onSort, numeric = false }: Props) {
  return (
    <th scope="col" aria-sort={direction ?? undefined} className={numeric ? 'text-right' : ''}>
      <button
        type="button"
        className={`sort-button ${numeric ? 'is-numeric' : ''}`}
        onClick={onSort}
      >
        {label}
        <Icon
          name="chevron"
          className={`sort-arrow h-4 w-4 ${direction === 'ascending' ? 'rotate-180' : ''} ${
            direction ? '' : 'is-idle'
          }`}
        />
      </button>
    </th>
  );
}
