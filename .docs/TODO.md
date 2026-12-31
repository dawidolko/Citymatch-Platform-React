# Citymatch: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-31)

Version 1.3.0, live at https://citymatch.dawidolko.pl. The data job runs on the 4th of each month; its run of 2026-12-04 passed and the last snapshot is from 2026-12-10.

Progress: 76% (13 of 17 tasks of this list are done, each counts as one).

## Who can take what

| Who                              | Open tasks | Start with                                                                 |
| -------------------------------- | ---------- | -------------------------------------------------------------------------- |
| An agent alone                   | 3          | Floating buttons on phones (1.3.1).<br>Terms of the sources.<br>npm audit. |
| An agent, then a person reads it | 0          | nothing                                                                    |
| Any person                       | 0          | nothing                                                                    |
| The owner                        | 1          | Patronite.                                                                 |
| The lawyer                       | 0          | nothing                                                                    |

## Rules

- Code, docs and commit messages in English, Conventional Commits, no `Co-Authored-By` or "generated with" trailers.
- One multi-line header comment at the top of each source file, no comments inside function bodies.
- Every visible string in `lang/pl.json` and `lang/en.json`, same keys.
- Only real data from the sources in [data sources](data-sources.md). A source without its key is skipped cleanly and labelled "not connected yet" in the UI. Never commit or print a key.
- No new paid service, no account creation. Stage files by name, never force push, never skip a hook or weaken a test.
- One agent per repository at a time.

## References

- Structure, quality gates, deploy workflow, README shape: the public repository `dawidolko/ZbudujKompa`.
- Accessibility panel: `public/a11y/` (the same copy as in `dawidolko/CVForge-Platform`). Never claim it makes a site WCAG compliant.

## Tasks

### 1. Application

- [x] **Data jobs** for GUS BDL (66 Polish cities and 16 voivodeships), Eurostat Urban Audit and price levels, NBP housing prices and GIOŚ air quality (connected 2026-12-10 at two requests a minute), each number with its year.
- [x] **Living costs** from official sources only: GUS voivodeship spending, petrol and bus ticket prices; Eurostat country price level. Rejected sources and the reasons are in [data sources](data-sources.md).
- [x] **Screens:** weight sliders with a live ranking in the URL, city cards with sources, head-to-head comparison, salary to square metres.

### 2. Quality

- [x] **Scripts.** `check:secrets`, `typecheck`, `lint`, `format:check`, `test`, `build` and `verify` all exist and pass.
- [x] **Tests.** Unit tests of the data jobs and Playwright tests of the main flows and both themes.
- [x] **Accessibility, WCAG 2.2 AA.** Landmarks, one h1, skip link, visible focus, full keyboard use (a table alternative for every map and chart), contrast, reduced motion, form labels, 360 px layout. An axe test passes on the main pages.
- [x] **SEO.** Title, description, canonical, hreflang PL and EN, Open Graph and Twitter image (1200 x 630), JSON-LD, `robots.txt`, `sitemap.xml`, `llms.txt`.
- [x] **Design.** Matches the Design section of the README, differs from the other apps, light and dark, reviewed on screenshots.

### 3. Support

- [x] **GitHub Sponsors** link in the footer and in a Support section, PL and EN.
- [ ] **Patronite.** The owner gives the profile address, or decides that GitHub Sponsors and Buy Coffee are enough. Then set `PATRONITE_URL` in `src/lib/site.ts` and add the `custom:` entry to `.github/FUNDING.yml`, or remove the constant. Who: person (the owner).

### 4. Publication

- [x] **Deploy workflow.** GitHub Pages behind the quality gates; the build output contains `CNAME`. A scheduled workflow refreshes the data.
- [x] **Go live.** Pages with the workflow source, custom domain `citymatch.dawidolko.pl`, HTTPS enforced, the live site checked.
- [x] **README** in the ZbudujKompa shape with a banner and real screenshots; `.docs/` and `CHANGELOG.md` up to date.
- [x] **Release.** Version bump, tag and GitHub release with user-facing notes.

### Found on 2026-12-31

- [ ] **Floating buttons on phones (1.3.1).** The branch `fix/float-buttons` (commit `1821363`, marked as work in progress) puts them in the right corner and slides them away; it has its test and no pull request. Run the gates, look at a phone width, merge. Who: agent.
- [ ] **Terms of the sources.** `.docs/data-sources.md` asks for a check before each minor release; the last one is from 2026-12-09 and 1.3.0 came out on 2026-12-30. Who: agent.
- [ ] **npm audit.** On 2026-12-31 it reports high or critical advisories in js-yaml. They belong to the build and test tools; `npm audit --omit=dev` is clean. Who: agent.
