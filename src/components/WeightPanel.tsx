/*
 * The weights: one slider per criterion from 0 (ignore) to 5 (matters most),
 * each marked with its criterion's colour key and divided by hairline rules,
 * plus the bigger-or-smaller choice for size.
 * Every control is a native input, so keyboard and screen reader support come
 * from the browser; the value is also spoken as words, not only as a number.
 */

import { criteriaFor, MAX_WEIGHT, type SizePreference, type Weights } from '../lib/criteria';
import type { CriterionKey, Scope } from '../lib/types';
import { useLang } from '../lib/use-lang';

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
    <section
      aria-labelledby="weights-title"
      className="card p-4 sm:p-5 lg:flex lg:max-h-[calc(100vh-6rem)] lg:flex-col"
    >
      <div className="flex items-center justify-between gap-3">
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
      <p className="mt-1 text-sm text-ink-soft">{t('weights.hint')}</p>
      <ul className="mt-3 lg:-mx-2 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:px-2">
        {criteriaFor(scope).map((criterion) => {
          const id = `weight-${criterion.key}`;
          const value = weights[criterion.key];
          return (
            <li key={criterion.key} className="weight-row py-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={id} className="flex items-center gap-2 font-bold">
                  <span className={`key ${PASTEL[criterion.key]}`} aria-hidden="true" />
                  {t(`criterion.${criterion.key}.name`)}
                </label>
                <output htmlFor={id} className="tabular font-bold" aria-hidden="true">
                  {value}/{MAX_WEIGHT}
                </output>
              </div>
              <p id={`${id}-measure`} className="text-sm text-ink-soft">
                {t(`criterion.${criterion.key}.${scope}.measure`)}
              </p>
              <input
                id={id}
                type="range"
                className="weight mt-1"
                min={0}
                max={MAX_WEIGHT}
                step={1}
                value={value}
                aria-describedby={`${id}-measure`}
                aria-valuetext={t(`weights.level.${value}`)}
                onChange={(event) => onWeight(criterion.key, Number(event.target.value))}
              />
              {criterion.key === 'size' ? (
                <fieldset className="mt-1">
                  <legend className="text-sm font-semibold">{t('weights.size.legend')}</legend>
                  <div className="mt-1 flex flex-wrap gap-4">
                    {(['big', 'small'] as const).map((option) => (
                      <label
                        key={option}
                        className="inline-flex min-h-6 items-center gap-2 text-sm"
                      >
                        <input
                          type="radio"
                          name="size-preference"
                          value={option}
                          checked={sizePreference === option}
                          onChange={() => onSizePreference(option)}
                          className="h-4 w-4 accent-[var(--accent)]"
                        />
                        {t(`weights.size.${option}`)}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
