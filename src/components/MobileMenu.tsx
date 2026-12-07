/*
 * The mobile navigation drawer, built on a modal <dialog>: the browser traps
 * focus inside it, makes the page behind inert and closes it on Escape. It
 * also closes when a link is followed (route change) or the close button is
 * pressed, and gives focus back to the button that opened it. It ends with
 * the support section (GitHub Sponsors and Buy Coffee).
 */

import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router';
import { NAV, PAGES, type Lang } from '../lib/site';
import { counterpartPath } from '../lib/paths';
import { useLang } from '../lib/use-lang';
import { MenuSupport } from './NavSupport';

export function MobileMenu() {
  const { lang, t } = useLang();
  const { pathname, search } = useLocation();
  const other: Lang = lang === 'pl' ? 'en' : 'pl';
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  const open = () => dialog.current?.showModal();
  const close = () => dialog.current?.close();

  return (
    <div className="lg:hidden">
      <button ref={opener} type="button" className="btn px-3" onClick={open} aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" focusable="false">
          <path
            d="M4 7h16M4 12h16M4 17h16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span className="sr-only">{t('menu.open')}</span>
      </button>
      <dialog
        ref={dialog}
        className="menu-drawer"
        aria-label={t('menu.title')}
        onClose={() => opener.current?.focus()}
      >
        <div className="flex items-center justify-between gap-4">
          <p className="font-display text-xl font-extrabold">{t('menu.title')}</p>
          <button type="button" className="btn px-3" onClick={close}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" focusable="false">
              <path
                d="M6 6l12 12M18 6L6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span className="sr-only">{t('menu.close')}</span>
          </button>
        </div>
        <nav aria-label={t('nav.label')} className="mt-4">
          <ul className="flex flex-col gap-1">
            {[...NAV, 'support', 'accessibility'].map((key) => (
              <li key={key}>
                <NavLink
                  to={PAGES[key as keyof typeof PAGES][lang]}
                  end
                  className={({ isActive }) =>
                    `flex min-h-12 items-center rounded-md px-3 text-lg font-semibold no-underline ${
                      isActive ? 'bg-paper shadow-[inset_3px_0_0_var(--accent)]' : ''
                    }`
                  }
                >
                  {t(`nav.${key}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-4 border-t border-rule pt-4">
          <a
            className="flex min-h-12 items-center rounded-md px-3 text-lg font-semibold"
            href={counterpartPath(pathname, search, other)}
            hrefLang={other}
            lang={other}
          >
            {t('nav.otherLanguage')}
          </a>
        </p>
        <MenuSupport />
      </dialog>
    </div>
  );
}
