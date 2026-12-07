/*
 * The footer's support block: a heading, one short line, then GitHub Sponsors
 * and Buy Coffee as two equal buttons in the look of the site's outlined
 * buttons. Both open in a new tab, which the hidden text announces to screen
 * readers. Side by side where the column is wide enough, stacked otherwise,
 * and a label never wraps. The data-support attributes mark the two links for
 * the checks.
 */

import { BUYCOFFEE_URL, GITHUB_SPONSORS_URL } from '../lib/site';
import { useLang } from '../lib/use-lang';
import { SupportIcon } from './SupportIcon';

export function SupportLinks() {
  const { t } = useLang();
  const newTab = ` ${t('support.newTab')}`;
  return (
    <section className="footer-support" aria-labelledby="footer-support-title">
      <div>
        <h2 id="footer-support-title" className="font-display text-base font-bold">
          {t('support.blockTitle')}
        </h2>
        <p className="mt-1 text-sm text-ink-soft">{t('support.pitch')}</p>
      </div>
      <ul className="support-links">
        <li>
          <a
            className="btn support-choice"
            href={GITHUB_SPONSORS_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-support="sponsors"
          >
            <SupportIcon name="github" />
            <span>GitHub Sponsors</span>
            <span className="support-heart">
              <SupportIcon name="heart" size={14} />
            </span>
            <span className="sr-only">{newTab}</span>
          </a>
        </li>
        <li>
          <a
            className="btn support-choice"
            href={BUYCOFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-support="coffee"
          >
            <SupportIcon name="cup" />
            <span>Buy Coffee</span>
            <span className="sr-only">{newTab}</span>
          </a>
        </li>
      </ul>
    </section>
  );
}
