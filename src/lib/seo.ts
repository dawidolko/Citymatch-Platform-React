/*
 * Head tags for every page: title, description, canonical, hreflang pairs,
 * Open Graph and Twitter cards.
 *
 * Each route passes its key, its two language paths and its own text; this
 * builds the React Router meta descriptors so no page can forget a tag. JSON-LD
 * is rendered by the pages with the JsonLd component, which escapes it through
 * serializeJsonLd; the builders for it live here. `fitText` picks the longest
 * wording that still fits a search snippet.
 */

import type { MetaDescriptor } from 'react-router';
import { translator } from './i18n';
import type { Crumb } from './breadcrumbs';
import { AUTHOR_URL, REPO_URL, SITE_URL, type Lang } from './site';

export type SeoInput = {
  lang: Lang;
  title: string;
  description: string;
  paths: Record<Lang, string>;
  noindex?: boolean;
};

export const absolute = (path: string) => `${SITE_URL}${path}`;

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;
export const TITLE_SUFFIX = ' | Citymatch';

export const fitText = (options: string[], max: number, reserved = 0) =>
  options.find((text) => text.length + reserved <= max) ?? options.at(-1) ?? '';

export const seo = ({ lang, title, description, paths, noindex }: SeoInput): MetaDescriptor[] => {
  const url = absolute(paths[lang]);
  const image = absolute('/og-default.png');
  return [
    { title },
    { name: 'description', content: description },
    ...(noindex ? [{ name: 'robots', content: 'noindex' }] : []),
    { tagName: 'link', rel: 'canonical', href: url },
    { tagName: 'link', rel: 'alternate', hrefLang: 'pl', href: absolute(paths.pl) },
    { tagName: 'link', rel: 'alternate', hrefLang: 'en', href: absolute(paths.en) },
    { tagName: 'link', rel: 'alternate', hrefLang: 'x-default', href: absolute(paths.pl) },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Citymatch' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    {
      property: 'og:image:alt',
      content:
        lang === 'pl'
          ? 'Strona główna Citymatch: ranking miast na tle zachodu słońca nad Warszawą'
          : 'The home page of Citymatch in Polish: a city ranking over a sunset in Warsaw',
    },
    { property: 'og:locale', content: lang === 'pl' ? 'pl_PL' : 'en_GB' },
    { property: 'og:locale:alternate', content: lang === 'pl' ? 'en_GB' : 'pl_PL' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
  ];
};

export const FAQ_ITEMS = [1, 2, 3, 4, 5];

const PERSON_ID = `${AUTHOR_URL}/#person`;

export const homeJsonLd = (lang: Lang) => {
  const t = translator(lang);
  const url = absolute(lang === 'pl' ? '/' : '/en/');
  const inLanguage = lang === 'pl' ? 'pl-PL' : 'en-GB';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Citymatch',
        url,
        inLanguage,
        description: t('home.meta.description'),
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: 'Dawid Olko',
        url: AUTHOR_URL,
        jobTitle: 'Fullstack / AI Developer',
        sameAs: ['https://github.com/dawidolko'],
      },
      {
        '@type': 'WebApplication',
        name: 'Citymatch',
        url,
        inLanguage,
        applicationCategory: 'ReferenceApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' },
        author: { '@id': PERSON_ID },
        codeRepository: REPO_URL,
      },
      {
        '@type': 'FAQPage',
        inLanguage,
        mainEntity: FAQ_ITEMS.map((n) => ({
          '@type': 'Question',
          name: t(`faq.${n}.q`),
          acceptedAnswer: { '@type': 'Answer', text: t(`faq.${n}.a`) },
        })),
      },
    ],
  };
};

export const breadcrumbData = (trail: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.name,
    item: absolute(crumb.path),
  })),
});
