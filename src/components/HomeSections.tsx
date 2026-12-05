/*
 * The sections under the ranking on the home page: how it works in three
 * steps, the state of each data source, who the site is for, a short FAQ and a
 * closing call to action with the support links. Alternating backgrounds give
 * the page a rhythm; every number here comes from the snapshots.
 */

import { Link, useRouteLoaderData } from 'react-router';
import { formatDate } from '../lib/format';
import { FAQ_ITEMS } from '../lib/seo';
import { GITHUB_SPONSORS_URL, PAGES, PATRONITE_URL } from '../lib/site';
import type { SourceMeta } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { Icon, type IconName } from './Icon';

const STEPS: IconName[] = ['sliders', 'podium', 'link'];
const WHO: IconName[] = ['briefcase', 'home', 'leaf'];
const SOURCES = ['gus', 'eurostat', 'nbp', 'gios'] as const;

function Band({
  id,
  title,
  alt = false,
  children,
}: {
  id: string;
  title: string;
  alt?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`border-t border-rule py-12 ${alt ? 'bg-surface' : ''}`}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <h2 id={id} className="text-3xl font-extrabold">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

export function HomeSections() {
  const { lang, t } = useLang();
  const root = useRouteLoaderData('root') as { sources: SourceMeta } | undefined;
  return (
    <>
      <Band id="how-title" title={t('how.title')}>
        <ol className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          {STEPS.map((icon, i) => (
            <li key={icon} className="card p-5">
              <span className="flex items-center gap-3 font-display text-xl font-semibold">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-md border border-rule bg-paper text-accent">
                  <Icon name={icon} />
                </span>
                {i + 1}. {t(`how.${i + 1}.title`)}
              </span>
              <p className="mt-3 text-ink-soft">{t(`how.${i + 1}.text`)}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Band id="status-title" title={t('status.title')} alt>
        <p className="mt-2 max-w-2xl text-ink-soft">{t('status.lead')}</p>
        <ul className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SOURCES.map((key) => {
            const meta = root?.sources[key];
            return (
              <li key={key} className="card flex flex-col items-start p-4">
                <p className="font-bold">{t(`source.${key}`)}</p>
                <p
                  className={`mt-auto inline-block rounded-md border border-[var(--rule-strong)] px-2 py-0.5 text-sm font-bold ${
                    meta ? 'bg-p-pay' : 'bg-p-housing'
                  } text-ink`}
                >
                  {meta ? t('status.ok') : t('status.no')}
                </p>
                <p className="mt-2 w-full border-t border-rule pt-2 text-sm text-ink-soft">
                  {meta
                    ? t('status.fetched', { date: formatDate(lang, meta.fetchedAt) })
                    : t('status.waiting')}
                </p>
              </li>
            );
          })}
        </ul>
      </Band>

      <Band id="who-title" title={t('who.title')}>
        <ul className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          {WHO.map((icon, i) => (
            <li key={icon} className="card p-5">
              <span className="grid h-11 w-11 place-items-center rounded-md border border-rule bg-paper text-accent">
                <Icon name={icon} />
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold">{t(`who.${i + 1}.title`)}</h3>
              <p className="mt-1 text-ink-soft">{t(`who.${i + 1}.text`)}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band id="faq-title" title={t('faq.title')} alt>
        <div className="ruled card mt-6 max-w-3xl px-4">
          {FAQ_ITEMS.map((n) => (
            <details key={n} className="py-3">
              <summary className="faq-summary">{t(`faq.${n}.q`)}</summary>
              <p className="mt-2 text-ink-soft">{t(`faq.${n}.a`)}</p>
            </details>
          ))}
        </div>
      </Band>

      <section
        aria-labelledby="cta-title"
        className="border-t-2 border-[var(--rule-strong)] bg-surface py-14"
      >
        <div className="mx-auto w-full max-w-6xl px-4 text-center text-ink sm:px-6">
          <h2 id="cta-title" className="text-3xl font-extrabold sm:text-4xl">
            {t('cta.title')}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-lg">{t('cta.text')}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a className="btn btn-primary" href="#weights">
              {t('hero.cta')}
            </a>
            <Link className="btn" to={PAGES.data[lang]}>
              {t('nav.data')}
            </Link>
          </div>
          <p className="mt-8 text-sm">
            {t('cta.support')}{' '}
            <a href={GITHUB_SPONSORS_URL} rel="noopener noreferrer" className="font-bold underline">
              GitHub Sponsors
            </a>
            {PATRONITE_URL ? (
              <>
                {' · '}
                <a href={PATRONITE_URL} rel="noopener noreferrer" className="font-bold underline">
                  Patronite
                </a>
              </>
            ) : null}
          </p>
        </div>
      </section>
    </>
  );
}
