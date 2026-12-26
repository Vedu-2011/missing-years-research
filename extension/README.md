# Missing Years lens (Chrome extension)

Open a work's page on the Art Institute of Chicago, Cleveland Museum of Art or National Gallery of Art site. A small
panel shows what Missing Years found for that work: its label, a 1933–1945 year strip, one line copied word for word from
the museum's own ownership history, and a link to the full record.

A gap is not proof of wrongdoing. It only means no record of who owned the work in those years has been published.

## Install (load unpacked)
1. Download `missing-years-lens.zip` from the site's /lens page and unzip it (or use this `extension/` folder).
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the unzipped `missing-years-lens` folder.
4. Open any work page, for example an `artic.edu/artworks/…` page.

## What it reads and sends
- It reads only the page's web address (the work's number). It does not read the page.
- All labels ship inside the extension (`data/`). It makes no network requests and sends nothing anywhere.
- It asks for no special permissions.

## How the data is made
`node extension/scripts/export-lens-data.ts` (run from the repo root) copies the AI-checked labels from `data/live/`,
the same files the site uses. Works the AI has not read yet show "Not checked by AI yet", with no guess. The quoted line
is the reader's seizure sentence when there is one; otherwise code picks the line of the museum's history whose year is
nearest to 1933–45 (life dates and footnotes are skipped). `bash extension/scripts/pack.sh` re-exports and builds the zip.

## Tests
- `npx vitest run tests/lens.test.ts` — address parsing, lookup, line picker, exported data equals the site's labels.
- `npx playwright test -c extension/e2e/playwright.config.ts` — loads the real extension in Chromium on a hand-made
  stand-in page for each museum (museum sites are never contacted) and saves the screenshots in `public/lens/`.
