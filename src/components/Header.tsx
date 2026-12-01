/*
 * Site header: the mark and name, the main navigation, the language switch
 * (which keeps the reader on the same page in the other language) and the
 * theme toggle. The current page is marked with aria-current.
 */

import { Link, NavLink, useLocation } from 'react-router';
import { NAV, PAGES, type Lang } from '../lib/site';
import { useLang } from '../lib/use-lang';
import { LogoMark } from './Logo';
import { ThemeToggle } from './ThemeToggle';

export const counterpartPath = (pathname: string, search: string, target: Lang): string => {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  for (const paths of Object.values(PAGES)) {
    if (paths.pl === path || paths.en === path) return `${paths[target]}${search}`;
  }
  const plCity = /^\/miasto\/([^/]+)\/$/.exec(path);
  const enCity = /^\/en\/city\/([^/]+)\/$/.exec(path);
  const slug = plCity?.[1] ?? enCity?.[1];
  if (slug) return target === 'pl' ? `/miasto/${slug}/` : `/en/city/${slug}/`;
  return PAGES.home[target];
};

export function Header() {
  const { lang, t } = useLang();
  const { pathname, search } = useLocation();
  const other: Lang = lang === 'pl' ? 'en' : 'pl';
  return (
    <header className="border-b-[1.5px] border-line bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link to={PAGES.home[lang]} className="flex items-center gap-2 no-underline">
          <LogoMark />
          <span className="font-display text-xl font-extrabold">Citymatch</span>
        </Link>
        <nav aria-label={t('nav.label')} className="order-3 w-full md:order-2 md:w-auto md:flex-1">
          <ul className="flex flex-wrap gap-1">
            {NAV.map((key) => (
              <li key={key}>
                <NavLink
                  to={PAGES[key][lang]}
                  end
                  className={({ isActive }) =>
                    `inline-flex min-h-11 items-center rounded-full px-3 font-semibold no-underline hover:underline ${
                      isActive ? 'bg-p-climate outline-[1.5px] outline-line outline' : ''
                    }`
                  }
                >
                  {t(`nav.${key}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="order-2 ml-auto flex items-center gap-2 md:order-3">
          <a
            className="btn px-3"
            href={counterpartPath(pathname, search, other)}
            hrefLang={other}
            lang={other}
          >
            {t('nav.otherLanguage')}
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
