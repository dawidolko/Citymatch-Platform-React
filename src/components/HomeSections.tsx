/*
 * The sections under the ranking on the home page: how it works in three
 * steps, who the site is for (with a button that sets the matching weights or
 * opens the matching page), the state of each data source, a short FAQ (Base UI
 * accordion, its closed answers stay findable) and a closing call to action
 * with the support links. Every number here comes from the snapshots.
 */

import { Accordion } from '@base-ui/react/accordion';
import { Link, useRouteLoaderData } from 'react-router';
import { formatDate } from '../lib/format';
import { FAQ_ITEMS } from '../lib/seo';
import { GITHUB_SPONSORS_URL, PAGES, PATRONITE_URL } from '../lib/site';
import type { CriterionKey, SourceMeta } from '../lib/types';
import { useLang } from '../lib/use-lang';
import { Icon, type IconName } from './Icon';

const STEPS: IconName[] = ['sliders', 'podium', 'link'];
const WHO: { icon: IconName; focus?: CriterionKey[] }[] = [
  { icon: 'briefcase', focus: ['pay', 'jobs'] },
  { icon: 'home' },
  { icon: 'leaf', focus: ['air', 'climate'] },
];
const SOURCES = ['gus', 'eurostat', 'nbp', 'gios'] as const;

function Band({
  id,
  title,
  alt = false,
  split = false,
  children,
}: {
  id: string;
  title: string;
  alt?: boolean;
  split?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`border-t border-rule py-12 ${alt ? 'bg-surface' : ''}`}
    >
      <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${split ? 'band-split' : ''}`}>
        <h2 id={id} className="text-3xl font-extrabold">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

type Props = { onFocusOn: (keys: CriterionKey[]) => void };

export function HomeSections({ onFocusOn }: Props) {
  const { lang, t } = useLang();
  const root = useRouteLoaderData('root') as { sources: SourceMeta } | undefined;
  return (
    <>
      <Band id="how-title" title={t('how.title')}>
        <ol className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-6 md:grid-cols-3">
          {STEPS.map((icon, i) => (
            <li key={icon}>
              <h3 className="flex items-center gap-3 text-xl font-semibold">
                <Icon name={icon} className="h-6 w-6 flex-none text-accent" />
                {i + 1}. {t(`how.${i + 1}.title`)}
              </h3>
              <p className="mt-2 text-ink-soft">{t(`how.${i + 1}.text`)}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Band id="who-title" title={t('who.title')} alt>
        <ul className="ruled mt-4">
          {WHO.map(({ icon, focus }, i) => (
            <li key={icon} className="who-row">
              <Icon name={icon} className="h-7 w-7 flex-none text-accent" />
              <div className="min-w-0">
                <h3 className="text-xl font-semibold">{t(`who.${i + 1}.title`)}</h3>
                <p className="mt-1 text-ink-soft">{t(`who.${i + 1}.text`)}</p>
              </div>
              {focus ? (
                <button type="button" className="btn" onClick={() => onFocusOn(focus)}>
                  {t(`who.${i + 1}.action`)}
                </button>
              ) : (
                <Link className="btn" to={PAGES.sqm[lang]}>
                  {t(`who.${i + 1}.action`)}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </Band>

      <Band id="status-title" title={t('status.title')}>
        <p className="mt-2 max-w-2xl text-ink-soft">{t('status.lead')}</p>
        <ul className="stat-sheet card mt-6">
          {SOURCES.map((key) => {
            const meta = root?.sources[key];
            return (
              <li key={key} className="status-cell">
                <p className="font-bold">{t(`source.${key}`)}</p>
                <p className="text-sm text-ink-soft">
                  <strong className="text-ink">{meta ? t('status.ok') : t('status.no')}.</strong>{' '}
                  {meta
                    ? t('status.fetched', { date: formatDate(lang, meta.fetchedAt) })
                    : t('status.waiting')}
                </p>
              </li>
            );
          })}
        </ul>
      </Band>

      <Band id="faq-title" title={t('faq.title')} alt split>
        <Accordion.Root className="ruled faq" hiddenUntilFound>
          {FAQ_ITEMS.map((n) => (
            <Accordion.Item key={n} value={n}>
              <Accordion.Header>
                <Accordion.Trigger className="accordion-trigger">
                  <span>{t(`faq.${n}.q`)}</span>
                  <Icon name="chevron" className="accordion-arrow h-4 w-4" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Panel>
                <p className="max-w-prose pb-4 text-ink-soft">{t(`faq.${n}.a`)}</p>
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion.Root>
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
