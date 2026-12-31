/*
 * The document shell shared by every page: head tags, the theme script that
 * runs before the first paint, the skip link, header, main landmark and footer,
 * the shared accessibility panel loaded from /a11y/, the shared floating
 * support button from /support/, /float-tuck.js that moves both buttons off the
 * text on phones, and the installable-app helper /pwa.js. Each page links the web app manifest of its own language, and the link follows
 * the language on client navigation. The Base UI components add no inline
 * style elements, so the Content-Security-Policy needs no exception for them.
 */

import { CSPProvider } from '@base-ui/react/csp-provider';
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  type LinksFunction,
} from 'react-router';
import newsreaderLatin from '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2?url';
import newsreaderExt from '@fontsource-variable/newsreader/files/newsreader-latin-ext-opsz-normal.woff2?url';
import atkinsonLatin from '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2?url';
import atkinsonExt from '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2?url';
import './app.css';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { loadCities } from './lib/data.server';
import { translator } from './lib/i18n';
import { langFromPath } from './lib/site';
import type { Route } from './+types/root';

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('citymatch-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

const preloadFont = (href: string) => ({
  rel: 'preload',
  href,
  as: 'font',
  type: 'font/woff2',
  crossOrigin: 'anonymous' as const,
});

export const links: LinksFunction = () => [
  preloadFont(newsreaderLatin),
  preloadFont(newsreaderExt),
  preloadFont(atkinsonLatin),
  preloadFont(atkinsonExt),
  { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
];

export const loader = () => {
  const { sources, generatedAt } = loadCities();
  return { sources, generatedAt };
};

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);
  const t = translator(lang);
  const isHome = pathname === '/' || pathname === '/en' || pathname === '/en/';
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0b6b66" />
        <link
          rel="manifest"
          href={lang === 'en' ? '/manifest-en.webmanifest' : '/manifest.webmanifest'}
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <Meta />
        <Links />
      </head>
      <body>
        <CSPProvider disableStyleElements>
          <a className="skip-link" href="#main">
            {t('nav.skip')}
          </a>
          <Header />
          <main
            id="main"
            tabIndex={-1}
            className={isHome ? 'w-full' : 'mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6'}
          >
            {children}
          </main>
          <Footer />
        </CSPProvider>
        <ScrollRestoration />
        <Scripts />
        <script src="/a11y/a11y-panel.js" data-accent="#0b6b66" data-position="right" defer />
        <script src="/support/support-button.js" data-position="right" defer />
        <script src="/float-tuck.js" defer />
        <script src="/pwa.js" defer />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const { pathname } = useLocation();
  const t = translator(langFromPath(pathname));
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <section className="py-16">
      <h1 className="text-4xl font-extrabold">
        {notFound ? t('error.notFound.title') : t('error.title')}
      </h1>
      <p className="mt-4 max-w-prose text-lg text-ink-soft">
        {notFound ? t('error.notFound.body') : t('error.body')}
      </p>
      <a className="btn btn-primary mt-8" href={langFromPath(pathname) === 'en' ? '/en/' : '/'}>
        {t('error.home')}
      </a>
    </section>
  );
}
