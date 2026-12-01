/*
 * The 404 page for any address the site does not know. It is prerendered at
 * /404/ and copied to 404.html, which GitHub Pages serves for missing paths.
 */

import { translator } from '../lib/i18n';
import { langFromPath } from '../lib/site';
import { useLang } from '../lib/use-lang';
import type { Route } from './+types/not-found';

export const meta: Route.MetaFunction = ({ location }) => {
  const t = translator(langFromPath(location.pathname));
  return [{ title: t('error.notFound.title') }, { name: 'robots', content: 'noindex' }];
};

export default function NotFound() {
  const { lang, t } = useLang();
  return (
    <section className="py-16">
      <h1 className="text-4xl font-extrabold">{t('error.notFound.title')}</h1>
      <p className="mt-4 max-w-prose text-lg text-ink-soft">{t('error.notFound.body')}</p>
      <a className="btn btn-primary mt-8" href={lang === 'en' ? '/en/' : '/'}>
        {t('error.home')}
      </a>
    </section>
  );
}
