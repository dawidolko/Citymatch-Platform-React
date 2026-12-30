/*
 * A single "show more" block on the Base UI collapsible. The closed text stays
 * in the page as hidden="until-found", so the browser's find in page and
 * search engines still see it, and a match opens the block.
 */

import { Collapsible } from '@base-ui/react/collapsible';
import type { ReactNode } from 'react';
import { Icon } from '../Icon';

type Props = { label: ReactNode; children: ReactNode; className?: string };

export function Disclosure({ label, children, className = '' }: Props) {
  return (
    <Collapsible.Root className={className}>
      <Collapsible.Trigger className="disclosure-trigger">
        <Icon name="chevron" className="disclosure-arrow h-4 w-4" />
        {label}
      </Collapsible.Trigger>
      <Collapsible.Panel hiddenUntilFound>{children}</Collapsible.Panel>
    </Collapsible.Root>
  );
}
