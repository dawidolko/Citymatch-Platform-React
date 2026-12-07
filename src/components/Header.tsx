/*
 * Site header: the mark and name, the main navigation, the support pill, the
 * language switch (which keeps the reader on the same page in the other
 * language) and the theme toggle. The current page is marked with
 * aria-current. From 1024 px the links sit in one row; below that they fold
 * into the menu drawer, so the header never wraps onto a second line.
 */

import { Link, NavLink, useLocation } from 'react-router';
import { counterpartPath } from '../lib/paths';
import { NAV, PAGES, type Lang } from '../lib/site';
import { useLang } from '../lib/use-lang';
import { LogoMark } from './Logo';
import { MobileMenu } from './MobileMenu';
import { NavSupport } from './NavSupport';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const { lang, t } = useLang();
  const { pathname, search } = useLocation();
  const other: Lang = lang === 'pl' ? 'en' : 'pl';
  return (
    <header className="border-b border-rule bg-surface">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
        <Link to={PAGES.home[lang]} className="flex items-center gap-2 no-underline">
          <LogoMark />
          <span className="font-display text-2xl font-semibold">Citymatch</span>
        </Link>
        <nav aria-label={t('nav.label')} className="hidden lg:order-2 lg:block lg:flex-1">
          <ul className="flex gap-1">
            {NAV.map((key) => (
              <li key={key}>
                <NavLink
                  to={PAGES[key][lang]}
                  end
                  className={({ isActive }) =>
                    `inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-3 font-semibold no-underline hover:underline ${
                      isActive ? 'border-accent text-ink' : 'border-transparent'
                    }`
                  }
                >
                  {t(`nav.${key}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:order-3">
          <NavSupport />
          <a
            className="btn hidden px-3 sm:inline-flex"
            href={counterpartPath(pathname, search, other)}
            hrefLang={other}
            lang={other}
          >
            {t('nav.otherLanguage')}
          </a>
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
