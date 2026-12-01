/*
 * A short line naming the sources behind what is on screen, with a link to the
 * data page that explains each measure, its year and its terms.
 */

import { Link } from 'react-router';
import { PAGES } from '../lib/site';
import { useLang } from '../lib/use-lang';

export function SourceNote({ keys }: { keys: ('gus' | 'eurostat' | 'nbp' | 'gios')[] }) {
  const { lang, t } = useLang();
  return (
    <p className="mt-6 text-sm text-ink-soft">
      {t('source.label')} {keys.map((key) => t(`source.${key}`)).join('; ')}.{' '}
      <Link to={PAGES.data[lang]} className="underline">
        {t('source.more')}
      </Link>
    </p>
  );
}
