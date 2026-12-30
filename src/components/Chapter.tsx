/*
 * A section of a text page: the title on the left and the text beside it on a
 * wide screen, one under the other on a narrow one, closed by a hairline rule
 * from the section before.
 */

import type { ReactNode } from 'react';

export function Chapter({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="chapter">
      <h2 id={id} className="scroll-mt-4 text-2xl font-extrabold">
        {title}
      </h2>
      <div className="max-w-prose min-w-0">{children}</div>
    </section>
  );
}
