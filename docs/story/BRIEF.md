---
title: "Missing Years — a research brief"
---

**Missing Years: which museum ownership histories leave 1933–1945 unaccounted for?**
Vedhanth · high-school student · vmellamputi3@gmail.com · InnovArt 2027 · numbers computed 2026-12-19

## Question

Museums publish who owned each artwork, but as free text. For European works made before 1946, how many ownership histories
say who held the work in each year of 1933–1945, how many leave years with no named owner, and how many are too vague to tell?
A gap is **not** evidence of wrongdoing; it means no owner is recorded for those years in the museum's published text.

## Data

Open data from six museums: the Art Institute of Chicago (AIC), Cleveland Museum of Art (CMA), National Gallery of Art (NGA), Rijksmuseum (Rijks), Princeton University Art Museum (Princeton) and Minneapolis Institute of Art (Mia):
**72,352** works that look European, made before 1946, with provenance text. Works the museum itself held through all of
1933–45 are set aside. Owner names are compared with the public ERR Jeu de Paume database and the 1946 ALIU red-flag list.
No scraping; official data and APIs only.

## Method

1. **Read.** An AI (Claude) lists ownership events and must quote the exact sentence; an event whose sentence is not word-for-word in
   the text is dropped (0 dropped in the check set).
2. **Decide.** Plain code (not the AI) places owners on a 1933–1945 timeline and assigns one of four labels: *Fully documented*,
   *Has a gap*, *Mentions seizure or forced sale* (only when the museum's text says so), *Can't tell*. Written rules: LABEL-RULES.
3. **Second reader.** A separate rule-based parser, with no AI, labels the same works. Rules and prompt were frozen before the held-out test.
4. **Samples.** Random samples of works made 1500–1945 per museum, so percentages describe each collection and carry 95% (Wilson) ranges.
   The AI has read 18,039 works; the rest have only the unverified rule label and are not reported as findings.

## Validation

| Check | Result |
|---|---|
| Held-out, both readers, 60 random works | same label on 93%; where either gave a definite label, 12 of 16 |
| Answer key, 60 works (blind AI re-labelling, each disagreement re-checked by a second, careful AI review (not a person)) | product matched 58 of 60 (96.7%; the 60 were picked to include every label, so this is a sanity check, not an accuracy rate) |
| Answer key, "Has a gap" calls only | 14 of 16 right; gap years identical in 13 of 13 when both said gap |

The key is **AI plus rules, not a human expert**, and gaps were over-sampled, so it is a per-label check, not a population rate; a simple-random-sample range does not apply.

## Findings

| | Sample (population) | Has a gap | 95% range | Can't tell |
|---|---|---|---|---|
| AIC | 450 (5,797) | 11.3% | 8.7–14.6% | 73% |
| CMA | 300 (9,295) | 4.3% | 2.5–7.3% | 90% |
| NGA | 300 (30,402) | 2.7% | 1.4–5.2% | 83% |
| Rijks | 300 (1,074) | 2.0% | 0.9–4.3% | 62% |
| Princeton | 300 (3,962) | 2.0% | 0.9–4.3% | 85% |
| Mia | 300 (4,220) | 2.3% | 1.1–4.7% | 94% |

1. **Most texts are too vague to tell** (73% at AIC, 90% CMA, 83% NGA; 62% Rijks, 85% Princeton, 94% Mia).
2. **Gap rates differ in these samples.** AIC's range (8.7–14.6%) is above the other five; the other five overlap each other, and the three newest rows are small samples with wide ranges. These are rates over all works, so they depend on how much each museum writes down; they are not a ranking of museums. About 1 in 8 gap calls was wrong in my key, so read them as upper bounds.
3. **A museum's own Nazi-era flag does not predict a gap.** All 463 CMA-flagged works were checked:
   20 (4.3%, 2.8–6.6%) have a gap or seizure line, against 13 of 290
   (4.5%, 2.6–7.5%) unflagged random works. No difference in gap rate is detectable. Flagged works are more often fully documented (13% vs 5%), which fits *researched*, not *gap*.
4. **Princeton's own Nazi-era list (689 works in scope, read in full by the AI):** 17 (2.5%, 1.5–3.9%) have a gap or seizure line and 93% are "can't tell". The museum's API does not explain what its two list names mean, so a listing is not a finding.

Seizure or forced sale appears in 34 works, each with the museum's own words. The ERR list names victims, dealers and others alike, so a match does not say which way it cuts. Of 3,108 works with an owner name on the
lists, only 6 works also have a verified gap (of 103 verified gaps); these are marked "a person should look closer", never as a finding.

## Limits

- The answer key is not a human expert key and has only 60 works. A human check on the "has a gap" calls is the most useful next step.
- A known parser error: the seller in "purchased from X" is dropped, producing some false gaps (16 gap calls checked, 2 wrong). Rules were not changed after the held-out test.
- Name matches are exact-string matches against lists; common names and spellings give false matches. Every one needs a person and the underlying records.
- Only 18,039 of 72,352 works have a verified label. The only per-work museum lists I could use are Cleveland's and Princeton's (NGA blocked automated access; AIC has none).
- Rijks, Princeton and Mia have 300-work samples each, so their ranges are wide. For Rijks two reader misses (loans; the museum's own missing-link marks) were fixed after a second, careful AI review (not a person); those fixes are kept in a separate file. No person has checked the labels yet. Mia dates are read from free text ("19th century" becomes 1800–1899).
- Princeton's data has no stated licence; I used it as its API documentation invites, and I have not yet asked the museum to confirm. Princeton's and the National Gallery's web links are unchecked by me (blocked to automated access).
- Samples cover works made 1500–1945; different eras or museums may differ. No finite-population correction, so ranges are slightly wide.

## Open questions I would like help with

1. How should a human-checked answer key be built so it is useful to provenance researchers (sample, labels, agreement between reviewers)?
2. Are the four labels and the unknown-start rule the right ones for provenance work? What would you change?
3. Which gap patterns are most worth a researcher's time: by year, owner type, object type or country?
4. How should name matching against persecution lists be reported so it informs without implying more than it shows?

## Data and contact

The labels, quotes and code are free to use; the museums' underlying data is open (CC0 for five of the six; Princeton's has no stated licence). Ask and I will send the files and a codebook, and I am happy to run
checks on works you choose. Contact: **vmellamputi3@gmail.com**. Code: github.com/Vedu-2011/missing-years-research.
