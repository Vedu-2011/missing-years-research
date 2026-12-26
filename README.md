# Missing Years

**4.7% of sampled museum works have no owner on record for years in 1933–45.**

Museums publish who owned each artwork and when. Missing Years reads those ownership histories (provenance texts) and shows which
European works have years between 1933 and 1945 with no owner on record.

**A gap is not proof of wrongdoing.** It only means no record of who owned the work in those years has been published. Many gaps are
lost paperwork. The point is to tell a provenance researcher where to look first.

- Live app: https://missing-years.vercel.app
- Code: https://github.com/Vedu-2011/missing-years-research
- Method, written as a short paper: [docs/PAPER.md](docs/PAPER.md) (also on the site's Method page)
- Dataset, codebook and checksums: the site's Data page (built by `scripts/build-dataset.py`, codebook in `scripts/codebook.json`)

## What it does
1. Museum open data gives each work's ownership-history text.
2. Two readers turn the text into a list of events: a rule parser, and an AI model (Claude). The AI must copy the exact sentence it
   used for every event. Events whose sentence is not found word for word in the museum's text are thrown out.
3. Plain code (`lib/timeline`) builds a year-by-year owner map for 1933–1945 and gives one label:
   **Fully documented · Has a gap · Mentions seizure or forced sale · Can't tell.**
4. Where the two readers disagree, a third pass decides, or the work is "Can't tell".
5. Names in the text are compared with public lists (ERR Project, Art Looting Investigation Unit). A match only means "a person should
   check this", never a finding.

## Data sources
Pulled 2026-12-17. No scraping.

| Museum | Licence of the museum's data |
|---|---|
| Art Institute of Chicago | CC0 |
| Cleveland Museum of Art | CC0 |
| National Gallery of Art | CC0 |
| Rijksmuseum | CC0 |
| Minneapolis Institute of Art | CC0 |
| Princeton University Art Museum | **No licence stated** in its API documentation. Used as those docs invite for data projects; reuse terms are being confirmed with the museum. |

My own labels, events and timelines are CC BY 4.0. See [DATA-LICENSE.md](DATA-LICENSE.md).

## Run it
```
npm install
npm run dev          # http://localhost:3060  (IA_DATA=sample by default; IA_DATA=live for real data)
npm test             # vitest
npm run e2e          # Playwright + axe at 375 and 1440
npm run typecheck && npm run build   # sample data; IA_DATA=live npm run build for real data (fixed at build time)
```
The AI step needs an Anthropic API key in an environment variable (never commit it). The sample and the shipped live data run without one.

## Limits (read before you rely on any number)
- It only knows what the museum has published. A gap may already be solved in a file the museum has not put online.
- "Can't tell" is large and differs by museum, so gap rates are only comparable among works the text lets us decide.
- A seller dropped by the rule parser can create a false gap.
- Name matches against public lists produce false hits (common names, spelling); every hit needs a human check.
- The seizure label rule was changed after the held-out run (dated by the start of the act). It is reported as a post hoc change in the paper.
- The National Gallery's own Nazi-era list could not be retrieved (its site refuses automated requests); I did not work around that.
- Full list and agreement numbers: [docs/PAPER.md](docs/PAPER.md), section 7.

## Report a wrong label
See [CONTRIBUTING.md](CONTRIBUTING.md). Provenance researchers' corrections are the most useful thing you can send.

## How to cite
See [CITATION.cff](CITATION.cff) (GitHub shows a "Cite this repository" button).

## Credits and prior work
- **Structured provenance events dataset from the Art Institute of Chicago** (Mariani, Leuphana University / Leuphana Provenance Lab, 2023, CC BY 4.0, doi.org/10.5281/zenodo.15655528). A different aim (structuring events, no year tables or labels); a fair comparison for the AIC part.
- **A.I. Provenance Assistant** (Santa Clara University). Also uses AI to help researchers read provenance. I have not compared results.
- **ERR Project and Art Looting Investigation Unit lists**, used only for "a person should check this" name flags.
- **The museums' own provenance researchers**, whose published text this reads. This is a faster way to read their work, not a replacement for it.

## Built with
Next.js, React, Tailwind CSS, zod, Vitest, Playwright, axe-core. Built with Claude Code (Anthropic); the AI reader uses Claude.

## Licence
Code: MIT ([LICENSE](LICENSE)). Data I produce: CC BY 4.0 ([DATA-LICENSE.md](DATA-LICENSE.md)).
