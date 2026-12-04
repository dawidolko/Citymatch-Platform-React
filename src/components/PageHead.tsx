/*
 * The head of an inner page, set like a chapter opening in a city yearbook:
 * an optional kicker (only where it adds something the title does not say),
 * the title and lead on the left, and a line-art skyline on the right drawn
 * from the page's own seed, standing on the heavy rule that closes the head.
 * The skyline is decorative and hidden below the small breakpoint.
 */

import type { ReactNode } from 'react';
import { Skyline } from './Skyline';

type Props = {
  eyebrow?: string;
  title: string;
  lead: string;
  seed: string;
  children?: ReactNode;
};

export function PageHead({ eyebrow, title, lead, seed, children }: Props) {
  return (
    <header className="page-head">
      <div className="min-w-0 md:pb-8">
        {eyebrow ? <p className="postmark mb-3">{eyebrow}</p> : null}
        <h1 className="text-5xl font-semibold sm:text-6xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">{lead}</p>
        {children}
      </div>
      <Skyline slug={seed} className="page-head-skyline" />
    </header>
  );
}
