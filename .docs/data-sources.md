# Data sources

Checked on 2026-11-30. Each source is checked again before v1.0.0: the endpoint, the rate limits, the terms and the attribution text.

| Source                          | What it gives                                                       | Access                    | Terms                           |
| ------------------------------- | ------------------------------------------------------------------- | ------------------------- | ------------------------------- |
| GUS BDL API (Statistics Poland) | Pay, population, age, housing, transport per Polish city and county | Public, optional free key | Open data, attribution required |
| Eurostat Urban Audit            | European cities: population, labour market, environment             | Public, no key            | Free reuse with attribution     |
| NBP housing price database      | Flat prices per m² in Polish cities, quarterly                      | Public download           | Attribution required            |
| GIOŚ and EEA air quality        | Yearly air quality per city                                         | Public                    | Attribution required            |

Refresh: monthly.

## Rules

- A source that needs a key is called only by a job, never by the browser.
- Each job stays well inside the source's free limits and caches what it can.
- Each screen shows the source's attribution and the time of the last update.
