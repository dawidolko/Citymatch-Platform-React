/*
 * Accessibility statement: the standard the site aims at, what was done and
 * tested, the known gaps, and how to report a problem. It says plainly that
 * the accessibility panel is a convenience and does not make the site
 * compliant on its own.
 */

import { Chapter } from '../components/Chapter';
import { PageHead } from '../components/PageHead';
import { pageTrail } from '../lib/breadcrumbs';
import { translator } from '../lib/i18n';
import { seo } from '../lib/seo';
import { langFromPath, PAGES, REPO_URL } from '../lib/site';
import { useLang } from '../lib/use-lang';
import type { Route } from './+types/accessibility';

export const meta: Route.MetaFunction = ({ location }) => {
  const lang = langFromPath(location.pathname);
  const t = translator(lang);
  return seo({
    lang,
    title: t('a11y.meta.title'),
    description: t('a11y.meta.description'),
    paths: PAGES.accessibility,
  });
};

export default function Accessibility() {
  const { lang, t } = useLang();
  return (
    <>
      <PageHead
        trail={pageTrail(lang, 'accessibility')}
        title={t('a11y.title')}
        lead={t('a11y.lead')}
        seed="access-ramp"
      />
      <Chapter id="done-title" title={t('a11y.doneTitle')}>
        <ul className="list-disc space-y-2 pl-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <li key={n}>{t(`a11y.done${n}`)}</li>
          ))}
        </ul>
      </Chapter>
      <Chapter id="panel-title" title={t('a11y.panelTitle')}>
        <p>{t('a11y.panel')}</p>
      </Chapter>
      <Chapter id="gaps-title" title={t('a11y.gapsTitle')}>
        <ul className="list-disc space-y-2 pl-6">
          <li>{t('a11y.gap1')}</li>
          <li>{t('a11y.gap2')}</li>
        </ul>
      </Chapter>
      <Chapter id="report-title" title={t('a11y.reportTitle')}>
        <p>
          {t('a11y.report')}{' '}
          <a className="underline" href={`${REPO_URL}/issues`} rel="noopener noreferrer">
            {t('a11y.reportLink')}
          </a>
        </p>
      </Chapter>
    </>
  );
}
