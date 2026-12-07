# Architecture

A monthly job gathers the indicators, aligns them to one city list and one year, and writes snapshots into `data/`. The site is prerendered; the ranking runs in the browser.

## Stack

- **Framework:** React Router 7 (framework mode, prerendered), React 19, TypeScript
- **Styling:** Tailwind CSS 4
- **Charts:** Apache ECharts
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions
- **Hosting:** GitHub Pages

## Installable app

- **Manifests:** `public/manifest.webmanifest` (Polish, `start_url` `/`) and `public/manifest-en.webmanifest` (English, `start_url` `/en/`), both with `id` and `scope` `/`, the teal brand colour and a maskable icon. The shell in `src/root.tsx` links the manifest of the page's language, and the link follows the language on client navigation.
- **Service worker:** `public/sw.js`, registered by `public/pwa.js` on every page. Pages, `.data` files and JSON are network-first, so a reader gets the latest deploy and snapshot and the cached copy only when offline. Only the content-hashed files in `/assets/` are cache-first. Cross-origin requests are never touched. `.tools/scripts/stamp-sw.mjs` runs at the end of `npm run build`, stamps the commit SHA into the cache name (older caches are deleted on activation) and strips the header comments of `sw.js` and `pwa.js`.
- **Update and install:** `pwa.js` shows a notice when a new deploy is ready and reloads after the reader accepts. The footer install button stays hidden until the browser offers installation (or on iOS, where it explains Share, then Add to Home Screen); the state lives in `<html data-pwa>`.
- **CSP:** the policy written by `scripts/postbuild.mjs` has `default-src 'self'` and `script-src 'self'`, which cover the worker, the manifest and the support button's stylesheet.

## Support placements

- Footer: the support block (`SupportLinks.tsx`) with GitHub Sponsors and Buy Coffee as two equal buttons, opening in a new tab.
- Header: a heart pill (`NavSupport.tsx`) before the language switch, with a panel of the same two options; heart only from 1024 to 1199 px. Below 1024 px the links fold into the menu drawer, which ends with the support section.
- Support page: a Buy Coffee card next to GitHub Sponsors. Patronite shows only once `PATRONITE_URL` is set.
- Floating button: the shared copy in `public/support/` (master in the dawidolko profile repository, kept byte-identical, so it is excluded from Prettier and ESLint). It sits above the accessibility button on the right; the footer keeps 8rem of bottom room up to 1360 px so neither covers a footer control.
