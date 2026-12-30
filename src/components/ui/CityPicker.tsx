/*
 * Picks one city by name on the Base UI combobox: type with or without
 * accents, the best match comes first and each city shows its country. With
 * nothing typed it lists the Polish cities and says how many more can be
 * found. The arrow opens the list, the cross clears the choice.
 */

import { Combobox } from '@base-ui/react/combobox';
import { useMemo, useState } from 'react';
import { countryName, formatNumber } from '../../lib/format';
import { searchByName } from '../../lib/search';
import { useLang } from '../../lib/use-lang';
import { Icon } from '../Icon';

export type CityOption = { slug: string; name: string; country: string };

const LIMIT = 40;

type Props = {
  id: string;
  label: string;
  cities: CityOption[];
  value: string;
  onChange: (slug: string) => void;
};

export function CityPicker({ id, label, cities, value, onChange }: Props) {
  const { lang, t } = useLang();
  const selected = cities.find((city) => city.slug === value) ?? null;
  const [typed, setTyped] = useState<string | null>(null);

  const local = useMemo(() => cities.filter((city) => city.country === 'PL'), [cities]);
  const shown = useMemo(
    () => (typed?.trim() ? searchByName(cities, typed).slice(0, LIMIT) : local),
    [cities, local, typed],
  );
  const others = cities.length - local.length;

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <Combobox.Root
        items={cities}
        filteredItems={shown}
        value={selected}
        onValueChange={(city: CityOption | null) => onChange(city?.slug ?? '')}
        inputValue={typed ?? selected?.name ?? ''}
        onInputValueChange={(next, details) => {
          setTyped(details.reason === 'input-change' ? next : null);
        }}
        onOpenChange={(open) => {
          if (!open) setTyped(null);
        }}
        itemToStringLabel={(city: CityOption) => city.name}
        itemToStringValue={(city: CityOption) => city.slug}
        isItemEqualToValue={(a: CityOption, b: CityOption) => a.slug === b.slug}
        autoHighlight
      >
        <Combobox.InputGroup className="field-box">
          <Combobox.Input
            id={id}
            className="field-input"
            placeholder={t('picker.placeholder')}
            autoComplete="off"
          />
          <Combobox.Clear className="field-button" aria-label={t('picker.clear', { label })}>
            <Icon name="close" className="h-4 w-4" />
          </Combobox.Clear>
          <Combobox.Trigger className="field-button" aria-label={t('picker.open', { label })}>
            <Icon name="chevron" className="h-4 w-4" />
          </Combobox.Trigger>
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner className="popup-layer" sideOffset={6} collisionPadding={12}>
            <Combobox.Popup className="popup popup-anchor-width">
              <Combobox.Status className="popup-note">
                {!typed?.trim() && others > 0
                  ? t('picker.more', { count: formatNumber(lang, others) })
                  : null}
              </Combobox.Status>
              <Combobox.Empty className="popup-note">
                {shown.length ? null : t('cities.none')}
              </Combobox.Empty>
              <Combobox.List className="popup-list">
                {(city: CityOption) => (
                  <Combobox.Item key={city.slug} value={city} className="popup-item">
                    <span className="min-w-0 flex-1">{city.name}</span>
                    <span className="popup-side">{countryName(lang, city.country)}</span>
                    <Combobox.ItemIndicator className="popup-check">
                      <Icon name="check" className="h-4 w-4" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
}
