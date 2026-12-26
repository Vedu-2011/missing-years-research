# Missing Years: reading museum ownership histories for 1933–1945 gaps

*Method and validation. Version 1.0, 2026-12-19.*

## 1. Question

Between 1933 and 1945, many European artworks were taken from their owners, sold under pressure or lost track of. Museums now publish the ownership history of each work, called its provenance. **Which European works in the large open collections I read have years between 1933 and 1945 with no published record of who owned them?**

This is a reading question, not an accusation. A gap means a record has not been published. It does not mean a work was looted, and many gaps are just lost paperwork. The point of the list is to tell a provenance researcher where to look first.

## 2. Data

I used the open data of six museums: Art Institute of Chicago, Cleveland Museum of Art, National Gallery of Art, Rijksmuseum, Princeton University Art Museum, Minneapolis Institute of Art. All but Princeton publish their records as CC0; the Princeton University Art Museum states no licence in its API documentation, so I used its records as those docs invite for data projects, and its reuse terms are being confirmed with the museum. I pulled them on 2026-12-17. No scraping and no other sources feed the labels.

*How many works are in scope. In scope means a European work made before 1946 with a published provenance text.*

| Museum | Works with a provenance text | Dated before 1946 | In scope |
| --- | --- | --- | --- |
| Art Institute of Chicago | 35,856 | 25,151 | 9,100 |
| Cleveland Museum of Art | 31,447 | 25,982 | 12,339 |
| National Gallery of Art | 82,085 | 46,609 | 32,123 |
| Rijksmuseum | 3,251 | 3,226 | 1,509 |
| Princeton University Art Museum | 43,475 | 20,783 | 9,409 |
| Minneapolis Institute of Art | 13,670 | 8,899 | 7,872 |
| All six | 209,784 | 130,650 | 72,352 |

72,352 works are in the dataset. Of those, 18,039 have a label that the two readers agreed on, or that a third pass settled (below). The rest have no verified label yet, and the dataset says so in the `label_status` field.

## 3. Extraction

Two readers turn the museum's provenance text into a list of events. An event is one owner, when they got the work, when they gave it up, and how it changed hands (sale, gift, bequest, inheritance, seizure, forced sale, restitution, loan or unknown).

- **A rule parser.** Plain code that splits the text into owners and dates by punctuation and keywords. It costs nothing and is fully repeatable.
- **An AI model.** Claude reads the same text with a fixed prompt and returns the same kind of events. For every event it must copy the sentence it used. If that sentence is not found word for word in the museum's text, the event is thrown out. A label can therefore never rest on a sentence the museum did not write.

Dates inside brackets such as "(died 1925)" or in citations such as "exh. cat. (Paris, 1956)" are not ownership dates. Footnote text at the end of National Gallery records is cut off before either reader sees it.

## 4. Timeline rules

The AI never labels a work. Both readers hand their events to the same plain code, which builds a year-by-year table for 1933 to 1945. The only place a vague date turns into numbers is this table of year ranges:

*How a date word becomes a range of years for when an owner started holding the work.*

| Text says | Range of possible years |
| --- | --- |
| 1938 (exact) | 1938 only |
| about 1936 (circa) | 1934 to 1938 (two years either side) |
| by 1938 | any year up to 1938 |
| before 1938 | any year up to 1937 |
| after 1938 | 1938 or later |
| no date, or "the 1930s" | any year (unknown) |

The end of an owner's time is read the same way. If the text gives no end, the owner is assumed to hold the work until the next owner's start. For each year the code then decides:

- **Owned.** One named owner is certain for that year.
- **Unclear.** A named owner is possible but not certain, for example because of "by 1938" or "circa".
- **No record.** No owner is possible, or the text itself says the owner is unknown for that stretch. An "unknown" in the text beats a named owner.

A first owner with no start date counts as holding the work from the year it was made only when the text says that owner is the artist or the commissioner. Any other first owner keeps an unknown start, because the text does not say they had it in 1933. The year of a transfer counts for both owners. Years before the work was made are not checked.

## 5. Labels

The first rule that matches wins:

- **Mentions seizure or forced sale.** An event is marked as a seizure or forced sale, its start could fall in 1933–1945, and a sentence of the museum's own text contains one of these word stems: seiz (seized, seizure), confiscat (confiscated), forced (forced sale), duress, expropriat, aryani (Aryanization), requisition, plunder, loot, stolen, stole or theft. The sentence must be outside square brackets: text in [ ] is a citation or note, so a word there does not count. The code, not the AI, checks the word, and the site quotes the sentence. A work the AI marked but whose text has no such sentence is shown apart as "Mentions seizure — check wording" and is not counted. The word list is the same one the code uses; "Nazi" or "Gestapo" alone are not on it. The site never says looted or stolen in its own voice.
- **Has a gap.** At least one year from 1933 to 1945 is No record. The label lists those years, and code splits it in two: **no owner recorded for all of 1933–45** (all 13 years are No record, which usually means the museum's record starts after 1945) and **a gap between named owners** (some years have an owner, some do not).
- **Can't tell.** Some year is Unclear, the text has no dated events, or the work was made after 1945.
- **Fully documented.** Every checked year has a named owner.

A separate flag, held whole window, marks works whose every owner for 1933–1945 is the museum itself. These are trivially documented, so the headline rates leave them out and count only works that were privately held at the time.

A label counts as checked when the rule parser and the AI give the same label. If they differ, a third AI pass with a different prompt is run (4 times in the held-out sets). If it matches one side, that label is used, otherwise the work is Can't tell. The rules were written down before the first AI run and frozen before the held-out run. Two later changes are listed under Limits.

## 6. Validation

**Agreement between the two readers.** On 60 random held-out works that I had not used to tune anything, the rule parser and the AI gave the same label on 56 (93.3%, Cohen's kappa 0.821). Across all 90 held-out works it is 86 of 90 (95.6%). Most works are Can't tell, which both readers agree on easily, so read the percentage with care. On the 16 works where at least one reader gave a definite label, they agreed on 12 (75%).

**Answer key.** Agreement between two readers can hide a shared mistake, so I also compared the final label with a separate reading. AI+rules answer key: blind Opus labeller reading LABEL-RULES.md + text only, plus my own adjudication of every disagreement. NOT a human expert key. I drew 60 works, 20 per museum, seeded, stratified by PRODUCT label (Has a gap 5, seizure 4, Fully documented 5, Can't tell 6; NGA has no seizure works), excluding round-1 dev/held-out works and museum-held-whole-window works. Because Has-a-gap works are over-sampled (they are the weakest label), overall accuracy here is a floor-ish estimate, not a population rate.

*The final label against the answer key: 58 of 60 agree (96.7%, Wilson 95% range 88.6–99.1%).*

| Label the product gave | Works drawn | Key agrees |
| --- | --- | --- |
| Has a gap | 16 | 14 |
| Fully documented | 17 | 17 |
| Mentions seizure or forced sale | 8 | 8 |
| Can't tell | 19 | 19 |

By museum the key agrees on AIC 20 of 20, CMA 19 of 20, NGA 19 of 20. Where the label was Has a gap and the key agreed, the list of gap years was identical in 13 of 13 works. This is not a human expert key. It is a blind model reading plus my own adjudication, so it can share blind spots with the pipeline. Because Has a gap works were over-sampled, 58 of 60 is closer to a floor than to a population rate.

**Known error.** The rule parser can drop the seller in a sentence like "purchased by X from Y", which leaves a hole that is not in the text. This is the cause of the 2 false Has a gap labels in the 16 the key checked. I did not tune the rules after the run to remove it.

**Sample rates.** To say how common gaps are, I labelled a random sample of works made 1500–1945 that were not held by the museum through the whole window, and give the range the true rate probably lies in.

*Every work in each random sample, counted once, so each row adds to 100% (rounding aside). Share of privately held 1500–1945 works with each label (95% range).*

| Museum | Sample size | Fully documented | No owner recorded for all of 1933–45 | Gap between named owners | Seizure mention (museum sentence) | Seizure mark, check wording | Too vague to tell |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Art Institute of Chicago | 450 of 5,797 | 15.3% (likely range 12.3–19%) | 11.1% (likely range 8.5–14.4%) | 0.2% (likely range 0–1.2%) | 0.7% (likely range 0.2–1.9%) | 0% (likely range 0–0.8%) | 72.7% (likely range 68.4–76.6%) |
| Cleveland Museum of Art | 300 of 9,295 | 5.3% (likely range 3.3–8.5%) | 3.3% (likely range 1.8–6%) | 1% (likely range 0.3–2.9%) | 0.3% (likely range 0.1–1.9%) | 0% (likely range 0–1.3%) | 90% (likely range 86.1–92.9%) |
| National Gallery of Art | 300 of 30,402 | 14.7% (likely range 11.1–19.1%) | 2.7% (likely range 1.4–5.2%) | 0% (likely range 0–1.3%) | 0% (likely range 0–1.3%) | 0% (likely range 0–1.3%) | 82.7% (likely range 78–86.5%) |
| Rijksmuseum | 300 of 1,074 | 35.7% (likely range 30.5–41.2%) | 1.3% (likely range 0.5–3.4%) | 0.7% (likely range 0.2–2.4%) | 0% (likely range 0–1.3%) | 0% (likely range 0–1.3%) | 62.3% (likely range 56.7–67.6%) |
| Princeton University Art Museum | 300 of 3,962 | 13% (likely range 9.7–17.3%) | 1.7% (likely range 0.7–3.8%) | 0.3% (likely range 0.1–1.9%) | 0% (likely range 0–1.3%) | 0% (likely range 0–1.3%) | 85% (likely range 80.5–88.6%) |
| Minneapolis Institute of Art | 300 of 4,220 | 4% (likely range 2.3–6.9%) | 2.3% (likely range 1.1–4.7%) | 0% (likely range 0–1.3%) | 0% (likely range 0–1.3%) | 0% (likely range 0–1.3%) | 93.7% (likely range 90.3–95.9%) |

**Gap rate among works that can be decided.** Museums differ a lot in how many texts are too vague to read (Art Institute of Chicago 72.7%, Cleveland Museum of Art 90%, National Gallery of Art 82.7%, Rijksmuseum 62.3%, Princeton University Art Museum 85%, Minneapolis Institute of Art 93.7%), so the rates above are not comparable across museums. Leaving out the Can't tell works, the share with a gap is: Art Institute of Chicago 51 of 123 (41.5% (likely range 33.1–50.3%)); Cleveland Museum of Art 13 of 30 (43.3% (likely range 27.4–60.8%)); National Gallery of Art 8 of 52 (15.4% (likely range 8–27.5%)); Rijksmuseum 6 of 113 (5.3% (likely range 2.5–11.1%)); Princeton University Art Museum 6 of 45 (13.3% (likely range 6.3–26.2%)); Minneapolis Institute of Art 7 of 19 (36.8% (likely range 19.1–59%)). Even this is not a ranking: the decidable works are the ones with clearer text, which may differ from the rest.

**Compared with a museum's own flag.** The Cleveland Museum marks 463 works in this data as part of its Nazi-era research. I checked 463 of them: 20 (4.3%, likely range 2.8–6.6%) show a gap or a seizure mention. Among 290 random works that are not flagged, 13 do. The two rates are the same within error, so the flag does not pick out more gaps in the text than random works do. That is expected: a flag means the museum researched the work, not that its text has a gap. Princeton University Art Museum's own list (Princeton's two Nazi-era lists (the museum's own package names)) covers 689 works in this data. I checked 689 of them with AI. 547 of those are made 1500–1945 and not held by the museum all through 1933–45, the same kind of work as my random sample. Of those 547, 14 show a gap or a seizure mention (2.6%, likely range 1.5–4.2%), 513 can't be told, and 20 are fully documented. In my random sample, the works not on the list had a gap or a seizure mention in 5 of 261 (1.9%, likely range 0.8–4.4%). The difference is −2.1 to +2.7 percentage points, a range that includes zero, so I cannot tell the two apart. **Reader agreement on the newer museums** (rule parser vs AI, Art Institute of Chicago, Cleveland Museum of Art and National Gallery of Art 93.3%): Rijksmuseum: 227 of 300 (75.7%), and a second check (a careful AI review, not a person) corrected 11 labels (I am not a provenance expert); Princeton University Art Museum: 253 of 300 (84.3%), and a second check (a careful AI review, not a person) corrected 3 labels (I am not a provenance expert); Minneapolis Institute of Art: 281 of 300 (93.7%). **Word scan.** A code scan of every Princeton and Mia text for a seizure word outside square brackets found 3 works the AI reader had missed; they are counted on their own and marked in the seizure list. The other museums' flags: AIC, no public per-object Nazi-era list or field found; NGA, not retrieved: nga.gov pages answer automated requests with a Cloudflare challenge (HTTP 403). I did not bypass it.; NEPIP, nepip.org now redirects to an AAM archive page, no object list reachable.

**Name matches.** Names in the provenance text are compared with two public lists: the Claims Conference and US Holocaust Memorial Museum ERR Project, and the 1946 Art Looting Investigation Unit red flag names (cited as OSS ALIU 1946 Red Flag Names, via the lootedart.com reprint; NARA holds the original). 3,111 works have at least one match, and only 3 of the 103 verified gap works do. A second check (a careful AI review, not a person) went through random matches. The cleanest number to quote leaves the Rothschild family out, because one family accounts for a large share of all matches: 37 of 40 right for random matches, Rothschild names left out; 39 of 40 right for random exact, initial and phrase matches, Rothschild included; 20 of 20 right for random spelling-variant (fuzzy) matches. Initial-only matches are the weakest and are hidden. A match is shown on a work page only as "A person should check this", never as a finding.

The AI calls were logged at $152.45 in total. Every answer is cached on disk, so the dataset rebuild spends nothing.

## 7. Limits

- It only knows what the museum has published. A gap here may already be solved in the museum's files.
- Most works are Can't tell, because the dates are too vague or too few. The labelled works are not a random sample of the collections, so do not read label counts in the dataset as rates. Use the sample table above for rates.
- The AI can misread a sentence. Every event keeps its source sentence so a person can check it.
- The answer key is AI plus rules, not a human expert key. No provenance researcher has labelled these works. A human-expert answer key is the next step.
- The share of Can't tell is large and differs by museum, so gap rates are only comparable among the works the text lets me decide.
- Seller dropped by the rule parser (see Validation) can create a false gap.
- The seizure label is changed after the held-out run: it is now dated by the start of the act, not by the whole holding span, because the old rule labelled "confiscated 1598" as a Nazi-era mention. Held-out data had no seizure labels, so the agreement numbers do not change. This is a post hoc change and I report it as one.
- The National Gallery's own Nazi-era list could not be retrieved, because its site refuses automated requests, and I did not work around that.
- A gap is not proof of wrongdoing. The dataset makes no claim about who owned a work.

## 8. Prior work

- **Structured provenance events from the Art Institute of Chicago (Mariani, 2023).** 11,392 records, CC BY 4.0, doi.org/10.5281/zenodo.15655528. It covers the same museum with a different aim: it structures provenance events, and it does not build year tables or labels. 5,666 of my in-scope AIC works also appear in it. It is a fair point of comparison for the AIC part of this work. The two counts differ because 11,392 is the number of records in that dataset, while 11,375 of those records still exist in the AIC data I pulled on 2026-12-17; the rest are no longer in AIC's data.
- **A.I. Provenance Assistant (Santa Clara University).** A project that also uses AI to help researchers read provenance. My work differs in that it publishes a full dataset and checks every AI event against the museum's own sentence. I have not compared results with theirs.
- **The ERR Project and the Art Looting Investigation Unit lists.** These are the sources for name matching. I use them only to say a person should look, never to say what happened.
- **The museums' own provenance research.** Provenance researchers at each museum have worked on these collections for years. This is a way to read their published text faster, not a replacement for their work.

## 9. Reuse

The dataset (version 1.0, built 2026-12-19) is on the Data page with a codebook, checksums and a citation. The museum text is CC0. The labels, events and timelines are CC BY 4.0. Open questions a study could test are on the Questions page.
