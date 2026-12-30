<p align="center">
  <a href="https://citymatch.dawidolko.pl"><img src="docs/readme/banner.webp" alt="Citymatch: find the city that fits your life. Rank Polish and European cities on what matters to you" width="100%"></a>
</p>

# Citymatch

> **Find the city that fits your life**

Citymatch helps with a big decision: where to live. You set what matters to you (pay, the price of a flat, clean air, a young population, sunshine, work) and it ranks cities by how well they fit. Polish cities come from Statistics Poland, the National Bank of Poland and the air monitoring service; European cities from Eurostat's Urban Audit, so Wrocław can be compared with Leipzig or Porto on one scale.

There is no backend and no tracking. The site is prerendered to files and served by GitHub Pages; the ranking runs in the browser, and a monthly workflow refreshes the data.

[![Deploy](https://github.com/dawidolko/Citymatch-Platform-React/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/Citymatch-Platform-React/actions/workflows/deploy.yml)
![React Router 7](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![WCAG](https://img.shields.io/badge/WCAG_2.2-AA-16A34A)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://citymatch.dawidolko.pl)** · [Screenshots](#screenshots) · [Getting started](#getting-started)

## Features

- **Your weights**: sliders for pay, housing, air, age, climate, size, jobs, commute and living costs, and a ranking that updates as you move them; a button beside each criterion says what it measures
- **A score you can check**: every score opens the points, weight, value and year behind it
- **Find a city**: search fields that ignore accents ("lodz" finds Łódź) in the ranking, the city list and the comparison
- **Sortable tables**: sort from the column headers, or from a list on a phone
- **Podium and full list**: the three best-fitting cities with a line-art skyline each, then every city with its strengths and how much of your weights its data covers
- **City cards**: the key numbers of a city, each with its source and year, and, for Polish cities, a living-costs block labelled as the voivodeship's values
- **Head to head**: two or three cities side by side
- **Salary to square metres**: how many square metres of a flat a year of average pay buys
- **Shareable result**: your weights and scope live in the URL
- **Poland and Europe**: the Polish cities with county rights, and about 885 European cities from the Urban Audit
- **Bilingual**: Polish at `/`, English at `/en/`, with `hreflang` pairs
- **Live hero**: a skyline photograph with four tiles computed from the latest snapshot (best fit with a gauge, cities ranked, data date, sources connected)
- **Home sections**: how it works, the state of each data source, who it is for, a FAQ and a closing call to action
- **Honest data**: every number shows its source and year, and a snapshot older than three refresh periods is labelled stale

## Screenshots

| Home, desktop                                             | Home, dark                                            | Home, phone                                            |
| --------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------ |
| ![Home, desktop](docs/screenshots/home-desktop-light.png) | ![Home, dark](docs/screenshots/home-desktop-dark.png) | ![Home, phone](docs/screenshots/home-mobile-light.png) |

| City card                                             | Pay to square metres                                                      | Compare                                                |
| ----------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------ |
| ![City card](docs/screenshots/city-desktop-light.png) | ![Pay to square metres](docs/screenshots/square-metres-desktop-light.png) | ![Compare](docs/screenshots/compare-desktop-light.png) |

## Data Sources

| Source                                                                                           | What it gives                                                                                                       | Level       | Access                                | State     |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------- | --------- |
| [GUS BDL](https://bdl.stat.gov.pl/) (Statistics Poland)                                          | Pay, population, age, unemployment, new dwellings, flat prices                                                      | Polish city | Public, no key (anonymous rate limit) | Connected |
| [GUS BDL](https://bdl.stat.gov.pl/) (Statistics Poland)                                          | Household spending per person (Household Budget Survey), yearly average price of petrol 95 and of a city bus ticket | Voivodeship | Public, no key                        | Connected |
| [Eurostat Urban Audit](https://ec.europa.eu/eurostat/web/cities/database)                        | European cities: population, income, flat prices, climate, air, commuting time                                      | City        | Public, no key                        | Connected |
| [Eurostat prc_ppp_ind](https://ec.europa.eu/eurostat/databrowser/view/prc_ppp_ind/default/table) | Price level index of household consumption, EU27 = 100                                                              | Country     | Public, no key                        | Connected |
| [NBP housing prices](https://nbp.pl/statystyka-i-sprawozdawczosc/rynek-nieruchomosci/)           | Flat prices per m² in 17 Polish cities, quarterly                                                                   | City        | Public download                       | Connected |
| [GIOŚ](https://powietrze.gios.gov.pl/)                                                           | Annual mean PM10, PM2.5 and NO₂ per Polish town                                                                     | City        | Public, 2 requests a minute           | Connected |

Not connected yet, because no open, comparable source with a stable access method exists: journey time to work in Polish cities, monthly public transport tickets and rents per city (the Urban Audit items mix units between countries), diesel (GUS has monthly prices only).

A source that is not connected yet is hidden or labelled "not connected yet" in the app; numbers are never invented. Terms and attribution are in [`.docs/data-sources.md`](.docs/data-sources.md). Jobs send the User-Agent `Citymatch/1.0 (+https://github.com/dawidolko/Citymatch-Platform-React)`.

## Image Credits

The home page photograph is "A Warsaw skyline at dusk" by Simon Jowett, released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) ([source](https://commons.wikimedia.org/wiki/File:A_Warsaw_skyline_at_dusk_3345h5u5.jpg)). It is resized to AVIF, WebP and JPEG in three widths; the record is in `public/credits.json` and the live Data page lists it.

## Technology Stack

| Area      | Choice                                                              |
| --------- | ------------------------------------------------------------------- |
| Framework | React Router 7 (framework mode, prerendered), React 19, TypeScript  |
| Styling   | Tailwind CSS 4, Newsreader and Atkinson Hyperlegible Next (bundled) |
| Controls  | [Base UI](https://base-ui.com) (MIT), styled with the app's own CSS |
| Charts    | Apache ECharts                                                      |
| Data jobs | Node 24 scripts in `scripts/fetch/`, scheduled GitHub Actions       |
| Tests     | Vitest, Playwright with axe                                         |
| Hosting   | GitHub Pages behind quality gates                                   |

## Accessibility

Built for WCAG 2.2 level AA: landmarks, one `h1`, a skip link, visible focus, keyboard use for every control, a table beside every chart or one tab away, `prefers-reduced-motion`, a mobile menu that traps focus and closes on Escape, and light and dark themes. The interactive controls are Base UI components, so sliders, search fields, selects, tabs and popovers follow the ARIA patterns and return the focus when they close. An axe suite runs on every main page in both themes, and with the popups open. The shared accessibility panel in `public/a11y/` offers text size, spacing and contrast options; it does not make a site compliant, and neither do automated tests. See the [accessibility statement](https://citymatch.dawidolko.pl/en/accessibility/).

## Security

No secrets in the repository (`npm run check:secrets`), a strict Content-Security-Policy and referrer policy set by meta tags with a hash for each inline script, no third-party scripts, external links with `rel="noopener noreferrer"`, and data jobs that fail on a changed source shape instead of publishing it.

## Getting Started

```bash
nvm use 24
npm ci
npm run dev          # development server
npm run verify       # secrets scan, typecheck, lint, format, unit tests, build
npm run build && npm run serve    # then, in another terminal:
npm run test:browser # theme, flows, overflow and axe, against http://localhost:3000
npm run fetch:all    # refresh data/ from the sources
```

Keys are read from the environment only; the names are in `.env.example`.

## Project Structure

```
Citymatch-Platform-React/
├── .docs/                 Architecture, data sources, roadmap and the TODO list
├── .github/workflows/     deploy.yml (Pages) and fetch-data.yml (monthly data)
├── .tools/scripts/        check-secrets, brand images, screenshots
├── data/                  Snapshots written by the fetch jobs, committed
├── docs/                  README banner and screenshots
├── lang/                  pl.json and en.json, every visible string
├── public/                Icons, Open Graph image, robots.txt, llms.txt, a11y panel
├── scripts/               fetch/ (one job per source), build-cities, postbuild
├── src/                   routes, components (the shared controls in components/ui) and lib
└── tests/                 unit/ and the Playwright specs
```

## Deployment

Every push to `main` runs the quality gates (secrets, typecheck, lint, format, unit tests, build, browser tests) and publishes `build/client` to GitHub Pages at [citymatch.dawidolko.pl](https://citymatch.dawidolko.pl). The monthly fetch workflow commits fresh snapshots and starts the deploy.

## Related Projects

- **[Airwise](https://airwise.dawidolko.pl)**: air quality where you are
- **[Ratepulse](https://ratepulse.dawidolko.pl)**: currencies and gold

## Support

Citymatch is free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl). The data belongs to its sources and is used under their terms.

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
