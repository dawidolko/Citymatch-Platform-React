/*
 * Head tags for every page: title, description, canonical, hreflang pairs,
 * Open Graph and Twitter cards, and JSON-LD.
 *
 * Each route passes its key, its two language paths and its own text; this
 * builds the React Router meta descriptors so no page can forget a tag.
 */

import type { MetaDescriptor } from 'react-router';
import { SITE_URL, type Lang } from './site';

export type SeoInput = {
  lang: Lang;
  title: string;
  description: string;
  paths: Record<Lang, string>;
  jsonLd?: Record<string, unknown>[];
  noindex?: boolean;
};

export const absolute = (path: string) => `${SITE_URL}${path}`;

export const seo = ({
  lang,
  title,
  description,
  paths,
  jsonLd = [],
  noindex,
}: SeoInput): MetaDescriptor[] => {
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
      content: lang === 'pl' ? 'Citymatch: ranking miast' : 'Citymatch: a city ranking',
    },
    { property: 'og:locale', content: lang === 'pl' ? 'pl_PL' : 'en_GB' },
    { property: 'og:locale:alternate', content: lang === 'pl' ? 'en_GB' : 'pl_PL' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
    ...jsonLd.map((data) => ({ 'script:ld+json': data })),
  ];
};

export const websiteJsonLd = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Citymatch',
  url: absolute(lang === 'pl' ? '/' : '/en/'),
  inLanguage: lang === 'pl' ? 'pl-PL' : 'en-GB',
  applicationCategory: 'ReferenceApplication',
  operatingSystem: 'Any',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' },
  author: { '@type': 'Person', name: 'Dawid Olko', url: 'https://dawidolko.pl' },
});
