/*
 * The breadcrumb above an inner page and its BreadcrumbList JSON-LD, both made
 * from the same trail. The last crumb is the current page.
 */

import { Link } from 'react-router';
import type { Crumb } from '../lib/breadcrumbs';
import { breadcrumbData } from '../lib/seo';
import { useLang } from '../lib/use-lang';
import { JsonLd } from './JsonLd';

export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const { t } = useLang();
  return (
    <>
      <JsonLd data={breadcrumbData(trail)} />
      <nav aria-label={t('breadcrumb.label')} className="crumbs">
        <ol>
          {trail.map((crumb, index) => (
            <li key={crumb.path}>
              {index < trail.length - 1 ? (
                <Link to={crumb.path}>{crumb.name}</Link>
              ) : (
                <span aria-current="page">{crumb.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
