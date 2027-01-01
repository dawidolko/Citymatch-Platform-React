# Changelog

## 1.3.1 (2027-01-01)

- On phones the support and accessibility buttons slide away while the page is scrolled down, so they no longer cover the text. They come back on scrolling up, at the top, at the end and on keyboard focus. The last row of the footer stands beside them, so the footer is shorter. On wider screens nothing changes.
- Support has two choices, GitHub Sponsors and Buy Coffee. The empty place kept for a Patronite link is gone, together with its texts.

## 1.3.0 (2026-12-30)

Better controls on every page, a score you can check, and shorter pages. The colours, fonts and content stay as they were.

- Every score in the ranking opens an explanation: the points of each criterion, your weight, and the value behind it with its year.
- A button beside each criterion says what it measures, so all sliders fit on one screen. On a phone, scrolling past the sliders no longer changes a weight, and a bar at the bottom shows the city in first place while you move them.
- The ranking has a search field that shows a city with its place. The city list and the comparison suggest cities as you type and ignore accents: "lodz" finds Łódź.
- The city table and the square-metres tables sort from their column headers, or from a list on a phone.
- The square-metres page shows a chart or its table, and the chart shows the top 15, the bottom 15 or all cities. The page is less than half as long.
- A Polish city card switches between the Polish and the European measures in place of two long lists.
- Countries on the city list and the questions on the home page open one by one; the browser's own search still finds the text inside.
- The phone menu is a drawer that also closes with a swipe.
- Fixed: the last row of the flat prices table on a city card is no longer cut off, and chart axes write numbers the way the page's language does.
- Tidier pages: no small labels above headings, no coloured stripes, fewer boxes.
- For developers: the controls use Base UI (`@base-ui/react`, MIT), with the shared ones in `src/components/ui/`.

## 1.2.2 (2026-12-26)

Dates of the day in Warsaw everywhere, and new pictures for shared links.

- Dates are shown as the day in Warsaw everywhere, so the page a reader opens matches the one that was built.
- Shared links have a new picture: the page itself above a band with the logo, the name and the address.

## 1.2.1 (2026-12-25)

Small fixes.

- The update notice fits a phone: the words and the close button on one row, "Refresh" over the full width below, so nothing runs out of the box at 320 px.
- The support button hides while the accessibility panel is open, so the two no longer stand on each other.

## 1.2.0 (2026-12-10)

### 2026-12-10: air for Polish cities, living costs, no false zeros

- Fixed: GUS calls Wałbrzych "Wałbrzych od 2013"; the suffix is dropped, so the city now joins its Urban Audit and GIOŚ records, and its old addresses redirect to `/city/walbrzych/`.
- Fixed: a year GUS marks as "no data" was stored as 0 (Jastrzębie-Zdrój's 2023 wage). BDL sends `val: 0` with a no-data attribute (`attrId` 0, 4, 14, 15, 50 or 91); the job now keeps such years as null, the builder skips them, and a test fails if a zero ever reaches the city data where the source means "no data".
- GIOŚ air quality is connected. The job follows GIOŚ's documented limit of two requests a minute (35 s between requests, a week-long page cache in `data/.cache/`), reads the `PM2,5` indicator with its comma, and computes each town's annual mean from the station series with at least 75 % completeness. The Polish air criterion is now annual PM10, the same measure as the European one; PM2.5 and NO₂ are on the city card.
- New criterion "Living costs", off by default (weight 0): in Poland the average monthly household spending per person of the city's voivodeship (GUS Household Budget Survey), in Europe the country's price level of household consumption (Eurostat `prc_ppp_ind`, EU = 100). Both labels say the value is not the city's own.
- Polish city cards have a living-costs block: household spending and the yearly average prices of petrol 95 and of a city bus ticket, from GUS per voivodeship (named on the card). The compare table has rows for the two prices.
- The commute criterion for Polish cities now says why it is not connected: GUS commuting data counts people, not minutes. The Data page lists what was looked for and not connected (Polish commute times, monthly tickets, rents, diesel) and why; the Urban Audit ticket and rent items were left out because their units differ between countries.
- FAQ, "How it works", the Data page, the README source table and `.docs/data-sources.md` describe the new sources, levels and method. The monthly fetch workflow has 50 minutes, because GIOŚ alone takes about twenty.

## 1.1.0 (2026-12-07)

### 2026-12-07: support placements and an installable app

- Footer support block with GitHub Sponsors and Buy Coffee as two equal buttons; the footer column with the support page, accessibility and code links is now called Project. The support page has a Buy Coffee card, and FUNDING.yml lists both links.
- A heart support pill in the header opens a panel with the two options (hover, focus or click; Escape and a click outside close it). It shows only the heart from 1024 to 1199 px. The menu drawer ends with the same two options.
- The header no longer wraps onto two lines between 768 and 899 px: the links now fold into the menu drawer below 1024 px instead of 768 px.
- The shared floating support button sits above the accessibility button; the footer keeps room for both up to 1360 px.
- Installable app: per-language manifests (manifest.webmanifest replaces site.webmanifest, manifest-en.webmanifest for English pages) with a maskable icon, a hand-written service worker (pages network-first, hashed assets cache-first, works offline for visited pages), an update notice and a footer install button shown only when the browser offers installation.

### 2026-12-04: civic yearbook

- New identity: the look of a city's statistical yearbook. Newsreader (self-hosted, with optical sizes) sets titles and big numbers, Atkinson Hyperlegible Next the rest; Bricolage Grotesque is gone. Metric-matched local fallbacks stop the font swap from moving the layout.
- White sheets with hairline rules on a cool grey desk replace pastel-filled cards with ink outlines; corners are 4 px on controls and 8 px on sheets, and the pill shapes are gone from buttons, selects, the scope switch and the header controls.
- Criteria keep their colour as a small key next to the name (sliders, city numbers, compare rows) instead of painting whole cards.
- Home: the weights are one ruled sheet that stays in view and scrolls on its own, so no empty column opens beside the long ranking; the ranking is one ruled list; podium blocks grow with their text (third place no longer spills out); the FAQ has its own chevron; status cards align their badges.
- The hero tile says "Polish cities with county rights" or "Urban Audit cities in N countries" instead of "1 countries".
- Kickers that only repeated the title are gone (All cities, Pay to square metres); the active menu item is underlined in teal instead of a yellow pill.
- The compare table and both pay-to-square-metre tables stack into labelled blocks on phones instead of scrolling sideways; NBP and data-source sheets fill their height.

### Earlier

- Inner pages open with a postcard head: a postmark label, the title and a line-art skyline of their own on the ruled edge.
- One control system: 44 px pill selects with a drawn chevron and search fields in both themes, 20 px radios, labels above the field.
- All cities: the Polish table pages twenty at a time, turns into stacked cards on phones and leaves out a column no city has data for; European countries fold open one at a time.
- Compare: numbered city slots with the chosen city's skyline, and ready pairs to start from when fewer than two cities are picked.
- A missing number on a city card is a quiet dashed label instead of a headline.
- GUS BDL is read without a key, paced and backed off to stay inside the anonymous limit.

## 1.0.0 (2026-12-01)

- The ranking: weights for pay, flat prices, air, age, sunshine, size, jobs and commute, a podium with skylines, the full list, and a result that lives in the URL.
- City cards with the source and year of every number, a head-to-head comparison for up to three cities, and pay converted to square metres.
- Poland (cities with county rights) and Europe (Eurostat Urban Audit cities), in Polish and English.
- Data jobs for GUS BDL, Eurostat, NBP and GIOŚ with a monthly refresh; a source that is not connected is labelled instead of guessed; a snapshot older than three refresh periods is labelled stale.
- Home hero with the best-fitting city from the latest snapshot, a mobile menu, a back-to-top button, light and dark themes.
- Accessibility (WCAG 2.2 AA, axe on every main page in both themes), SEO (hreflang, sitemap, Open Graph, structured data, `llms.txt`) and a strict Content-Security-Policy.
- English addresses in both languages (`/cities/`, `/city/<name>/`, `/compare/`, `/square-metres/`, `/data/`, `/support/`, `/accessibility/`, and the same under `/en/`); the old Polish addresses redirect.
- Home hero with a CC0 skyline photograph and live tiles, plus sections for how it works, the state of the data sources, who it is for and a FAQ.
- GitHub Sponsors in the footer and on the support page.

## 0.1.0 (2026-11-30)

- The plan: features, data sources with their terms, architecture, technology stack, design direction and roadmap.
- The repository structure, the domain (citymatch.dawidolko.pl) and the GitHub Sponsors button.
