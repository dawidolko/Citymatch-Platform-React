/*
 * Labels a snapshot as stale in the browser when it is older than three
 * refresh periods (the data refreshes monthly, so more than 90 days). The check
 * runs after hydration against the reader's clock, because a static page
 * cannot know how long it has been online.
 */

import { useEffect, useState } from 'react';
import { useLang } from '../lib/use-lang';

export const REFRESH_DAYS = 30;
export const STALE_AFTER_DAYS = REFRESH_DAYS * 3;

export const isStale = (iso: string | null | undefined, now: number) =>
  Boolean(iso) && now - new Date(iso as string).getTime() > STALE_AFTER_DAYS * 86_400_000;

export function Freshness({ iso }: { iso: string | null | undefined }) {
  const { t } = useLang();
  const [stale, setStale] = useState(false);
  useEffect(() => setStale(isStale(iso, Date.now())), [iso]);
  if (!stale) return null;
  return (
    <p
      role="note"
      className="mt-3 rounded-md border border-[var(--rule-strong)] bg-p-housing p-3 text-sm"
    >
      {t('stale.label', { days: STALE_AFTER_DAYS })}
    </p>
  );
}
