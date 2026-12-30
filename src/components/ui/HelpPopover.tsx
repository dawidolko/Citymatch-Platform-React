/*
 * A small "i" button that explains a term in place, on the Base UI popover: it
 * opens on a click, a tap or the keyboard, Escape closes it and the focus
 * returns to the button. A screen reader hears the explained term as the name
 * of the button.
 */

import { Popover } from '@base-ui/react/popover';
import type { ReactNode } from 'react';
import { Icon } from '../Icon';

type Props = { label: string; title: string; children: ReactNode };

export function HelpPopover({ label, title, children }: Props) {
  return (
    <Popover.Root>
      <Popover.Trigger className="help-button" aria-label={label}>
        <Icon name="info" className="h-5 w-5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          className="popup-layer"
          align="start"
          sideOffset={4}
          collisionPadding={12}
        >
          <Popover.Popup className="popup popover">
            <Popover.Title className="popover-title">{title}</Popover.Title>
            <Popover.Description render={<div />} className="text-sm">
              {children}
            </Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
