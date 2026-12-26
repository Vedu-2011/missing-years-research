# Missing Years: a dataset of 1933–1945 ownership gaps read from six museums' published provenance texts

*Data descriptor, in the style of a Scientific Data "Data Descriptor" · Vedhanth · draft of 19 December 2026 · dataset version 1.0*

Every number below comes from a file in this repo. The bracketed letters ([A], [B] …) point to the list of sources at the end. A gap in a museum's ownership history is not proof of wrongdoing. A label in this dataset is a reading of the museum's own words, not a finding about the work.

## Abstract

Museums publish ownership histories (provenance) for their artworks. For European works, the years 1933 to 1945 deserve special care under the 1998 Washington Conference Principles and US museum guidelines.[R1][R2] The texts are free prose, so it is hard to ask a question across a whole collection, such as "which works have a year in that window with no owner on record?" This dataset turns the published provenance texts of six museums into structured ownership events, a year-by-year table for 1933–1945 and one of four labels per work. It covers 72,352 European works made before 1946 that have a published provenance text, from the Art Institute of Chicago, the Cleveland Museum of Art, the National Gallery of Art, the Rijksmuseum, the Princeton University Art Museum and the Minneapolis Institute of Art.[A] Of these, 18,039 works have a checked label, meaning two separate readers (a rule parser and an AI model) agreed or a third AI reading settled it.[A] The release has 164,991 event rows and 479,974 year rows, a codebook and SHA-256 checksums.[A] An AI model only extracts events and must quote a sentence that is found word for word in the museum's text; plain code builds the year table and applies the labels. Random samples (1,950 works across the six museums) give rates with 95% ranges.[D]

## Background and summary

Provenance research for 1933–1945 is usually done one object at a time. Museums have put their provenance texts online, as the American Association of Museums' guidelines asked,[R2] and several publish them as open data. That makes a collection-wide reading possible, but the texts are written for people: dates are hedged ("by 1938", "c. 1936"), owners are linked by punctuation, and much of the information is in footnotes.

Prior work: Mariani (2023) structured 11,392 Art Institute of Chicago provenance records into events (CC BY 4.0).[R3][E] That dataset does not build year tables or gap labels. 5,666 of the in-scope Chicago works in this dataset also appear in it.[E] Nothing from it is copied into this release.

What this dataset adds:

- the same event structure across six museums with different cataloguing styles;
- a fixed, documented rule that turns hedged dates into year ranges and each year 1933–1945 into *owned*, *unclear* or *no record*;
- one label per work, with the exact supporting sentence from the museum's text where a label depends on one;
- two independent readings per checked work, so users can see where the readers disagreed;
- random-sample rates with 95% ranges, kept separate from the checked set, which is not a random sample.

## Methods

### Sources

Each museum's own open data, pulled on 17 December 2026 through its official API or published data dump.[B] No web pages were scraped and no other source feeds the labels.

| Museum | Code | Source | Works with a provenance text | In scope |
| --- | --- | --- | ---: | ---: |
| Art Institute of Chicago | AIC | https://api.artic.edu/docs/ | 35,856 | 9,100 |
| Cleveland Museum of Art | CMA | https://openaccess-api.clevelandart.org/ | 31,447 | 12,339 |
| National Gallery of Art | NGA | https://github.com/NationalGalleryOfArt/opendata | 82,085 | 32,123 |
| Rijksmuseum | RIJKS | https://data.rijksmuseum.nl/policy/ | 3,251 | 1,509 |
| Princeton University Art Museum | PUAM | https://github.com/Princeton-University-Art-Museum/puam-api-docs | 43,475 | 9,409 |
| Minneapolis Institute of Art | MIA | https://github.com/artsmia/collection | 13,670 | 7,872 |
| **Total** | | | **209,784** | **72,352** |

*Sources: [B] for URLs and pull date; [C] `scope[]` for the two count columns; the in-scope total matches [A] `works_all`.*

### Scope

A work is in scope when it is European, was made before 1946 and has a published provenance text.[F] Each work's `made_year` is the end of the museum's date range, so no owner can be placed before the work existed. Works are grouped by era: 30,062 from 1500–1799, 20,516 from 1800–1899, 12,428 from 1900–1945, 9,344 before 1500 and 2 unknown.[G] Headline rates use only works made 1500–1945.

### Event extraction (two readers)

1. **Rule parser.** Splits the text on punctuation and keywords and reads owner, place, dates, date qualifiers and how the work changed hands.
2. **AI reader.** Claude (Anthropic) with a fixed prompt ("prompt A") returns the same fields plus the sentence each event comes from. Any event whose sentence is not found word for word in the museum's text is dropped.[F] The AI never assigns labels.

Bracketed text and citation dates are ignored for dating. A third AI reading with a different prompt ("prompt B") is run only when the first two readers disagree.[F] Logged AI spend for all reading was US$152.45.[C `validation.spend_usd`]

### Year table

One fixed table turns date phrases into ranges (for example "c. 1936" → 1934–1938; "by 1938" → up to 1938; "before 1938" → up to 1937). Each year from 1933 (or `made_year`, if later) to 1945 then gets one status:[F]

- `owned`: one named owner is certainly on record that year;
- `unclear`: a named owner may have held it, but the dates are too vague to say;
- `no_record`: nobody is on record that year.

### Labels (first match wins)

1. **Mentions seizure or forced sale:** a seizure-type event that could start in 1933–1945, and a museum sentence outside square brackets containing one of the fixed word stems (seiz, confiscat, forced, duress, expropriat, aryani, requisition, plunder, loot, stolen, stole, theft). The sentence goes in `quote`.
2. **Has a gap:** any `no_record` year. `gap_kind` says whether no owner is recorded for any of the 13 years (`whole_window`) or at least one year has a named owner and at least one does not (`between_owners`). A `between_owners` gap can come before the first recorded owner: in 173 of the 204 checked `between_owners` works the gap starts in 1933.[G]
3. **Can't tell:** any `unclear` year, or no dated events.
4. **Fully documented:** otherwise.[F]

A label is *checked* (`label_status = ai_checked`) when the rule path and the AI path give the same label, or the third reading agrees with one of them; otherwise the work is Can't tell.[H] Works whose text shows one holder for the whole of 1933–1945 (`held_whole_window = true`, 10,098 works, 8,256 of them made 1500–1945) cannot have a gap and are left out of the sample rates.[G][D]

### Which works were checked

The checked set is **not** a random sample. Going by the reader version notes and the method paper, it brings together: the development and held-out validation sets; the random samples below; a targeted run over every in-scope work whose text names a year from 1933 to 1945 or a seizure word; works on the museums' own Nazi-era research lists (all 463 in-scope Cleveland works on its list were checked[M]; 547 of 689 Princeton listed works[N]); and a seizure-word scan.[A `reader_version`][F] `stats.json` reports 18,398 AI-checked works in total, 359 more than the 18,039 in this release; the notes mention a Getty sample that is held back, which may explain the difference, but no file confirms it.[C `ai_checked_total`] For reference, 15,338 in-scope texts name a year from 1933 to 1945.[C `scope[].text_mentions_1933_45_year`] Label counts in the checked set therefore over-represent texts that discuss the war years and must not be read as rates.

### Random samples

For rates, a random sample was drawn per museum from works made 1500–1945 that were not held by one holder through the whole window.[D][F]

| Museum | Sampling frame | Sample size |
| --- | ---: | ---: |
| AIC | 5,797 | 450 |
| CMA | 9,295 | 300 |
| NGA | 30,402 | 300 |
| Rijksmuseum | 1,074 | 300 |
| Princeton | 3,962 | 300 |
| Mia | 4,220 | 300 |
| **Total** | | **1,950** |

*Source: [D] `museums[].other_1500_1945` and `museums[].sample.n`.* Ranges are Wilson 95% intervals; I recomputed three of them from k and n (51/450 → 8.7–14.6; 270/300 → 86.1–92.9; 58/60 → 88.6–99.1) and they match the file.

## Data records

All files are in `public/data/` and on the site's data page.[A]

| File | Rows | Content |
| --- | ---: | --- |
| `works-all.csv.gz` | 72,352 | One row per in-scope work (gzip CSV, UTF-8). |
| `works-checked.csv` | 18,039 | Same columns, only works with a checked label. |
| `works-checked.json.gz` | 18,039 works | The checked works plus name checks and each reader's events and year table. |
| `events.csv` | 164,991 | Every ownership event, one row per event per reader (rule 80,292 · ai 79,709 · ai_third_pass 4,990). |
| `timeline.csv` | 479,974 | One row per work, reader and year 1933–1945 (owned 241,460 · unclear 228,725 · no_record 9,789). |
| `CODEBOOK.md`, `codebook.json` | — | Every field: type, allowed values, meaning, how it was made. |
| `manifest.json`, `SHA256SUMS.txt` | — | Row counts, byte sizes and SHA-256 for every file. |

*Row counts: [A], and my own count of each file on 19 Dec 2026 ([G]). `events.csv` has fields that contain line breaks, so count rows with a CSV parser, not `wc -l`.*

### Main fields (full list in CODEBOOK.md)

| Field | Meaning |
| --- | --- |
| `work_id` | Museum code, dash, museum's own object id. Unique; joins all files. |
| `museum`, `object_id`, `title`, `artist`, `date_made`, `museum_url` | Copied from the museum. |
| `made_year`, `era` | Computed from the museum's date fields. |
| `license` | Licence of the museum record (see Usage notes). |
| `label_status` | `ai_checked` or `rule_only_unverified` (only the rule parser read it; its guess is in `rule_path_label` and is not a result). |
| `label`, `label_how` | The checked label and how the two readers' answers became one. |
| `gap_years`, `gap_kind` | For Has a gap: the years with no record, and whole window vs between owners. |
| `quote`, `seizure_word_in_quote`, `seizure_check` | The museum's exact sentence behind a seizure label or a chain break. |
| `rule_path_label`, `ai_path_label` | Each reader's own label. |
| `held_whole_window` | The text shows one holder for all of 1933–1945. |
| `name_check_count`, `name_check_lists`, `look_closer` | Names that match a public list (ERR Project owner list; 1946 OSS ALIU Red Flag Names). A match means a name is on a list, nothing more. |
| events: `path`, `seq`, `owner`, `place`, `from_year`/`to_year` + qualifiers, `method`, `source_sentence` | One ownership event. |
| timeline: `path`, `year`, `status`, `owner` | One year of one reader's table. |

### What the checked set contains

| Museum | Checked | Fully documented | Has a gap | Seizure or forced sale | Can't tell |
| --- | ---: | ---: | ---: | ---: | ---: |
| AIC | 3,557 | 2,070 | 67 | 17 | 1,403 |
| CMA | 2,308 | 394 | 77 | 11 | 1,826 |
| NGA | 9,324 | 3,448 | 108 | 48 | 5,720 |
| Rijksmuseum | 553 | 245 | 12 | 4 | 292 |
| Princeton | 1,736 | 267 | 63 | 4 | 1,402 |
| Mia | 561 | 22 | 10 | 5 | 524 |
| **Total** | **18,039** | **6,446** | **337** | **89** | **11,167** |

*Source: [A] `by_museum_checked`, `by_label_checked`; per-museum cells counted from `works-checked.csv` [G]. Not rates (see Methods).* Of the 337 Has a gap works, 133 have no owner for any of the 13 years and 204 have an owner named for at least one year; of the 89 seizure labels, 88 quote a seizure word and 1 is marked "check wording".[A]

`label_how` breakdown: 16,779 rule and AI agree; 861 third reading sided with the AI; 303 sided with the rule parser; 18 disagreed with both (Can't tell); 9 agreed on a gap with no common gap year; 69 were changed after a second careful AI review (not a person), each naming its corrections file.[G]

## Technical validation

**File integrity.** All seven SHA-256 sums in `SHA256SUMS.txt` matched the files on 19 Dec 2026 (`shasum -a 256 -c`). Row counts in `manifest.json` matched my own counts for every file, and `work_id` is unique across all 72,352 rows.[G]

**Reader agreement.** On 60 held-out works (20 each from AIC, CMA and NGA, not used to tune anything) the two readers gave the same label on 56 (93.3%, Cohen's κ 0.821). Where either reader gave a definite label (not Can't tell), they agreed on 12 of 16.[H] Across all 90 held-out works, including an earlier round, they agreed on 86 (95.6%).[I] The third reading was run 4 times in the held-out sets.[I][F] The rules were built on AIC, CMA and NGA text; on the other three museums' 300-work samples, agreement was Rijksmuseum 227/300 (75.7%, κ 0.51), Princeton 253/300 (84.3%, κ 0.505) and Mia 281/300 (93.7%, κ 0.542).[J]

**Answer key.** The final label was compared with an AI and rules answer key: a blind model reading of the label rules and the text only, plus my own review of every disagreement. **It is not a human expert key.** 60 works, 20 per museum (AIC, CMA, NGA), seeded and stratified by label, with Has a gap over-sampled. 58 of 60 agreed (96.7%, 95% range 88.6–99.1%), so this is closer to a floor than a population rate. By label: Has a gap 14/16, Fully documented 17/17, Seizure 8/8, Can't tell 19/19. Where both said Has a gap, the gap years were identical in 13 of 13.[K] Both wrong gap labels come from one known rule-parser error: it can drop the seller in "purchased by X from Y".[F]

**Name matches.** In the released files, 1,564 checked works have at least one name that matches a public list (`name_check_count` > 0).[G] (`stats.json` gives 3,111 works with a match; it counts differently, and the release is the number to use.[L]) An AI review (not a person) of random matches found 37/40 right with Rothschild names left out, 39/40 with them included, and 20/20 for spelling-variant matches.[L]

**Museums' own lists.** Of 463 in-scope works on Cleveland's Nazi-era research list, 20 (4.3%, 2.8–6.6%) show a gap or seizure mention, versus 13 of 290 random unlisted works.[M] For Princeton's two lists, 14 of 547 comparable listed works (2.6%, 1.5–4.2%) versus 5 of 261 unlisted (1.9%, 0.8–4.4%); the difference, −2.1 to +2.7 points, includes zero.[N] Listed works have already been researched, so the lists and this dataset measure different things.

**Sample rates.** Percent of each random sample, with Wilson 95% ranges.[D]

| Museum | n | Fully documented | Has a gap | of which an owner is named in other years | Seizure mention | Can't tell |
| --- | ---: | --- | --- | --- | --- | --- |
| AIC | 450 | 15.3 (12.3–19.0) | 11.3 (8.7–14.6) | 0.2 (0–1.2) | 0.7 (0.2–1.9) | 72.7 (68.4–76.6) |
| CMA | 300 | 5.3 (3.3–8.5) | 4.3 (2.5–7.3) | 1.0 (0.3–2.9) | 0.3 (0.1–1.9) | 90.0 (86.1–92.9) |
| NGA | 300 | 14.7 (11.1–19.1) | 2.7 (1.4–5.2) | 0 (0–1.3) | 0 (0–1.3) | 82.7 (78.0–86.5) |
| Rijksmuseum | 300 | 35.7 (30.5–41.2) | 2.0 (0.9–4.3) | 0.7 (0.2–2.4) | 0 (0–1.3) | 62.3 (56.7–67.6) |
| Princeton | 300 | 13.0 (9.7–17.3) | 2.0 (0.9–4.3) | 0.3 (0.1–1.9) | 0 (0–1.3) | 85.0 (80.5–88.6) |
| Mia | 300 | 4.0 (2.3–6.9) | 2.3 (1.1–4.7) | 0 (0–1.3) | 0 (0–1.3) | 93.7 (90.3–95.9) |

Can't tell shares differ a lot by museum, so raw gap rates are not a ranking of museums.

## Usage notes

- **Do not read checked-set counts as rates.** Use the random-sample table.
- **A gap is not proof of wrongdoing.** It means the published text names no owner for those years; the museum's files may say more. In the random samples, 84 of 91 gaps have no owner for any of the 13 years, which usually means the record starts after the war.[D]
- **`rule_only_unverified` labels are guesses**, not results. The codebook notes the rule parser over-counts gaps by about two to one on unchecked works.[F]
- **The dataset never says "looted" or "stolen" in its own voice.** Seizure labels carry the museum's own sentence.
- **Name matches are not findings** about any person or work.
- **Licences of the source records**, as they appear in the `license` column:[G]
  - CC0: 61,794 records (all AIC, NGA, Rijksmuseum and Mia records, and 11,190 CMA records);
  - "Copyrighted": 1,149 CMA records (as marked in Cleveland's open data);
  - "Museum open data (terms not stated in the API docs; see SOURCES.md)": all 9,409 Princeton records. Princeton's API docs state no licence; its reuse terms are being confirmed with the museum.[F]
- **Licence of this dataset's own work.** Labels, events, year tables and codebook: CC BY 4.0. Please credit the museums. NGA asks for citation, no use of its logo and no suggestion that it endorses your work.[F]
- **NGA links** follow `https://www.nga.gov/artworks/<id>` and were not opened by code (the site blocks automated requests).[F]

## Code availability

Code and data: https://github.com/Vedu-2011/missing-years-research. The release files are rebuilt with `python3 scripts/build-dataset.py`; the codebook says the same input always gives the same bytes.[F] I did not rerun the build for this note. The poster numbers are built by `docs/chapter/tools/poster.cjs`.

## How to cite

Vedhanth. (2026). *Missing Years dataset, version 1.0* [Data set]. Built from the open data of the Art Institute of Chicago, the Cleveland Museum of Art, the National Gallery of Art, the Rijksmuseum, the Princeton University Art Museum and the Minneapolis Institute of Art. https://github.com/Vedu-2011/missing-years-research

Please also cite the museums' open data and, for Chicago event structure, Mariani (2023).[R3]

## Author contributions and tools

I designed the method, wrote the rules and reviewed every disagreement in the answer key. Code was written with Claude Code (Anthropic); the AI reader is Claude (Sonnet) through `claude -p`.[O] Disagreements between the two readers elsewhere were settled by the third AI reading, and 69 labels were changed after a second AI review, not by a person. I am not a provenance expert, and there is no human expert answer key yet. I would welcome one.

## References

- [R1] *Washington Conference Principles on Nazi-Confiscated Art*, 1998. US Department of State. https://www.state.gov/washington-conference-principles-on-nazi-confiscated-art
- [R2] American Association of Museums, *Guidelines Concerning the Unlawful Appropriation of Objects During the Nazi Era*, 1999, amended 2001. https://wipo.int/tk/en/databases/creative_heritage/docs/aam_guidelines.pdf
- [R3] Mariani, F. (2023). *Structured Provenance Events Dataset from the Art Institute of Chicago*. Zenodo. https://doi.org/10.5281/zenodo.15655528 (CC BY 4.0)

## Where each number comes from

- [A] `public/data/manifest.json`: `works_all`, `works_checked`, `by_museum_all`, `by_museum_checked`, `by_label_checked`, `by_gap_kind_checked`, `by_seizure_check_checked`, `event_rows`, `timeline_rows`, `reader_version`, `built`, `museum_data_pulled`
- [B] `data/live/meta.json` → `sources[]` (URLs, `fetched_at`)
- [C] `data/live/stats.json` → `scope[]` (`with_provenance`, `in_scope`, `text_mentions_1933_45_year`), `validation.spend_usd`
- [D] `data/live/stats.json` → `museums[].sample` and `museums[].other_1500_1945`
- [E] `data/live/stats.json` → `prior_work`
- [F] `public/data/CODEBOOK.md` and `docs/PAPER.md` (method, rules, known error, licences, rebuild command)
- [G] My own count of the files in `public/data/` on 19 Dec 2026 with Python's `csv` module (era, label_status, licence, label × museum, label_how, held_whole_window, event and timeline breakdowns) and `shasum -a 256 -c SHA256SUMS.txt`
- [H] `data/live/stats.json` → `method`
- [I] `data/live/stats.json` → `validation.heldout_all`, `validation.third_pass_run`
- [J] `data/live/stats.json` → `museum_agreement`
- [K] `data/live/stats.json` → `validation.answer_key`
- [L] `data/live/stats.json` → `validation.names` (the `hand_check` field is an AI review, not a person, despite its name)
- [M] `data/live/stats.json` → `cma_flags`
- [N] `data/live/stats.json` → `own_lists[puam].compare`
- [O] `docs/story/DEVPOST.filled.md` → "Built with"
