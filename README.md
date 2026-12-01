# Citymatch

> 🏙️ **Find the city that fits your life**

Citymatch helps with a big decision: where to live. You set what matters to you (pay, the price of a flat, clean air, a young population, sunshine, commuting) and it ranks cities by how well they fit. Polish cities come from Statistics Poland and the National Bank of Poland; European cities from Eurostat's Urban Audit, so Wrocław can be compared with Leipzig or Porto on the same scale.

![Status](https://img.shields.io/badge/status-planning-orange) ![Version](https://img.shields.io/badge/version-0.1.0-blue) ![React Router 7](https://img.shields.io/badge/React_Router_7-2f3b52) ![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-2f3b52) ![License](https://img.shields.io/badge/License-MIT-green)

**Status:** planning. This release (v0.1.0) holds the plan, the structure and the data sources; the application is built in the next releases. Planned address: [citymatch.dawidolko.pl](https://citymatch.dawidolko.pl).

---

## 🎯 Planned Features

- **Your weights**: sliders for pay, housing, air, age, climate and size, and a ranking that updates as you move them
- **City cards**: the key numbers of a city, each one with its source and year
- **Head to head**: two or three cities side by side
- **Salary to square metres**: how many square metres of a flat a year of average pay buys in each city
- **Shareable result**: your weights live in the URL

## 🌍 Poland First, Then Everywhere

Polish cities and counties are read from Statistics Poland in detail. Around 900 European cities come from Eurostat's Urban Audit, and the ranking treats both on the same scale.

## 📡 Data Sources

| Source                          | What it gives                                                       | Access                    | Terms                           |
| ------------------------------- | ------------------------------------------------------------------- | ------------------------- | ------------------------------- |
| GUS BDL API (Statistics Poland) | Pay, population, age, housing, transport per Polish city and county | Public, optional free key | Open data, attribution required |
| Eurostat Urban Audit            | European cities: population, labour market, environment             | Public, no key            | Free reuse with attribution     |
| NBP housing price database      | Flat prices per m² in Polish cities, quarterly                      | Public download           | Attribution required            |
| GIOŚ and EEA air quality        | Yearly air quality per city                                         | Public                    | Attribution required            |

Data refresh: **monthly**. Every screen names its source and the time of the last update. The terms of each source are checked again before launch.

The jobs read these keys from the environment (GitHub Actions secrets). Their names are in `.env.example`; no value is ever committed.

- `GUS_BDL_API_KEY`

## 🏗️ Architecture

A monthly job gathers the indicators, aligns them to one city list and one year, and writes snapshots into `data/`. The site is prerendered; the ranking runs in the browser.

## 🛠️ Technology Stack

| Area      | Choice                                                             |
| --------- | ------------------------------------------------------------------ |
| Framework | React Router 7 (framework mode, prerendered), React 19, TypeScript |
| Styling   | Tailwind CSS 4                                                     |
| Charts    | Apache ECharts                                                     |
| Data jobs | Node 24 scripts, scheduled GitHub Actions                          |
| Hosting   | GitHub Pages                                                       |

## 🎨 Design

A bright product dashboard: soft pastel cards, a podium for the top three cities and city skylines drawn in line art.

## 📁 Project Structure

```
Citymatch-Platform-React/
├── .docs/                 Architecture, data sources and roadmap notes
├── .github/FUNDING.yml    GitHub Sponsors button
├── data/                  Snapshots written by the fetch jobs (JSON), committed
├── docs/readme/           Banner and screenshots for this README
├── lang/                  pl.json and en.json, every visible string
├── public/                Static files served as they are
├── scripts/fetch/         One job per data source, run on a schedule
├── src/                   The application
├── .env.example           Names of the keys the jobs need (values never in git)
├── AGENTS.md              Rules for coding agents working in this repository
├── CHANGELOG.md
├── CNAME                  citymatch.dawidolko.pl
└── LICENSE
```

## 🗺️ Roadmap

- [x] **v0.1.0**: plan, data sources, structure
- [ ] **v0.2.0**: data jobs and the first snapshots in `data/`
- [ ] **v0.3.0**: the main screens in Polish and English
- [ ] **v0.4.0**: accessibility pass, tests, SEO
- [ ] **v1.0.0**: public launch at [citymatch.dawidolko.pl](https://citymatch.dawidolko.pl)

## 🔗 Related Projects

- **[Airwise](https://airwise.dawidolko.pl)**: air quality where you are
- **[Ratepulse](https://ratepulse.dawidolko.pl)**: currencies and gold

## 💖 Support

Citymatch will be free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko).

## 📄 License

MIT, see [LICENSE](LICENSE). The data belongs to its sources and is used under their terms listed above.

## 👨‍💻 Author

**Dawid Olko**: [dawidolko.pl](https://dawidolko.pl) · [GitHub](https://github.com/dawidolko)
