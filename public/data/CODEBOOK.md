# Missing Years dataset, version 1.0

Built 2026-12-19 from museum data pulled 2026-12-17. 72,352 works in scope, 18,039 with a checked label.

A gap in a museum's ownership history is not proof of wrongdoing. A label here is a reading of the museum's own words, not a finding about the work.

## Files

- `works-all.csv.gz`: One row per work, all 72,352 works in scope. Gzip CSV, UTF-8, one header row.
- `works-checked.csv`: Same columns as works-all.csv.gz, only the works with a checked label (label_status ai_checked). Plain CSV.
- `events.csv`: Every ownership event the readers found, for the checked works, one row per event per reader.
- `timeline.csv`: The year-by-year table from 1933 to 1945: one row per work, reader and year.
- `works-checked.json.gz`: Gzip JSON {version, works:[...]}. One object per checked work: the works-checked.csv fields, plus name_checks (list, name, type, sentence, url) and paths {rule, ai, ai_third_pass?}, each with label, events (as in events.csv) and timeline (year to {status, owner}).

## Fields

### works-all.csv.gz

One row per work, all 72,352 works in scope. Gzip CSV, UTF-8, one header row.

| Field | Type | Allowed values | Meaning | Made by |
|---|---|---|---|---|
| work_id | text | e.g. aic-100226 | Museum code in lower case, a dash, and the museum's own object id. Unique. | Built from the museum's open data. |
| museum | text | AIC \| CMA \| NGA \| RIJKS \| PUAM \| MIA | Which museum published the record. RIJKS is the Rijksmuseum, PUAM the Princeton University Art Museum, MIA the Minneapolis Institute of Art. PUAM and MIA were added last: until their sample is read their works have no label and no rule guess (label_status not_checked). | Open-data source. |
| object_id | text | the museum's own id | The id the museum uses for the work in its open data. | Open-data source. |
| title | text | free text | Title as the museum gives it. Can be empty. | Copied from the museum. |
| artist | text | free text | Artist as the museum gives it. Can be empty. | Copied from the museum. |
| date_made | text | free text | The date text the museum shows, e.g. "c. 1876". | Copied from the museum. |
| made_year | integer | a year | Latest known creation year (end of the museum's date range). Used for era, and so that a work cannot have an owner before it was made. | Computed from the museum's date fields. |
| era | text | before 1500 \| 1500-1799 \| 1800-1899 \| 1900-1945 \| unknown | Period that made_year falls in. Headline numbers use only the three periods from 1500 on. | Computed from made_year. |
| museum_url | URL | https://... | The museum's own page for the work. NGA links follow https://www.nga.gov/artworks/<id>. I could not open NGA pages by code (the site blocks automated requests), so NGA links were not checked. | Built from the museum's id. |
| license | text | CC0 | License of the museum's open data for the record. | Museum's open-data terms. |
| label_status | text | ai_checked \| rule_only_unverified \| not_checked | ai_checked: two readers (a rule parser and an AI model) agreed, or a third AI pass settled it. rule_only_unverified: only the free rule parser has read it; its guess is in rule_path_label and is not a result. not_checked: no reader has read it (Princeton and Mia works until their sample is read); there is no guess. | Set by the pipeline. |
| label | text | Fully documented \| Has a gap \| Mentions seizure or forced sale \| Can't tell \| (empty) | The result. Empty unless label_status is ai_checked. Has a gap means no owner is on record for at least one year from 1933 to 1945; it is not proof of anything. See gap_kind for the two kinds of gap. Mentions seizure or forced sale: see seizure_check for whether a museum sentence outside [brackets] has one of the seizure words. | Fixed timeline rules applied to the events (see events.csv). |
| label_how | text | rule and AI agree \| third pass agrees with rule path \| third pass agrees with AI path \| paths disagree and third pass agrees with neither \| agreed on gap but no common gap year | How two readers' answers became one label. When they disagree, a third AI pass with a different prompt can side with one of them. If it sides with neither, the label is Can't tell. | Set by the pipeline. |
| gap_years | integers joined by ; | e.g. 1936;1937;1938 | Years from 1933 to 1945 with no owner on record. Only filled for Has a gap. | Timeline code. |
| gap_kind | text | whole_window \| between_owners \| (empty) | Only for label Has a gap. whole_window: no owner is recorded for any of the 13 years 1933-1945 (usually the museum's record starts after 1945). between_owners: at least one year has a named owner and at least one does not. | Computed from gap_years by code (13 years = whole_window). |
| seizure_word_in_quote | true \| false \| (empty) | any | Only filled when there is a quote. true: the quoted sentence, outside [square brackets], has one of the word stems the rules count: seiz, confiscat, forced, duress, expropriat, aryani, requisition, plunder, loot, stolen, stole or theft ("Nazi" or "Gestapo" alone are not on the list). false: it does not, or the word is only inside a bracket note (for example "In possession of the Nazis"); treat those with care. A quote can be replaced by another museum sentence that does qualify, see seizure_check. | Computed by code on the quote. |
| seizure_check | text | quoted \| check_wording \| (empty) | Only for label Mentions seizure or forced sale. quoted: a sentence of the museum's text, outside [square brackets], has one of the seizure words (the sentence is in quote). check_wording: the AI marked it, but no such sentence exists, so the site lists it apart and does not count it. | Computed by code on the museum's text. |
| quote | text | a sentence | The exact sentence from the museum's text that supports a seizure label or shows where the chain stops. Always found word for word in the museum's own text. Empty when none is needed. | Copied from the museum's text; checked word for word by code. |
| rule_path_label | text | Fully documented \| Has a gap \| Mentions seizure or forced sale \| Can't tell \| (empty when not checked) | What the rule parser alone concluded. For rule_only_unverified works this is a guess and over-counts gaps (about two to one). | Rule parser plus timeline code. |
| ai_path_label | text | Fully documented \| Has a gap \| Mentions seizure or forced sale \| Can't tell \| (empty) | What the AI model's events concluded, for checked works. | AI events plus timeline code. |
| held_whole_window | true \| false | any | true: the museum's own text shows one holder for the whole of 1933 to 1945 (usually the museum itself or one family). A gap is not possible, so these are left out of the sample estimates. | Computed from the rule-path events. |
| name_check_count | integer \| (empty) | any | Checked works only. Names in the provenance text that match a name on a public list (ERR Project owner list, 1946 ALIU Red Flag Names). A match means the name is on a list, not that the work was taken. Weak matches (one initial plus surname) are not counted. | Matching code, described in the method paper. |
| name_check_lists | text joined by \| | any | Checked works only. Which lists the matches came from. | Matching code. |
| look_closer | true \| false \| (empty) | any | Checked works only. true when the label is Has a gap and the text also has a non-weak name match. The count is in manifest.json. It means a person should read it, not that anything happened. | Computed by code. |

### works-checked.csv

Same columns as works-all.csv.gz, only the works with a checked label (label_status ai_checked). Plain CSV.

| Field | Type | Allowed values | Meaning | Made by |
|---|---|---|---|---|
| work_id | text | e.g. aic-100226 | Museum code in lower case, a dash, and the museum's own object id. Unique. | Built from the museum's open data. |
| museum | text | AIC \| CMA \| NGA \| RIJKS \| PUAM \| MIA | Which museum published the record. RIJKS is the Rijksmuseum, PUAM the Princeton University Art Museum, MIA the Minneapolis Institute of Art. PUAM and MIA were added last: until their sample is read their works have no label and no rule guess (label_status not_checked). | Open-data source. |
| object_id | text | the museum's own id | The id the museum uses for the work in its open data. | Open-data source. |
| title | text | free text | Title as the museum gives it. Can be empty. | Copied from the museum. |
| artist | text | free text | Artist as the museum gives it. Can be empty. | Copied from the museum. |
| date_made | text | free text | The date text the museum shows, e.g. "c. 1876". | Copied from the museum. |
| made_year | integer | a year | Latest known creation year (end of the museum's date range). Used for era, and so that a work cannot have an owner before it was made. | Computed from the museum's date fields. |
| era | text | before 1500 \| 1500-1799 \| 1800-1899 \| 1900-1945 \| unknown | Period that made_year falls in. Headline numbers use only the three periods from 1500 on. | Computed from made_year. |
| museum_url | URL | https://... | The museum's own page for the work. NGA links follow https://www.nga.gov/artworks/<id>. I could not open NGA pages by code (the site blocks automated requests), so NGA links were not checked. | Built from the museum's id. |
| license | text | CC0 | License of the museum's open data for the record. | Museum's open-data terms. |
| label_status | text | ai_checked \| rule_only_unverified \| not_checked | ai_checked: two readers (a rule parser and an AI model) agreed, or a third AI pass settled it. rule_only_unverified: only the free rule parser has read it; its guess is in rule_path_label and is not a result. not_checked: no reader has read it (Princeton and Mia works until their sample is read); there is no guess. | Set by the pipeline. |
| label | text | Fully documented \| Has a gap \| Mentions seizure or forced sale \| Can't tell \| (empty) | The result. Empty unless label_status is ai_checked. Has a gap means no owner is on record for at least one year from 1933 to 1945; it is not proof of anything. See gap_kind for the two kinds of gap. Mentions seizure or forced sale: see seizure_check for whether a museum sentence outside [brackets] has one of the seizure words. | Fixed timeline rules applied to the events (see events.csv). |
| label_how | text | rule and AI agree \| third pass agrees with rule path \| third pass agrees with AI path \| paths disagree and third pass agrees with neither \| agreed on gap but no common gap year | How two readers' answers became one label. When they disagree, a third AI pass with a different prompt can side with one of them. If it sides with neither, the label is Can't tell. | Set by the pipeline. |
| gap_years | integers joined by ; | e.g. 1936;1937;1938 | Years from 1933 to 1945 with no owner on record. Only filled for Has a gap. | Timeline code. |
| gap_kind | text | whole_window \| between_owners \| (empty) | Only for label Has a gap. whole_window: no owner is recorded for any of the 13 years 1933-1945 (usually the museum's record starts after 1945). between_owners: at least one year has a named owner and at least one does not. | Computed from gap_years by code (13 years = whole_window). |
| seizure_word_in_quote | true \| false \| (empty) | any | Only filled when there is a quote. true: the quoted sentence, outside [square brackets], has one of the word stems the rules count: seiz, confiscat, forced, duress, expropriat, aryani, requisition, plunder, loot, stolen, stole or theft ("Nazi" or "Gestapo" alone are not on the list). false: it does not, or the word is only inside a bracket note (for example "In possession of the Nazis"); treat those with care. A quote can be replaced by another museum sentence that does qualify, see seizure_check. | Computed by code on the quote. |
| seizure_check | text | quoted \| check_wording \| (empty) | Only for label Mentions seizure or forced sale. quoted: a sentence of the museum's text, outside [square brackets], has one of the seizure words (the sentence is in quote). check_wording: the AI marked it, but no such sentence exists, so the site lists it apart and does not count it. | Computed by code on the museum's text. |
| quote | text | a sentence | The exact sentence from the museum's text that supports a seizure label or shows where the chain stops. Always found word for word in the museum's own text. Empty when none is needed. | Copied from the museum's text; checked word for word by code. |
| rule_path_label | text | Fully documented \| Has a gap \| Mentions seizure or forced sale \| Can't tell \| (empty when not checked) | What the rule parser alone concluded. For rule_only_unverified works this is a guess and over-counts gaps (about two to one). | Rule parser plus timeline code. |
| ai_path_label | text | Fully documented \| Has a gap \| Mentions seizure or forced sale \| Can't tell \| (empty) | What the AI model's events concluded, for checked works. | AI events plus timeline code. |
| held_whole_window | true \| false | any | true: the museum's own text shows one holder for the whole of 1933 to 1945 (usually the museum itself or one family). A gap is not possible, so these are left out of the sample estimates. | Computed from the rule-path events. |
| name_check_count | integer \| (empty) | any | Checked works only. Names in the provenance text that match a name on a public list (ERR Project owner list, 1946 ALIU Red Flag Names). A match means the name is on a list, not that the work was taken. Weak matches (one initial plus surname) are not counted. | Matching code, described in the method paper. |
| name_check_lists | text joined by \| | any | Checked works only. Which lists the matches came from. | Matching code. |
| look_closer | true \| false \| (empty) | any | Checked works only. true when the label is Has a gap and the text also has a non-weak name match. The count is in manifest.json. It means a person should read it, not that anything happened. | Computed by code. |

### events.csv

Every ownership event the readers found, for the checked works, one row per event per reader.

| Field | Type | Allowed values | Meaning | Made by |
|---|---|---|---|---|
| work_id | text | any | Joins to works-all.csv.gz and works-checked.csv. | Same id. |
| path | text | rule \| ai \| ai_third_pass | Which reader produced the event. rule: the free rule parser. ai: the AI model's first pass (prompt A). ai_third_pass: a second prompt (B), run only when the first two readers disagreed. | Pipeline. |
| seq | integer | 1, 2, 3 ... | Order the event has in the museum's text. | Reading order. |
| owner | text | free text | Person, family, dealer, auction house or institution. UNKNOWN means the museum's own text says the owner or whereabouts is not known for that stretch. The rule parser sometimes keeps a clause fragment as an owner (for example "Possibly"); those rows are real parser output, not cleaned. | Reader. |
| place | text | free text | Place named with the owner, if any. | Reader. |
| from_year | integer \| (empty) | any | Year this owner got the work, as the text dates it. | Reader. |
| from_qualifier | text | exact \| by \| circa \| before \| after \| unknown | How firm the date is: exact (1937), by (by 1937), circa (c. 1937), before, after, or unknown (no date). | Reader. |
| to_year | integer \| (empty) | any | Year this owner stopped holding it, only when the text itself gives an end. | Reader. |
| to_qualifier | text | exact \| by \| circa \| before \| after \| unknown | Same as from_qualifier, for the end. | Reader. |
| method | text | sale \| gift \| bequest \| inheritance \| seizure \| forced_sale \| restitution \| loan \| unknown | How the work changed hands. seizure and forced_sale count only when the text itself uses a word such as confiscated or forced sale. | Reader. |
| source_sentence | text | a sentence | The clause of the museum's text this event comes from. For the AI paths it is guaranteed to be found word for word in the text, or the event was dropped. | Copied from the text. |

### timeline.csv

The year-by-year table from 1933 to 1945: one row per work, reader and year.

| Field | Type | Allowed values | Meaning | Made by |
|---|---|---|---|---|
| work_id | text | any | Joins to the other files. | Same id. |
| path | text | rule \| ai \| ai_third_pass | Which reader's events built the row. | Pipeline. |
| year | integer | 1933 to 1945 | One row per year; only years on or after made_year appear. | Timeline code. |
| status | text | owned \| unclear \| no_record | owned: an owner is certainly on record that year. unclear: a named owner may have held it but the dates are too vague to say. no_record: nobody is on record that year (a gap). | Timeline code, fixed rules (method paper, section 4). |
| owner | text | free text \| (empty) | The owner on record, when status is owned. | Timeline code. |

### works-checked.json.gz

Gzip JSON {version, works:[...]}. One object per checked work: the works-checked.csv fields, plus name_checks (list, name, type, sentence, url) and paths {rule, ai, ai_third_pass?}, each with label, events (as in events.csv) and timeline (year to {status, owner}).

## How it was made

1. Ownership text: each museum's own open data (provenance field), European works made before 1946 that have a published text.
2. Events: a rule parser and an AI model (Claude) each list who held the work, the dates, how it changed hands and the exact sentence. AI events whose sentence is not found word for word in the museum's text are dropped.
3. Timeline and label: plain code with fixed rules turns the events into a year table for 1933 to 1945 and one of four labels. The AI never labels.
4. A label counts as checked only when the rule path and the AI path agree, or a third AI pass (different prompt) sides with one of them.
5. Full method, error rates and limits: the method paper on the site (/method, /paper.pdf).

## License and credit

- The museum text, titles and artist names come from CC0 open data: Art Institute of Chicago (https://www.artic.edu/open-access), Cleveland Museum of Art (https://github.com/ClevelandMuseumArt/openaccess), National Gallery of Art (https://github.com/NationalGalleryOfArt/opendata), Rijksmuseum (https://data.rijksmuseum.nl/policy/, CC0), Minneapolis Institute of Art (https://github.com/artsmia/collection, CC0). Princeton University Art Museum (https://github.com/Princeton-University-Art-Museum/puam-api-docs) states no license in its API docs; its records are used as those docs invite for data projects, and its reuse terms are being confirmed with the museum. Please credit the museums. NGA asks for citation, no use of its logo, and no suggestion that it endorses your work. Its data is provided as is.
- The labels, events, timelines and codebook are released under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/): reuse freely, credit the project (see How to cite). 
- Name checks use two public lists: the ERR Project owner list (Claims Conference and USHMM, https://errproject.org/jeudepaume/) and the 1946 OSS Art Looting Investigation Unit red flag names (OSS ALIU 1946 Red Flag Names, via the lootedart.com reprint, here the copy at https://www.openartdata.org/p/red-flag-names-from-art-looting.html, CC BY; NARA holds the original). Being on a list is not proof about a person or a work.
- Prior work: Mariani, F. (2023). Structured Provenance Events Dataset from the Art Institute of Chicago, Zenodo, https://doi.org/10.5281/zenodo.15655528 (CC BY 4.0). Not copied into this dataset.

## How to cite

Vedhanth. (2026). Missing Years dataset, version 1.0 [Data set]. Built from the open data of the Art Institute of Chicago, the Cleveland Museum of Art, the National Gallery of Art, the Rijksmuseum, the Princeton University Art Museum and the Minneapolis Institute of Art. Code and data: https://github.com/Vedu-2011/missing-years-research

## Checksums

SHA256SUMS.txt lists a SHA-256 for every file; manifest.json has the same plus row counts. The files are rebuilt from the data by `python3 scripts/build-dataset.py` and the same data always gives the same bytes.
