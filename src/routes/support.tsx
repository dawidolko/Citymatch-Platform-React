/*
 * Support: why the site is free and how to help keep it running. GitHub
 * Sponsors and Buy Coffee always show; Patronite shows only once
 * PATRONITE_URL is set.
 */

import { PageHead } from '../components/PageHead';
import { pageTrail } from '../lib/breadcrumbs';
import { translator } from '../lib/i18n';
import { seo } from '../lib/seo';
import {
  BUYCOFFEE_URL,
  GITHUB_SPONSORS_URL,
  langFromPath,
  PAGES,
  PATRONITE_URL,
  REPO_URL,
} from '../lib/site';
import { useLang } from '../lib/use-lang';
import type { Route } from './+types/support';

export const meta: Route.MetaFunction = ({ location }) => {
  const lang = langFromPath(location.pathname);
  const t = translator(lang);
  return seo({
    lang,
    title: t('support.meta.title'),
    description: t('support.meta.description'),
    paths: PAGES.support,
  });
};

export default function Support() {
  const { lang, t } = useLang();
  return (
    <div className="max-w-3xl">
      <PageHead
        trail={pageTrail(lang, 'support')}
        eyebrow={t('support.eyebrow')}
        title={t('support.title')}
        lead={t('support.lead')}
        seed="support-project"
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section aria-labelledby="sponsors-title" className="card flex flex-col items-start p-5">
          <h2 id="sponsors-title" className="text-xl font-extrabold">
            GitHub Sponsors
          </h2>
          <p className="mt-2 mb-4">{t('support.sponsors')}</p>
          <a
            className="btn btn-primary mt-auto"
            href={GITHUB_SPONSORS_URL}
            rel="noopener noreferrer"
          >
            {t('support.sponsorsCta')}
          </a>
        </section>
        <section aria-labelledby="coffee-title" className="card flex flex-col items-start p-5">
          <h2 id="coffee-title" className="text-xl font-extrabold">
            Buy Coffee
          </h2>
          <p className="mt-2 mb-4">{t('support.coffee')}</p>
          <a className="btn btn-primary mt-auto" href={BUYCOFFEE_URL} rel="noopener noreferrer">
            {t('support.coffeeCta')}
          </a>
        </section>
        {PATRONITE_URL ? (
          <section aria-labelledby="patronite-title" className="card flex flex-col items-start p-5">
            <h2 id="patronite-title" className="text-xl font-extrabold">
              Patronite
            </h2>
            <p className="mt-2 mb-4">{t('support.patronite')}</p>
            <a className="btn btn-primary mt-auto" href={PATRONITE_URL} rel="noopener noreferrer">
              {t('support.patroniteCta')}
            </a>
          </section>
        ) : null}
        <section aria-labelledby="other-title" className="card flex flex-col items-start p-5">
          <h2 id="other-title" className="text-xl font-extrabold">
            {t('support.otherTitle')}
          </h2>
          <p className="mt-2 mb-4">{t('support.other')}</p>
          <a className="btn mt-auto" href={`${REPO_URL}/issues`} rel="noopener noreferrer">
            {t('support.issues')}
          </a>
        </section>
      </div>
    </div>
  );
}
