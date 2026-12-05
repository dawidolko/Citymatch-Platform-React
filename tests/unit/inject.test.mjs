/*
 * Unit tests of the HTML injection helpers used by the build scripts: text is
 * inserted literally, so $&, $' or $1 inside data is never expanded by
 * String.replace.
 */

import { describe, expect, it } from 'vitest';
import { insertAfter, replaceOnce } from '../../scripts/lib/inject.mjs';

describe('HTML injection', () => {
  const page =
    '<html><head><meta name="viewport" content="x"></head><body><!--app--></body></html>';
  const data = "Kraków $' and $& and $` and $1";

  it('replaces a marker with the text exactly as given', () => {
    const html = replaceOnce(page, '<!--app-->', `<p>${data}</p>`);
    expect(html).toBe(page.replace('<!--app-->', () => `<p>${data}</p>`));
    expect(html).toContain(`<p>${data}</p>`);
    expect(html.match(/<html>/g)).toHaveLength(1);
  });

  it('inserts after a pattern with the text exactly as given', () => {
    const html = insertAfter(
      page,
      /<meta name="viewport"[^>]*>/,
      `<meta name="x" content="${data}">`,
    );
    expect(html).toContain(`<meta name="viewport" content="x"><meta name="x" content="${data}">`);
    expect(html.match(/<head>/g)).toHaveLength(1);
  });
});
