/*
 * One choice out of a few, shown as joined segments, on the Base UI radio
 * group: arrow keys move the choice and screen readers hear a radio group with
 * its name.
 */

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';

type Props<T extends string> = {
  label: string;
  showLabel?: boolean;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
};

export function SegmentField<T extends string>({
  label,
  showLabel = false,
  value,
  options,
  onChange,
  className = '',
}: Props<T>) {
  return (
    <div className={`segment-field ${className}`}>
      {showLabel ? (
        <span className="segment-label" aria-hidden="true">
          {label}
        </span>
      ) : null}
      <RadioGroup
        className="segments"
        aria-label={label}
        value={value}
        onValueChange={(next) => onChange(next as T)}
      >
        {options.map((option) => (
          <Radio.Root key={option.value} value={option.value} className="segment">
            {option.label}
          </Radio.Root>
        ))}
      </RadioGroup>
    </div>
  );
}
