/*
 * Structured data for search engines as a JSON-LD script tag. Every block goes
 * through serializeJsonLd, so no value (a city name, a source title) can close
 * the script element.
 */

import { serializeJsonLd } from '../lib/json-ld';

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
