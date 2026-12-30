/*
 * The weights: one slider per criterion from 0 (ignore) to 5 (matters most),
 * each marked with its criterion's colour key and divided by hairline rules,
 * plus the bigger-or-smaller choice for size. What a criterion measures opens
 * from the button beside its name, so all criteria fit on one screen.
 */

import { criteriaFor, MAX_WEIGHT, type SizePreference, type Weights } from '../lib/criteria';
import type { CriterionKey, Scope } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { HelpPopover } from './ui/HelpPopover';
import { SegmentField } from './ui/SegmentField';
import { SliderField } from './ui/SliderField';

type Props = {
  scope: Scope;
  weights: Weights;
  sizePreference: SizePreference;
  onWeight: (key: CriterionKey, value: number) => void;
  onSizePreference: (value: SizePreference) => void;
  onReset: () => void;
};

const PASTEL: Record<CriterionKey, string> = {
  pay: 'bg-p-pay',
  housing: 'bg-p-housing',
  air: 'bg-p-air',
  age: 'bg-p-age',
  climate: 'bg-p-climate',
  size: 'bg-p-size',
  jobs: 'bg-p-jobs',
  commute: 'bg-p-commute',
  cost: 'bg-p-cost',
};

export const pastelClass = (key: CriterionKey) => PASTEL[key];

export function WeightPanel({
  scope,
  weights,
  sizePreference,
  onWeight,
  onSizePreference,
  onReset,
}: Props) {
  const { t } = useLang();
  return (
    <section aria-labelledby="weights-title" className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 id="weights-title" className="text-2xl font-semibold">
          {t('weights.title')}
        </h2>
        <button
          type="button"
          className="min-h-11 whitespace-nowrap text-sm font-semibold underline"
          onClick={onReset}
        >
          {t('weights.reset')}
        </button>
      </div>
      <p className="text-sm text-ink-soft">{t('weights.hint')}</p>
      <ul className="mt-2">
        {criteriaFor(scope).map(({ key }) => {
          const name = t(`criterion.${key}.name`);
          return (
            <li key={key} className="weight-row">
              <SliderField
                label={
                  <>
                    <span className={`key ${PASTEL[key]}`} aria-hidden="true" />
                    {name}
                  </>
                }
                aside={
                  <HelpPopover label={t('weights.explain', { name })} title={name}>
                    <p>{t(`criterion.${key}.${scope}.measure`)}</p>
                  </HelpPopover>
                }
                value={weights[key]}
                max={MAX_WEIGHT}
                valueText={(value) => t(`weights.level.${value}`)}
                onChange={(value) => onWeight(key, value)}
              />
              {key === 'size' ? (
                <SegmentField
                  className="pb-3"
                  label={t('weights.size.legend')}
                  showLabel
                  value={sizePreference}
                  options={(['big', 'small'] as const).map((value) => ({
                    value,
                    label: t(`weights.size.${value}`),
                  }))}
                  onChange={onSizePreference}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
