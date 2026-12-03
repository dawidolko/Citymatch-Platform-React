# Changelog

## Unreleased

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
