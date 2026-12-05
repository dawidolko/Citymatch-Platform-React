/*
 * Accessibility statement: the standard the site aims at, what was done and
 * tested, the known gaps, and how to report a problem. It says plainly that
 * the accessibility panel is a convenience and does not make the site
 * compliant on its own.
 */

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
    <div className="max-w-3xl">
      <PageHead
        trail={pageTrail(lang, 'accessibility')}
        eyebrow={t('a11y.eyebrow')}
        title={t('a11y.title')}
        lead={t('a11y.lead')}
        seed="access-ramp"
      />
      <h2 className="section-title mt-8 text-2xl font-extrabold">{t('a11y.doneTitle')}</h2>
      <ul className="mt-2 list-disc space-y-2 pl-6">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <li key={n}>{t(`a11y.done${n}`)}</li>
        ))}
      </ul>
      <h2 className="section-title mt-8 text-2xl font-extrabold">{t('a11y.panelTitle')}</h2>
      <p className="mt-2">{t('a11y.panel')}</p>
      <h2 className="section-title mt-8 text-2xl font-extrabold">{t('a11y.gapsTitle')}</h2>
      <ul className="mt-2 list-disc space-y-2 pl-6">
        <li>{t('a11y.gap1')}</li>
        <li>{t('a11y.gap2')}</li>
      </ul>
      <h2 className="section-title mt-8 text-2xl font-extrabold">{t('a11y.reportTitle')}</h2>
      <p className="mt-2">
        {t('a11y.report')}{' '}
        <a className="underline" href={`${REPO_URL}/issues`} rel="noopener noreferrer">
          {t('a11y.reportLink')}
        </a>
      </p>
    </div>
  );
}
