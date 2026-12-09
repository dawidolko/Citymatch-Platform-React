# Data sources

Checked on 2026-12-09: the endpoint, the rate limits, the terms and the attribution text of each source. Check again before each minor release.

| Source                             | What it gives                                                                                     | Level                   | Access                                                      | Terms                           |
| ---------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------- | ------------------------------- |
| GUS BDL API (Statistics Poland)    | Pay, population, age, density, unemployment, new dwellings, flat prices                           | City with county rights | Public, no key; anonymous limit 100 requests per 15 minutes | Open data, attribution required |
| GUS BDL API (Statistics Poland)    | Household spending per person, yearly average retail prices of petrol 95 and of a city bus ticket | Voivodeship             | Same API                                                    | Same                            |
| Eurostat Urban Audit               | European cities: population, labour market, income, housing, environment, transport               | City                    | Public, no key                                              | Free reuse with attribution     |
| Eurostat `prc_ppp_ind`             | Price level index of actual individual consumption, EU27_2020 = 100                               | Country                 | Public, no key                                              | Free reuse with attribution     |
| NBP housing price database (BaRN)  | Flat prices per m² in 17 Polish cities, quarterly                                                 | City                    | Public download                                             | Attribution required            |
| GIOŚ annual air quality statistics | Annual mean PM10, PM2.5 and NO₂ per station, tied to its town                                     | Town                    | Public, no key; 2 requests per minute                       | Attribution required            |

Refresh: monthly (`.github/workflows/fetch-data.yml`, the 4th of each month).

## Rules

- A source that needs a key is called only by a job, never by the browser.
- Each job stays well inside the source's free limits and caches what it can.
- Each screen shows the source's attribution and the time of the last update.
- A value the source marks as "no data" is stored as `null`, never as 0, and the site shows "No data" for it.
- A value that belongs to a voivodeship or a country, not to the city, says so in its label.

## GUS BDL

API: `https://bdl.stat.gov.pl/api/v1`, anonymous. The job asks once every 1.5 seconds (about fifty requests) and backs off on 429.

City variables (unit level 5, cities with county rights): 64428 wage, 72305 population, 60565 post-working-age share, 60559 density, 60270 registered unemployment, 747060 dwellings completed per 1000, and the median price per m² from subject P3787.

Voivodeship variables (unit level 2, the 16 voivodeships):

| Key         | Variable | Measure                                                                                                                                           | Unit          |
| ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `spending`  | 7737     | Average monthly expenditure per person in households, Household Budget Survey (subject P1870, "ogółem")                                           | PLN per month |
| `petrol`    | 196398   | Average retail price of unleaded petrol 95 per litre over the year (subject P1471)                                                                | PLN           |
| `busTicket` | 5081     | Average retail price of a single standard city bus ticket over the year, in the towns of the voivodeship where GUS surveys prices (subject P1471) | PLN           |

A city takes the values of its voivodeship: the voivodeship unit is the first four digits of the city's BDL unit code followed by zeros (Kraków 011212161000 → Małopolskie 011200000000). Every screen labels these as voivodeship values.

### No-data attributes

Every BDL value has an `attrId` (`/api/v1/attributes`). These come with `val: 0` but mean that there is no value, so the job stores `null`:

| attrId | Symbol  | Meaning                                                                                                                       |
| ------ | ------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 0      | (blank) | No value published for the unit (seen for the tram ticket in voivodeships without trams, and for Mazowieckie regions in 2023) |
| 4, 91  | x       | No information, statistical confidentiality, or the item cannot be filled (Jastrzębie-Zdrój wage 2023)                        |
| 14     | X       | Methodology change, and the same as x                                                                                         |
| 15     | -       | No information because the unit list or the level changed                                                                     |
| 50     | n       | Not available yet                                                                                                             |

Attributes 1, 3, 9, 11, 13, 20, 21 and 97 flag a real value (preliminary, methodology change, low precision, county and city together). 7 and 17 ("less than the presentation unit") and 94 and 98 (a real zero from a balance) keep their number. The builder skips `null` years: the newest value is the newest real one, and histories leave missing years out.

## Eurostat

API: `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data`, keyless, seven requests a run.

- Urban Audit tables: `urb_cpop1` (DE1001V), `urb_cpopstr` (DE1073V, DE1060I), `urb_clma` (EC1020I), `urb_cenv` (EN1002V, EN1003V, EN1004V, EN2026V NO₂, EN2027V PM10), `urb_ctran` (TT1019V journey time to work), `urb_clivcon` (SA1053V apartment price per m², EC3039V median disposable income). For each city code (`XX000C`) the newest year; years differ between cities and indicators and are shown with each value.
- `prc_ppp_ind` with `na_item=PLI_EU27_2020` and `ppp_cat=A01` (actual individual consumption): the price level index per country, newest year. It is the European "living costs" criterion and is labelled as the country's value.

## GIOŚ

API: `https://api.gios.gov.pl/pjp-api/v1/rest`, keyless, JSON-LD. OpenAPI: `https://api.gios.gov.pl/pjp-api/v3/api-docs`. Documented limits (powietrze.gios.gov.pl/pjp/content/api): 2 requests per minute for annual statistics, station metadata, archive data and maps; 1500 per minute for current data and the index. The job therefore waits 35 seconds between requests and keeps each page in `data/.cache/gios/` (not committed) for seven days, so a rerun after a failure does not ask again. A run makes about thirty requests and takes about twenty minutes.

Endpoints:

- `/metadata/stations?size=500&page=N`: every station ever run, with `Kod stacji` and `Miejscowość` (town).
- `/statistics/getStatisticsForPollutants?indicator=PM10|PM2,5|NO2&size=500&page=N`: one record per station, year and averaging time, from 2000, with `Średnia [µg/m3]` and `Kompletność [%]`. The indicator is written `PM2,5`, with a comma.

Method:

1. For each station and year, take the annual mean of the series with the best completeness (automatic 1-hour or manual 24-hour), and drop series under 75 % completeness (the EEA's coverage rule for annual statistics).
2. A town's value for a year is the mean of its stations' annual means, rounded to 0.1 µg/m³; the number of stations is kept.
3. The three newest years are kept; the newest published year is in `latestYear`.
4. Polish cities are joined to towns by name. The air criterion uses PM10, as the European criterion uses the Urban Audit PM10 annual mean (EN2027V); PM2.5 and NO₂ are shown on the city card.

Attribution: "Źródło danych: Główny Inspektorat Ochrony Środowiska (GIOŚ), Państwowy Monitoring Środowiska". The site names GIOŚ on every screen that shows air data and links powietrze.gios.gov.pl in the footer and on the Data page.

If the statistics service is withdrawn, the replacement is GIOŚ's annual assessment workbooks ("Statystyki" in the archive at powietrze.gios.gov.pl/pjp/archives), which hold the same per-station annual means; the job would read them instead and say so here.

## Evaluated and not connected

| Candidate                                     | Why not                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Journey time or cost to work in Polish cities | GUS commuting flows (BDL subjects P2737 and P3739, census 2011; the 2021 census tables on stat.gov.pl) count people commuting between municipalities. They give no time and no distance, so there is no Polish "commute" value.                                                                                                                                                                                                                      |
| Fuel cost of a typical commute                | Needs a commute distance and a fuel use from sources. Eurostat's TT1020V (car commute length) has no Polish city, and no official source gives car fuel use per city, so only the price per litre is shown.                                                                                                                                                                                                                                          |
| Diesel price                                  | GUS publishes diesel ("olej napędowy", subject P2917) only as monthly prices; there is no yearly average, and the site does not average months itself.                                                                                                                                                                                                                                                                                               |
| Rent per m²                                   | GUS variables 5067 and 5068 (rent of a co-operative or municipal flat per m²) end in 2000. Eurostat's Urban Audit SA1049V ("average annual rent per m²") mixes bases between countries: German and Portuguese cities report about 7–15 EUR (monthly-sized), Spanish, Finnish and Croatian ones 170–240 (yearly), Polish ones date from 2008. Not comparable, so not shown.                                                                           |
| Monthly public transport ticket               | Each operator publishes its own price list; there is no open dataset, and the site does not scrape. Eurostat's Urban Audit TT1080V ("combined monthly ticket, 5–10 km, EUR") is not comparable: Spanish cities have a median of 1.20 EUR and a Slovak one 0.33 EUR (single fares), Romanian values reach 155 (likely lei). Polish values (2017–2018) look plausible, but an indicator that means different things per country is not shown anywhere. |
