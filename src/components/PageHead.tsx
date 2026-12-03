/*
 * The head of an inner page, laid out like the front of a postcard: a
 * postmark label, the title and lead on the left, and a line-art skyline on
 * the right drawn from the page's own seed, so every page has its own
 * silhouette in the same stroke as the city cards. The skyline is decorative
 * and hidden below the small breakpoint.
 */

import type { ReactNode } from 'react';
import { Skyline } from './Skyline';

type Props = {
  eyebrow: string;
  title: string;
  lead: string;
  seed: string;
  children?: ReactNode;
};

export function PageHead({ eyebrow, title, lead, seed, children }: Props) {
  return (
    <header className="page-head">
      <div className="min-w-0 md:pb-8">
        <p className="postmark">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">{lead}</p>
        {children}
      </div>
      <Skyline slug={seed} className="page-head-skyline" />
    </header>
  );
}
