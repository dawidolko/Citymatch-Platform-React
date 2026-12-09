# scripts/fetch

One job per data source. Each job writes only into `data/` and stays inside the source's free limits. Built in v0.2.0.

| Job                        | Source                                 | Requests and pace                                      |
| -------------------------- | -------------------------------------- | ------------------------------------------------------ |
| `gus-bdl.mjs`              | GUS BDL (cities and voivodeships)      | About 50, one every 1.5 s (anonymous: 100 per 15 min)  |
| `eurostat-urban-audit.mjs` | Eurostat Urban Audit and `prc_ppp_ind` | 7, one a second                                        |
| `nbp-housing.mjs`          | NBP BaRN workbook                      | 1 download                                             |
| `gios-air.mjs`             | GIOŚ annual statistics and stations    | About 30, one every 35 s (GIOŚ: 2 per minute), ~20 min |

A value the source marks as "no data" is stored as `null`, never as 0. The GIOŚ job keeps the pages it read in `data/.cache/gios/` (ignored by git) for seven days, so a rerun after a failure does not ask again. Method and attribution: [`.docs/data-sources.md`](../../.docs/data-sources.md).
