# Architecture

A monthly job gathers the indicators, aligns them to one city list and one year, and writes snapshots into `data/`. The site is prerendered; the ranking runs in the browser.

## Stack

- **Framework:** React Router 7 (framework mode, prerendered), React 19, TypeScript
- **Styling:** Tailwind CSS 4
- **Charts:** Apache ECharts
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions
- **Hosting:** GitHub Pages
