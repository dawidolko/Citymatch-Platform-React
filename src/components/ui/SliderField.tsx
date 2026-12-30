/*
 * A labelled slider with whole steps on Base UI: a native range input inside,
 * so arrow keys, Home, End and screen readers work, and a 44 px high track.
 * The marks on the track show the steps and the value is also spoken as words.
 *
 * On a touch screen a press on the track would normally move the thumb at
 * once, which changes values while the reader only scrolls past. Here a touch
 * counts after a clear sideways move (see lib/touch-intent.ts) or as a tap.
 */

import { Slider } from '@base-ui/react/slider';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { touchIntent, type TouchIntent } from '../../lib/touch-intent';

type Props = {
  label: ReactNode;
  aside?: ReactNode;
  value: number;
  max: number;
  valueText: (value: number) => string;
  onChange: (value: number) => void;
};

type Touch = { x: number; y: number; intent: TouchIntent; tapped: number | null };

const pointOf = (event: Event) => {
  if ('touches' in event) return (event as TouchEvent).touches[0] ?? null;
  return 'clientX' in event ? (event as MouseEvent) : null;
};

export function SliderField({ label, aside, value, max, valueText, onChange }: Props) {
  const touch = useRef<Touch | null>(null);

  const start = (event: PointerEvent) => {
    touch.current =
      event.pointerType === 'touch'
        ? { x: event.clientX, y: event.clientY, intent: 'pending', tapped: null }
        : null;
  };

  const tap = () => {
    const last = touch.current;
    touch.current = null;
    if (last?.intent === 'pending' && last.tapped !== null) onChange(last.tapped);
  };

  return (
    <Slider.Root
      className="slider"
      data-empty={value === 0 ? '' : undefined}
      value={value}
      min={0}
      max={max}
      step={1}
      largeStep={2}
      thumbAlignment="edge"
      onValueChange={(next, details) => {
        const current = touch.current;
        const point = current ? pointOf(details.event) : null;
        if (current && point) {
          if (current.intent === 'pending') {
            current.intent = touchIntent(point.clientX - current.x, point.clientY - current.y);
          }
          if (current.intent !== 'slide') {
            if (current.intent === 'pending') current.tapped = next;
            details.cancel();
            return;
          }
        }
        onChange(next);
      }}
    >
      <div className="slider-head">
        <Slider.Label className="slider-label">{label}</Slider.Label>
        {aside}
        <span className="slider-value tabular" aria-hidden="true">
          {value}/{max}
        </span>
      </div>
      <Slider.Control className="slider-control" onPointerDownCapture={start} onClick={tap}>
        <Slider.Track className="slider-track">
          <Slider.Indicator className="slider-indicator" />
          <span className="slider-marks" aria-hidden="true">
            {Array.from({ length: max + 1 }, (_, step) => (
              <span key={step} data-on={step <= value ? '' : undefined} />
            ))}
          </span>
          <Slider.Thumb
            className="slider-thumb"
            getAriaValueText={(_, current) => valueText(current)}
          />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  );
}
