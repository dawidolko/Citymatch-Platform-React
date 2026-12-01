/*
 * Site footer: where the numbers come from and when they were last fetched,
 * the support links (GitHub Sponsors always, Patronite only once its URL is
 * set in PATRONITE_URL), the accessibility statement and the author.
 */

import { Link, useRouteLoaderData } from 'react-router';
import { formatDate } from '../lib/format';
import { AUTHOR_URL, GITHUB_SPONSORS_URL, PAGES, PATRONITE_URL, REPO_URL } from '../lib/site';
import type { SourceMeta } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { LogoMark } from './Logo';

export function Footer() {
  const { lang, t } = useLang();
  const root = useRouteLoaderData('root') as
    { sources: SourceMeta; generatedAt: string } | undefined;
  return (
    <footer className="border-t-[1.5px] border-line bg-surface">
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
              <a href="https://bdl.stat.gov.pl/">{t('source.gus')}</a>
            </li>
            <li>
              <a href="https://ec.europa.eu/eurostat/web/cities/database">{t('source.eurostat')}</a>
            </li>
            <li>
              <a href="https://nbp.pl/statystyka-i-sprawozdawczosc/rynek-nieruchomosci/">
                {t('source.nbp')}
              </a>
            </li>
            <li>
              <a href="https://powietrze.gios.gov.pl/">{t('source.gios')}</a>
            </li>
          </ul>
          <p className="mt-2 text-sm">
            <Link to={PAGES.data[lang]}>{t('footer.method')}</Link>
          </p>
        </div>
        <div>
          <h2 className="font-display text-base font-bold">{t('footer.support')}</h2>
          <p className="mt-2 text-sm text-ink-soft">{t('footer.supportText')}</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <a href={GITHUB_SPONSORS_URL}>GitHub Sponsors</a>
            </li>
            {PATRONITE_URL ? (
              <li>
                <a href={PATRONITE_URL}>Patronite</a>
              </li>
            ) : null}
            <li>
              <Link to={PAGES.support[lang]}>{t('footer.supportPage')}</Link>
            </li>
            <li>
              <Link to={PAGES.accessibility[lang]}>{t('nav.accessibility')}</Link>
            </li>
            <li>
              <a href={REPO_URL}>{t('footer.code')}</a>
            </li>
          </ul>
          <p className="mt-4 text-sm text-ink-soft">
            {t('footer.author')} <a href={AUTHOR_URL}>Dawid Olko</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
