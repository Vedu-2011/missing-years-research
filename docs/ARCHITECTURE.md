# ARCHITECTURE — Missing Years

## Flow (AI proposes, code decides)
```
museum open data (AIC / CMA / NGA)        ia2  -> Artwork (+ exact provenance_text)
        │
AI reader: provenance_text -> events      ia3  -> ProvEvent[] (each with the exact source sentence)
        │
code: keepVerifiedEvents                  drops any event whose sentence is not word-for-word in the text
code: buildYears / buildTimeline          year-by-year owner for 1933–1945 (owner | null | "unclear")
code: labelWork                           Fully documented | Has a gap | Mentions seizure or forced sale | Can't tell
        │
site (Next.js, static at build time)      reads data/<IA_DATA>/works.json + meta.json
```

## Contracts — lib/schema/index.ts (zod; the only source of truth)
- **Artwork**: museum (aic|cma|nga), object_id, title, artist, date_made, place_made|null, url, image_url|null (only if
  CC0), license, provenance_text (exact museum text).
- **ProvEvent**: owner, place|null, from {year|null, qualifier exact|by|circa|before|after|unknown}, to (same),
  method sale|gift|bequest|inheritance|seizure|forced_sale|restitution|loan|unknown, source_sentence (verbatim).
  Events are listed in the order the text gives them (oldest first).
- **Timeline**: object_id, years {"1933".."1945" -> owner | null | "unclear"}.
- **Label**: object_id, result, gap_years[], reason (plain English).
- **WorkRecord** = {artwork, events}. `data/<mode>/works.json` is WorkRecord[]; `data/<mode>/meta.json` is DataMeta
  (mode, generated_at, sources[{museum, url, fetched_at}], note).

## Timeline rules (lib/timeline/build.ts) — tested in tests/timeline.test.ts
- exact/by Y start -> owned from Y · before Y -> from Y-1 · circa Y -> sure from Y+1, Y-1..Y unclear · after Y -> unclear from Y+1.
- end exact/after Y -> through Y · circa Y -> through Y-1, Y..Y+1 unclear · by/before -> end unknown.
- No end: last owner keeps it; earlier owner keeps it until the next owner's EXACT start (direct hand-over);
  a vague next start ("by 1938") leaves the years between as a gap.
- Hand-over year goes to the new owner. Two certain owners in one year otherwise -> "unclear".
- Events whose quote is shorter than 8 characters or not found word for word in the museum text are dropped.
  Loans are skipped when deciding owners (the lender still owns the work). A stated end year is never extended.
- Label order (first match wins): no events -> Can't tell · a seizure/forced_sale event whose QUOTE itself says
  seized/confiscated/forced/duress/... -> Mentions seizure or forced sale (checked before the date rules, so a thin
  history still reports it) · no dates -> Can't tell · only one dated line -> Can't tell · dates go backwards ->
  Can't tell · no named owner in any era year but some unclear -> Can't tell · any null year -> Has a gap · only
  unclear left -> Can't tell · else Fully documented. "Can't tell" always has empty gap_years.
- Loading: a works.json record that breaks the contract, or repeats a museum + object_id, is skipped and counted
  (Dataset.skippedRecords) instead of failing the build.

## Data switch
`IA_DATA=sample|live` (default `sample`). Sample works are made up and every page shows a SAMPLE banner.
Sample mode turns off the "Ask the museum" email so nobody emails a museum about a made-up work.

## Museum contacts (published, checked Dec 17 2026)
| Museum | Contact | Where it's printed |
|---|---|---|
| Art Institute of Chicago | provenance@artic.edu | https://www.artic.edu/visit/contact |
| Cleveland Museum of Art | ProvenanceResearch@clevelandart.org | https://www.clevelandart.org/nazi-era-provenance |
| National Gallery of Art | curatorial-records@nga.gov | https://www.nga.gov/contact-us ("Curatorial records") |

## Folder ownership
| Folder | Owner | Notes |
|---|---|---|
| app/, components/, lib/ (all), tests/, e2e/, data/ | ia1 (lead) | site + contracts |
| package.json, package-lock.json, app/layout.tsx, app/globals.css, tsconfig, next.config | ia1 only | shared files |
| ~/Hackathons/_data/innovart/data/ | ia2 | museum fetch + cache, outputs Artwork JSON |
| ~/Hackathons/_data/innovart/reader/ | ia3 | AI reader + validator, outputs ProvEvent JSON |
| docs/RULES.md, docs/PLAN.md, prompts/ | planner | builders don't edit |
ia2/ia3 never write inside this repo; ia1 copies their finished, schema-checked output into data/live/.

## Live data — field map (scripts/import-live.ts, lib/live/map.ts)
`node scripts/import-live.ts` copies ia2 + ia3 output into data/live/ and exits 1 on any broken record, a quote that is not
word for word in the museum's text, or a sample that does not match the reader's own stats.json. Run it again to refresh.

| ia2 artworks.json | Artwork (lib/schema) | Note |
|---|---|---|
| museum ("AIC") | museum ("aic") | lower-cased, must be aic/cma/nga |
| museumId | object_id | page URL is /work/<museum>/<museumId>; labels.json is keyed `<museum>-<museumId>` (= ia2 `id`) |
| title / artist | title / artist | empty title -> "Untitled"; no artist -> "Artist not named by the museum" |
| dateDisplay | date_made | as the museum writes it |
| placeOfOrigin | place_made | empty -> null |
| museumUrl | url | museum's own page |
| (none) | image_url | always null: ia2 data has no image links, so no image is shown |
| license | license | shown as is ("CC0" or "Copyrighted") |
| provenanceText | provenance_text | exact |
| dateStart | (index only) | decides 1500–1945 vs older |

ia3 labels.json -> VerifiedWork only where `label != null` (680 works): result, gap_years, how, quote. Everything else keeps
only `rule_label`, shown as "unverified guess". Events are empty for live works (ia3 gave labels, not event lists).

data/live/: `works/NN.json.gz` (64 shards of WorkRecord, shard = sha1(museum/id) mod 64) · `index/<museum>.json.gz` (search
rows) · `verified.json` · `stats.json` (every number on screen) · `meta.json`.
Headline sample = ia3's random sample (works NOT held by the museum all through 1933–45), cut to works made 1500–1945;
the importer first re-adds the cut works and must reproduce ia3's own counts. Ranges are Wilson 95%.
