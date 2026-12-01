/*
 * Vitest configuration: only the unit tests under tests/unit run here. The
 * browser tests (tests/*.spec.mjs) need a served build and have their own
 * npm scripts.
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['tests/unit/**/*.test.{ts,mjs}'] },
});
