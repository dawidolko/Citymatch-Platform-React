/*
 * Scans the tracked files for accidentally committed credentials.
 *
 *   node .tools/scripts/check-secrets.mjs
 *
 * The repository is public and the data jobs may run with a GUS BDL key from
 * GitHub Actions secrets, so the failure this guards against is concrete: a key
 * pasted into a tracked file instead of a secret, and pushed. Only tracked files
 * are checked, because anything gitignored (.env above all) is never published.
 * Binary files are skipped, and this script is skipped because it holds the
 * patterns themselves. A finding prints only the first characters of the match,
 * so the scan never copies a key into a CI log.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const patterns = [
  { name: 'OpenAI API key', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'Anthropic API key', regex: /\bsk-ant-[A-Za-z0-9-]{20,}\b/ },
  { name: 'Groq API key', regex: /\bgsk_[A-Za-z0-9]{20,}\b/ },
  { name: 'GitHub token', regex: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'AWS access key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Google API key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'Private key block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'GUS BDL key assignment', regex: /GUS_BDL_API_KEY\s*[:=]\s*['"]?[A-Za-z0-9-]{16,}/ },
];

const skipExtensions = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|eot|pdf|zip|gz|xlsx|lock)$/i;
const selfPath = '.tools/scripts/check-secrets.mjs';

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
  .filter((file) => file !== selfPath && !skipExtensions.test(file));

const readText = (file) => {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return '';
  }
};

const findings = files.flatMap((file) => {
  const contents = readText(file);
  return patterns.flatMap((pattern) => {
    const match = pattern.regex.exec(contents);
    if (!match) return [];
    const line = contents.slice(0, match.index).split('\n').length;
    return [{ file, line, name: pattern.name, sample: match[0].slice(0, 8) }];
  });
});

if (findings.length === 0) {
  console.log(`No credentials found in ${files.length} tracked files.`);
  process.exit(0);
}

console.error('Possible credentials found in tracked files:\n');
for (const finding of findings) {
  console.error(`  ${finding.file}:${finding.line}  ${finding.name} (${finding.sample}…)`);
}
console.error('\nMove the value into a GitHub Actions secret or .env, and rotate the key.');
process.exit(1);
