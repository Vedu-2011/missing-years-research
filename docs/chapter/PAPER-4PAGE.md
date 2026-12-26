# Missing Years: Finding 1933–1945 Gaps in Museum Provenance Texts with Evidence-Bound AI Extraction

*Vedhanth · short paper draft · 18 December 2026*

## Abstract

Museums publish ownership histories (provenance) for their artworks, and works that changed hands in Europe between 1933 and 1945 deserve special scrutiny under the 1998 Washington Conference Principles and US museum guidelines.[1][2] I built Missing Years, a tool that reads the published provenance texts of six museums (72,352 in-scope European works made before 1946)[A] and labels each work as Fully documented, Has a gap, Mentions seizure or forced sale, or Can't tell. A language model only extracts ownership events and must quote a source sentence that is found verbatim in the museum's text; plain code builds a year-by-year table for 1933–1945 and applies frozen rules. On 60 held-out works, a rule parser and the AI reader agreed on 93.3% of labels (κ = 0.821), but only 12 of 16 where either gave a definite label.[B] Against an AI and rules answer key (not a human expert key), the final label agreed on 58 of 60 works (96.7%, 95% CI 88.6–99.1%).[C] In random samples, most texts are too vague to decide (62.3–93.7% by museum), and nearly all gaps have no owner recorded for any year 1933–45, which usually means the history begins after the war.[D]

## 1. Method

**Data.** Open data from the Art Institute of Chicago (AIC), Cleveland Museum of Art (CMA), National Gallery of Art (NGA), Rijksmuseum, Princeton University Art Museum and Minneapolis Institute of Art (Mia), pulled 17 December 2026 through official APIs or data dumps; no scraping.[E] In scope: European, made before 1946, with a provenance text.

**Extraction.** Two readers produce ownership events (owner, start, end, mode of transfer). (a) A rule parser using punctuation and keywords. (b) Claude (Anthropic) with a fixed prompt; every event must include a sentence copied from the text, and events whose sentence is not found verbatim are discarded.[F] Bracketed dates and citation dates are ignored.

**Timeline.** One fixed table turns date phrases into ranges ("c. 1936" → 1934–38; "by 1938" → ≤1938; "before 1938" → ≤1937). Each year 1933–1945 becomes Owned (one named owner certain), Unclear (possible but not certain) or No record.[F]

**Labels (first match wins).** *Seizure/forced sale*: a seizure-type event that could start in 1933–45, and a museum sentence outside brackets containing a fixed word stem (seiz, confiscat, forced, duress, expropriat, aryani, requisition, plunder, loot, stolen, stole, theft), checked by code. *Has a gap*: any No record year, split into "no owner for all of 1933–45" and "gap between named owners". *Can't tell*: any Unclear year or no dated events. *Fully documented*: otherwise.[F] A label is checked when both readers agree; otherwise a third AI reading with a different prompt, labelled by the same code, breaks the tie, or the work becomes Can't tell (needed 4 times in the 60 held-out works).[B] Rules and prompt were frozen before the held-out run.

## 2. Results

*Table 1. Validation.*

| Check | Result | Source |
| --- | --- | --- |
| Reader agreement, 60 held-out works (AIC, CMA, NGA) | 56/60 = 93.3%, κ 0.821 | [B] |
| … where either reader gave a definite label | 12/16 = 75% | [B] |
| Reader agreement, Rijksmuseum / Princeton / Mia (300 each) | 75.7% (κ 0.51) / 84.3% (κ 0.505) / 93.7% (κ 0.542) | [G] |
| Final label vs AI and rules answer key, 60 works | 58/60 = 96.7% (95% CI 88.6–99.1%) | [C] |
| Gap years identical, of 13 agreed Has a gap works compared | 13/13 | [C] |
| Name matches right, random sample, Rothschild excluded (AI review) | 37/40 | [H] |

*Table 2. Random samples of works made 1500–1945, not held by the museum through 1933–45. Percent (95% range).*[D]

| Museum | n | Has a gap | Gap between named owners | Seizure mention | Can't tell | Gap among decidable |
| --- | ---: | --- | --- | --- | --- | --- |
| AIC | 450 | 11.3 (8.7–14.6) | 0.2 (0–1.2) | 0.7 (0.2–1.9) | 72.7 (68.4–76.6) | 41.5 (33.1–50.3) |
| CMA | 300 | 4.3 (2.5–7.3) | 1.0 (0.3–2.9) | 0.3 (0.1–1.9) | 90.0 (86.1–92.9) | 43.3 (27.4–60.8) |
| NGA | 300 | 2.7 (1.4–5.2) | 0 (0–1.3) | 0 (0–1.3) | 82.7 (78.0–86.5) | 15.4 (8.0–27.5) |
| Rijksmuseum | 300 | 2.0 (0.9–4.3) | 0.7 (0.2–2.4) | 0 (0–1.3) | 62.3 (56.7–67.6) | 5.3 (2.5–11.1) |
| Princeton | 300 | 2.0 (0.9–4.3) | 0.3 (0.1–1.9) | 0 (0–1.3) | 85.0 (80.5–88.6) | 13.3 (6.3–26.2) |
| Mia | 300 | 2.3 (1.1–4.7) | 0 (0–1.3) | 0 (0–1.3) | 93.7 (90.3–95.9) | 36.8 (19.1–59.0) |

**Museums' own lists.** Of 463 in-scope works on Cleveland's Nazi-era research list, 20 (4.3%, 2.8–6.6%) show a gap or seizure mention, versus 13 of 290 random unlisted works.[I] For Princeton's lists, 14 of 547 comparable works (2.6%, 1.5–4.2%) versus 5 of 261 unlisted (1.9%, 0.8–4.4%); difference −2.1 to +2.7 points, which includes zero.[J] A listed work has been researched, so its text tends to be complete or carefully hedged; the tool and the lists measure different things. Total AI spend was $46.97, and all answers are cached so rebuilds cost nothing.[K]

## 3. Limits

- **No human expert answer key.** All checks are AI plus code rules plus the author's adjudication; the author is not a provenance expert.
- **Published text only.** A gap may be resolved in museum files.
- **Most works are Can't tell**, and the share differs by museum, so raw rates are not comparable across museums; the decidable subset may differ from the rest.
- **Known error:** the rule parser can drop the seller in "purchased by X from Y", causing both false gaps found by the answer key.[F, PAPER.md §6]
- **One post hoc change:** the seizure label is now dated by the start of the act (an earlier rule caught "confiscated 1598"); held-out data had no seizure labels.[F]
- **Rules shaped on AIC, CMA and NGA text**; agreement is lower at the Rijksmuseum.
- **A gap is not proof of wrongdoing.** The tool never says looted or stolen in its own voice.

## 4. Data availability

Dataset version 1.0 (built 18 December 2026): 72,352 works, 3,476 with checked labels, 27,990 event rows and 93,547 timeline rows, with codebook, SHA-256 checksums and rebuild script.[A] Museum text is CC0 (Princeton: no licence stated; terms being confirmed); labels, events and timelines are CC BY 4.0.[E] Live site and data page: https://missing-years.vercel.app/data. Code and data: https://github.com/Vedu-2011/missing-years-research.

## 5. How to cite

Vedhanth. (2026). *Missing Years dataset, version 1.0* [Data set]. Built from the open data of the Art Institute of Chicago, the Cleveland Museum of Art, the National Gallery of Art, the Rijksmuseum, the Princeton University Art Museum and the Minneapolis Institute of Art. https://github.com/Vedu-2011/missing-years-research

## References

1. *Washington Conference Principles on Nazi-Confiscated Art*, 1998. US Department of State. https://www.state.gov/washington-conference-principles-on-nazi-confiscated-art (opened 18 Dec 2026)
2. American Association of Museums, *Guidelines Concerning the Unlawful Appropriation of Objects During the Nazi Era*, 1999, amended 2001. https://wipo.int/tk/en/databases/creative_heritage/docs/aam_guidelines.pdf (opened 18 Dec 2026)
3. Mariani, F. (2023). *Structured Provenance Events Dataset from the Art Institute of Chicago*. Zenodo. https://doi.org/10.5281/zenodo.15655528 — prior work: 11,392 AIC entries → 35,554 events, no gap labels.

## Data sources for the numbers

- [A] `public/data/manifest.json` (`works_all`, `works_checked`, `event_rows`, `timeline_rows`, `files`)
- [B] `data/live/stats.json` → `method` (`heldout_n`, `label_agree`, `label_agree_pct`, `kappa`, `definite_n`, `definite_agree`) and `validation.third_pass_run`
- [C] `data/live/stats.json` → `validation.answer_key`
- [D] `data/live/stats.json` → `museums[].sample` (`gap`, `gap_between`, `seizure`, `cant_tell`, `decidable_gap`)
- [E] `data/live/meta.json` → `sources`; `public/data/CODEBOOK.md` (licences)
- [F] `docs/PAPER.md` §3–5, 7 (method and rules, generated by `scripts/build-paper.ts`); model credited in `docs/story/DEVPOST.filled.md`
- [G] `data/live/stats.json` → `museum_agreement`
- [H] `data/live/stats.json` → `validation.names.hand_check` (an AI review, not a person, despite the field name)
- [I] `data/live/stats.json` → `cma_flags`
- [J] `data/live/stats.json` → `own_lists[puam].compare`
- [K] `data/live/stats.json` → `validation.spend_usd`
