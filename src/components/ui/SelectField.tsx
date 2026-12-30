/*
 * A labelled select on Base UI: a 44 px trigger, a popup in the colours of the
 * theme with the chosen option ticked, typing to jump to an option and full
 * keyboard use.
 */

import { Select } from '@base-ui/react/select';
import { Icon } from '../Icon';

type Props = {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
};

export function SelectField({ label, value, options, onChange, className = '' }: Props) {
  return (
    <div className={className}>
      <Select.Root
        items={options}
        value={value}
        onValueChange={(next) => {
          if (typeof next === 'string') onChange(next);
        }}
      >
        <Select.Label className="field-label">{label}</Select.Label>
        <Select.Trigger className="field-box select-trigger">
          <Select.Value className="min-w-0 py-1 leading-snug" />
          <Select.Icon className="field-icon">
            <Icon name="chevron" className="h-4 w-4" />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner
            className="popup-layer"
            sideOffset={6}
            alignItemWithTrigger={false}
            collisionPadding={12}
          >
            <Select.Popup className="popup popup-anchor-width">
              <Select.List className="popup-list">
                {options.map((option) => (
                  <Select.Item key={option.value} value={option.value} className="popup-item">
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator className="popup-check">
                      <Icon name="check" className="h-4 w-4" />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
