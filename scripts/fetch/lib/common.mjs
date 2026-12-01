/*
 * Shared helpers for the data jobs in scripts/fetch/.
 *
 * Every job sends the same descriptive User-Agent, waits between requests,
 * retries politely on 429 and 5xx answers (honouring Retry-After when it is
 * short) and writes its snapshot into data/ only after the result passed the
 * job's own shape check. A failed job leaves the previous snapshot untouched,
 * so a broken or rate-limited source can never overwrite good data.
 */

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const USER_AGENT = 'Citymatch/1.0 (+https://github.com/dawidolko/Citymatch-Platform-React)';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const DATA_DIR = join(ROOT, 'data');

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class SkipJob extends Error {}

export const log = (job, message) => console.log(`[${job}] ${message}`);

export const fetchWithRetry = async (url, { headers = {}, attempts = 5, job = 'fetch' } = {}) => {
  let wait = 5_000;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    let response;
    try {
      response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, ...headers },
        signal: AbortSignal.timeout(120_000),
      });
    } catch (error) {
      if (attempt === attempts) throw error;
      log(job, `network error (${error.message}), retry ${attempt}/${attempts - 1}`);
      await sleep(wait);
      wait *= 2;
      continue;
    }
    if (response.ok) return response;
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt === attempts) {
      const body = await response.text().catch(() => '');
      throw new Error(`HTTP ${response.status} for ${url}: ${body.slice(0, 200)}`);
    }
    const retryAfter = Number.parseInt(response.headers.get('retry-after') ?? '', 10);
    if (Number.isFinite(retryAfter) && retryAfter > 600) {
      throw new Error(`HTTP ${response.status}: the source asks to wait ${retryAfter} s (${url})`);
    }
    const delay = Number.isFinite(retryAfter) ? retryAfter * 1000 : wait;
    log(job, `HTTP ${response.status}, waiting ${Math.round(delay / 1000)} s`);
    await sleep(delay);
    wait *= 2;
  }
  throw new Error(`Gave up on ${url}`);
};

export const fetchJson = async (url, options) => (await fetchWithRetry(url, options)).json();

export const readSnapshot = (name) => {
  const file = join(DATA_DIR, `${name}.json`);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
};

export const writeSnapshot = (name, payload) => {
  mkdirSync(DATA_DIR, { recursive: true });
  const file = join(DATA_DIR, `${name}.json`);
  writeFileSync(file, `${JSON.stringify(payload, null, 1)}\n`);
  return file;
};

export const runJob = async (job, main) => {
  try {
    await main();
  } catch (error) {
    if (error instanceof SkipJob) {
      log(job, `skipped: ${error.message}`);
      return;
    }
    console.error(`[${job}] failed: ${error.message}`);
    console.error(`[${job}] the previous snapshot in data/ was left as it was`);
    process.exitCode = 1;
  }
};

export const assertShape = (condition, message) => {
  if (!condition) throw new Error(`unexpected shape: ${message}`);
};
