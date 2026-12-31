/*
 * Site footer: where the numbers come from and when they were last fetched,
 * the project links (Patronite only once its URL is set in PATRONITE_URL, the
 * support page, the accessibility statement, the code and the author), the
 * support block with GitHub Sponsors and Buy Coffee, and the back-to-top and
 * install buttons. The install button stays hidden until public/pwa.js marks
 * the page installable in <html data-pwa>. On phones the last row leaves the
 * right corner to the floating buttons.
 */

import { Link, useLocation, useRouteLoaderData } from 'react-router';
import { formatDate } from '../lib/format';
import { AUTHOR_URL, PAGES, PATRONITE_URL, REPO_URL, type Lang } from '../lib/site';
import type { SourceMeta } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { counterpartPath } from '../lib/paths';
import { LogoMark } from './Logo';
import { SupportIcon } from './SupportIcon';
import { SupportLinks } from './SupportLinks';

export function Footer() {
  const { lang, t } = useLang();
  const { pathname, search } = useLocation();
  const other: Lang = lang === 'pl' ? 'en' : 'pl';
  const root = useRouteLoaderData('root') as
    { sources: SourceMeta; generatedAt: string } | undefined;
  return (
    <footer className="site-footer border-t-2 border-[var(--rule-strong)] bg-surface">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 font-display text-lg font-extrabold">
            <LogoMark className="h-7 w-7" /> Citymatch
          </p>
          <p className="mt-2 max-w-xs text-ink-soft">{t('footer.about')}</p>
          {root?.generatedAt ? (
            <p className="mt-3 text-sm text-ink-soft">
              {t('footer.updated', { date: formatDate(lang, root.generatedAt) })}
            </p>
          ) : null}
        </div>
        <div>
          <h2 className="font-display text-base font-bold">{t('footer.sources')}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <a href="https://bdl.stat.gov.pl/" rel="noopener noreferrer">
                {t('source.gus')}
              </a>
            </li>
            <li>
              <a href="https://ec.europa.eu/eurostat/web/cities/database" rel="noopener noreferrer">
                {t('source.eurostat')}
              </a>
            </li>
            <li>
              <a
                href="https://nbp.pl/statystyka-i-sprawozdawczosc/rynek-nieruchomosci/"
                rel="noopener noreferrer"
              >
                {t('source.nbp')}
              </a>
            </li>
            <li>
              <a href="https://powietrze.gios.gov.pl/" rel="noopener noreferrer">
                {t('source.gios')}
              </a>
            </li>
          </ul>
          <p className="mt-2 text-sm">
            <Link to={PAGES.data[lang]}>{t('footer.method')}</Link>
          </p>
        </div>
        <div>
          <h2 className="font-display text-base font-bold">{t('footer.project')}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {PATRONITE_URL ? (
              <li>
                <a href={PATRONITE_URL} rel="noopener noreferrer">
                  Patronite
                </a>
              </li>
            ) : null}
            <li>
              <Link to={PAGES.support[lang]}>{t('footer.supportPage')}</Link>
            </li>
            <li>
              <Link to={PAGES.accessibility[lang]}>{t('nav.accessibility')}</Link>
            </li>
            <li>
              <a href={REPO_URL} rel="noopener noreferrer">
                {t('footer.code')}
              </a>
            </li>
          </ul>
          <p className="mt-4 text-sm text-ink-soft">
            {t('footer.author')}{' '}
            <a href={AUTHOR_URL} rel="noopener noreferrer">
              Dawid Olko
            </a>
          </p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <SupportLinks />
      </div>
      <div className="border-t border-rule">
        <div className="footer-last mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <p className="text-sm text-ink-soft">
            {t('footer.language')}:{' '}
            <a href={counterpartPath(pathname, search, other)} hrefLang={other} lang={other}>
              {t('nav.otherLanguage')}
            </a>
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn footer-install" data-pwa-install>
              <SupportIcon name="download" size={16} />
              {t('footer.install')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" focusable="false">
                <path
                  d="M12 19V5M5 12l7-7 7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {t('footer.top')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
