/*
 * The current language and its translator, read from the URL: pages under
 * /en/ are English, every other page is Polish.
 */

import { useLocation } from 'react-router';
import { translator } from './i18n';
import { langFromPath } from './site';

export const useLang = () => {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);
  return { lang, t: translator(lang) };
};
