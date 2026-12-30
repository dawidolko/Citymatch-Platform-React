/*
 * Search with suggestions on the Base UI autocomplete: type a name with or
 * without accents and the best matches come first, each with its country.
 * Enter or a press on a suggestion opens the city card. The typed words also
 * go to the page through onQuery, which narrows the lists below.
 */

import { Autocomplete } from '@base-ui/react/autocomplete';
import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { countryName } from '../../lib/format';
import { searchByName } from '../../lib/search';
import { cityPath } from '../../lib/site';
import { useLang } from '../../lib/use-lang';
import { Icon } from '../Icon';
import type { CityOption } from './CityPicker';

const LIMIT = 7;

type Props = {
  id: string;
  label: string;
  cities: CityOption[];
  query: string;
  onQuery: (query: string) => void;
};

export function CitySearch({ id, label, cities, query, onQuery }: Props) {
  const { lang, t } = useLang();
  const navigate = useNavigate();
  const typed = query.trim();
  const found = useMemo(
    () => (typed ? searchByName(cities, typed).slice(0, LIMIT) : []),
    [cities, typed],
  );

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <Autocomplete.Root
        items={found}
        filter={null}
        value={query}
        onValueChange={(next, details) => {
          if (details.reason !== 'item-press') onQuery(next);
        }}
        itemToStringValue={(city: CityOption) => city.name}
        autoHighlight
      >
        <Autocomplete.InputGroup className="field-box">
          <Icon name="search" className="ml-3 h-5 w-5 flex-none text-ink-soft" />
          <Autocomplete.Input
            id={id}
            className="field-input"
            placeholder={t('cities.filterHint')}
            autoComplete="off"
          />
          <Autocomplete.Clear className="field-button" aria-label={t('picker.clear', { label })}>
            <Icon name="close" className="h-4 w-4" />
          </Autocomplete.Clear>
        </Autocomplete.InputGroup>
        <Autocomplete.Portal>
          <Autocomplete.Positioner
            className={`popup-layer ${typed ? '' : 'hidden'}`}
            sideOffset={6}
            collisionPadding={12}
          >
            <Autocomplete.Popup className="popup popup-anchor-width">
              <Autocomplete.Empty className="popup-note">
                {typed && !found.length ? t('cities.none') : null}
              </Autocomplete.Empty>
              <Autocomplete.List className="popup-list">
                {(city: CityOption) => (
                  <Autocomplete.Item
                    key={city.slug}
                    value={city}
                    className="popup-item"
                    onClick={() => navigate(cityPath(lang, city.slug))}
                  >
                    <span className="min-w-0 flex-1 font-bold">{city.name}</span>
                    <span className="popup-side">{countryName(lang, city.country)}</span>
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>
    </div>
  );
}
