/*
 * The mobile navigation, a drawer (Base UI) that slides in from the right: the
 * focus stays inside, the page behind is inert, and Escape, a swipe or a tap
 * beside it closes it. It also closes when a link is followed (route change),
 * and the focus returns to the button that opened it. It ends with the support
 * section (GitHub Sponsors and Buy Coffee).
 */

import { Drawer } from '@base-ui/react/drawer';
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { NAV, PAGES, type Lang, type PageKey } from '../lib/site';
import { counterpartPath } from '../lib/paths';
import { useLang } from '../lib/use-lang';
import { Icon } from './Icon';
import { MenuSupport } from './NavSupport';

const MENU: PageKey[] = [...NAV, 'support', 'accessibility'];

export function MobileMenu() {
  const { lang, t } = useLang();
  const { pathname, search } = useLocation();
  const other: Lang = lang === 'pl' ? 'en' : 'pl';
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="lg:hidden">
      <Drawer.Root open={open} onOpenChange={setOpen} swipeDirection="right">
        <Drawer.Trigger className="btn px-3" aria-label={t('menu.open')}>
          <Icon name="menu" className="h-5 w-5" />
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Backdrop className="menu-backdrop" />
          <Drawer.Viewport className="menu-viewport">
            <Drawer.Popup className="menu-drawer">
              <Drawer.Content>
                <div className="flex items-center justify-between gap-4">
                  <Drawer.Title className="font-display text-xl font-extrabold">
                    {t('menu.title')}
                  </Drawer.Title>
                  <Drawer.Close className="btn px-3" aria-label={t('menu.close')}>
                    <Icon name="close" className="h-5 w-5" />
                  </Drawer.Close>
                </div>
                <nav aria-label={t('nav.label')} className="mt-3">
                  <ul className="flex flex-col">
                    {MENU.map((key) => (
                      <li key={key}>
                        <NavLink to={PAGES[key][lang]} end className="menu-link">
                          {t(`nav.${key}`)}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </nav>
                <p className="mt-3 border-t border-rule pt-3">
                  <a
                    className="menu-link"
                    href={counterpartPath(pathname, search, other)}
                    hrefLang={other}
                    lang={other}
                  >
                    {t('nav.otherLanguage')}
                  </a>
                </p>
                <MenuSupport />
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}
