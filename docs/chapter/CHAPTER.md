# Missing Years: Reading Museum Ownership Histories for Gaps Between 1933 and 1945

*Vedhanth — draft chapter, version 0.1, 18 December 2026*

*Note on this draft. Every number about the project comes from the project's own data files, and each one has a footnote naming the file. Every outside fact comes from a source I opened, and is cited. The checks reported here were made by AI and by code rules. No human expert has yet built an answer key for these works, and I say so wherever it matters.*

---

## 1. Why missing years matter

Every artwork in a museum has a history of who owned it. Museums call this its provenance, and most large museums now publish it as a short block of text on each object's page: a list of owners, places, dates and how the work changed hands. Read one of these texts slowly and it tells a story. Read ten thousand of them and the stories blur into a wall of names and semicolons.

For one stretch of years, those texts carry special weight. Between 1933 and 1945, the Nazi regime ran what the American Association of Museums (now the American Alliance of Museums) called "a system of theft, confiscation, coercive transfer, looting, pillage, and destruction" of art across Europe.[^aam] Some of those works later entered museums, often after passing through several dealers and collectors. The question a museum has to ask about any European work that existed in those years is simple to state and hard to answer: who owned it then, and how do we know?

International principles and United States law both treat this question as important. In 1998, the nations at the Washington Conference agreed on non-binding principles: art confiscated by the Nazis and never returned should be identified, records should be open to researchers, and findings should be made public so that pre-war owners or their heirs can be found.[^wcp] The same principles say that, when deciding whether a work was confiscated, "consideration should be given to unavoidable gaps or ambiguities in the provenance in light of the passage of time and the circumstances of the Holocaust era."[^wcp] In the United States, the American Association of Museums' guidelines (approved in 1999 and amended in 2001) asked museums to identify works made before 1946 that changed hands between 1932 and 1946 and might have been in continental Europe, and to put their provenance online.[^aam] The same guidelines say the association would look into "developing an Internet tool to allow researchers easier access to object and provenance information."[^aam] Congress later passed the Holocaust Expropriated Art Recovery Act of 2016. It defines a "covered period" running from 1 January 1933 to 31 December 1945, and it lets a claim be brought within six years of a claimant actually discovering where a work is and their own claim to it.[^hear] As first enacted, the Act was set to expire on 1 January 2027; a 2025 amendment, signed in April 2026, removed that end date and kept the six-year rule.[^hear25] Discovery is the key word. A claim cannot start until someone can find the work, and finding it often starts with reading its published history.

Museums have done a great deal of this work. The Cleveland Museum of Art, for example, publishes a dedicated page listing 373 European paintings and 86 European sculptures in its collection (plus a smaller group of drawings) that "either have gaps in their provenance or that were known to have been confiscated by the Nazis."[^cmapage] The same page makes a point I return to throughout this chapter: these gaps reflect "the current state of research and do not indicate that a work of art was involved in the Nazis' systematic art plunder."[^cmapage]

That sentence is the heart of the problem I set out to work on. A gap in a provenance text is a missing record, not an accusation. Many gaps are simply lost paperwork: a collector who never kept receipts, a dealer's stock book destroyed in a war, a family that passed a painting down without writing anything at all. But some gaps hide real losses, and a researcher with limited time has to choose where to look first. The texts are already public. What is missing is a fast, honest way to read all of them at once and point to the years that no record covers.

This chapter describes Missing Years, a tool I built to do that reading. It takes the published ownership texts of six museums, finds the European works whose texts leave some year between 1933 and 1945 without a named owner, and says so plainly, with the museum's own sentences shown as evidence. Where the text is too vague to decide, it says "Can't tell" instead of guessing.

## 2. The question, stated carefully

The question the tool answers is this: **which European works in these open collections have years between 1933 and 1945 for which the museum's published text names no owner?**

Three choices are built into that wording.

First, it is about *published text*. The tool knows only what a museum has put online. A gap in the tool may already be solved in the museum's paper files, and a well-documented work in the tool may still have a problem no one has found.

Second, it is about *years*. A provenance text is a sequence of owners with dates of varying precision. The tool turns that sequence into a table with one row per year from 1933 to 1945, and asks, for each year, whether the text names someone who certainly held the work. This makes the result easy to check: a reader can look at the museum's text and see whether 1939, say, is covered.

Third, it is about *records, not wrongdoing*. The tool never says a work was looted or stolen in its own voice. If a museum's own text says a work was seized or confiscated, the tool quotes that sentence and labels the work as mentioning a seizure. Otherwise, the most it says is that there is no record of who owned the work for certain years. Every page of the site states that a gap is not proof of wrongdoing.

## 3. The data

I used the open data of six museums: the Art Institute of Chicago, the Cleveland Museum of Art, the National Gallery of Art in Washington, the Rijksmuseum, the Princeton University Art Museum and the Minneapolis Institute of Art.[^meta] Five of them release their records under a CC0 public-domain dedication. Princeton's API documentation states no licence; I used its records in the way those documents invite for data projects, and I am confirming its reuse terms with the museum.[^codebook] I pulled all six on 17 December 2026 through each museum's official API or published data dump.[^meta] I did no web scraping, and no other source feeds the labels.

A work is *in scope* if it is European, was made before 1946, and has a published provenance text. Table 1 shows how the counts narrow at each step.

*Table 1. Works in scope by museum.*[^scope]

| Museum | Works with a provenance text | Dated before 1946 | In scope |
| --- | ---: | ---: | ---: |
| Art Institute of Chicago | 35,856 | 25,151 | 9,100 |
| Cleveland Museum of Art | 31,447 | 25,982 | 12,339 |
| National Gallery of Art | 82,085 | 46,609 | 32,123 |
| Rijksmuseum | 3,251 | 3,226 | 1,509 |
| Princeton University Art Museum | 43,475 | 20,783 | 9,409 |
| Minneapolis Institute of Art | 13,670 | 8,899 | 7,872 |
| **All six** | **209,784** | **130,650** | **72,352** |

The published dataset contains all 72,352 in-scope works. Of these, 3,476 have a label that has been through the full checking process described below; the rest carry a field that says they are not yet checked.[^manifest] I want to be clear about why that number is smaller. Each checked work costs an AI call, and I chose to spend that budget on random samples, on the museums' own Nazi-era lists, and on validation, rather than on running every work once without checks.

## 4. How the tool works

The design rests on one principle: **the AI reads, the code decides.** A language model is good at reading a messy sentence such as "by 1938, Galerie X, Paris; sold to Y, c. 1941" and pulling out who owned what and when. It is not a good place to make a final judgment, because its answers can drift and are hard to audit. So in Missing Years the AI only extracts events, and every event must carry evidence. Plain code builds the timeline and applies the labels, using rules written down before the data was examined.

### 4.1 Two readers

Two independent readers turn each museum text into a list of ownership events. An event is one owner, when they got the work, when they gave it up, and how it changed hands: sale, gift, bequest, inheritance, seizure, forced sale, restitution, loan, or unknown.[^paper]

The first reader is a **rule parser**: ordinary code that splits the text into owners and dates using punctuation and keywords. It costs nothing to run and gives the same answer every time.

The second reader is an **AI model**, Claude, made by Anthropic. It reads the same text with a fixed prompt and returns the same kind of event list.[^devpost] For each event, it must copy the exact sentence it used. Code then searches the museum's text for that sentence. If the sentence is not found word for word, the event is discarded.[^paper] This one check matters more than any other part of the design. It means that no label in the dataset can rest on a sentence the museum did not write. If the model invents an owner, the invention has no sentence to stand on, and it is thrown out.

Some dates are not ownership dates, and both readers are told to ignore them: dates inside brackets, such as "(died 1925)", and dates inside citations, such as an exhibition catalogue from 1956. Footnotes at the end of National Gallery records are cut off before either reader sees the text.[^paper]

### 4.2 From events to years

Both readers pass their events to the same timeline code. This code builds a table with one row for each year from 1933 to 1945. The only place in the system where a vague date becomes a number is a small, fixed table of rules (Table 2).

*Table 2. How a date phrase becomes a range of possible start years.*[^paper]

| The text says | Possible years |
| --- | --- |
| 1938 | 1938 only |
| about 1936 (circa) | 1934 to 1938 |
| by 1938 | any year up to 1938 |
| before 1938 | any year up to 1937 |
| after 1938 | 1938 or later |
| no date, or "the 1930s" | unknown |

End dates are read the same way, and an owner with no stated end is assumed to keep the work until the next owner's start. For each year, the code then gives one of three answers. **Owned** means one named owner is certain for that year. **Unclear** means a named owner is possible but not certain, for example because the text says "by 1938" or "circa". **No record** means no owner is possible, or the text itself says the owner is unknown for that stretch.[^paper]

A few further rules keep the table honest. A first owner with no start date is assumed to have held the work from the year it was made only when the text says that owner is the artist or the person who commissioned it; otherwise the start stays unknown, because the text does not say they had it in 1933. The year of a transfer counts for both the seller and the buyer. Years before the work was made are not checked.[^paper]

### 4.3 Four labels

The code then applies four labels, in order; the first that matches wins.[^paper]

1. **Mentions seizure or forced sale.** An event is marked as a seizure or forced sale, it could have started between 1933 and 1945, and a sentence of the museum's own text, outside square brackets, contains one of a fixed list of word stems such as "seiz", "confiscat", "forced", "duress", "expropriat", "aryani" or "loot". The code, not the AI, checks for the word, and the site quotes the sentence. If the AI marked a seizure but the text has no such sentence, the work is set aside as "check wording" and not counted.
2. **Has a gap.** At least one year from 1933 to 1945 is No record. The label lists the years. Code divides it into two kinds: *no owner recorded for all of 1933–45*, which usually means the museum's record begins after the war, and *a gap between named owners*, where some years have an owner and some do not.
3. **Can't tell.** Some year is Unclear, or the text has no dated events.
4. **Fully documented.** Every checked year has a named owner.

A separate flag marks works whose only owner for the whole window is the museum itself. These are trivially documented, and the rates below leave them out so that they describe works that were in private hands at the time.

One example shows what the first label looks like in practice. The Cleveland Museum of Art's text for Ingres's *Antiochus and Stratonice* (c. 1838) includes the sentence "Seized by the Germans in 1941."[^cmaapi] The tool labels the work as mentioning a seizure and shows that sentence, in the museum's words, on the work's page. It adds nothing of its own. Across all six museums, 34 checked works carry this label.[^manifest]

### 4.4 The second reader and "Can't tell"

A label counts as checked when the rule parser and the AI give the same label. When they differ, a third AI pass, with a differently worded prompt, reads the work. If it agrees with one side, that label is used; if not, the work becomes Can't tell.[^paper] Among the 60 held-out works described in Section 5.1, this third pass was needed four times.[^statsval]

I treat "Can't tell" as a real answer, not a failure. A provenance text that says an owner had a painting "by 1938" does not tell us who had it in 1935. A tool that filled that year in, or that flagged it as a gap, would be making something up in one direction or the other. Saying "Can't tell" keeps the tool's claims inside what the text supports. The cost is that most works end up in this group, and I discuss what that means in Section 6.

The rules and the main prompt were written down before the first AI run and frozen before the held-out run.[^paper] One rule was changed later, and I report it as a post hoc change in Section 6.

## 5. What six museums showed

### 5.1 How often the readers agree

I first measured whether the two readers agree. On 60 randomly chosen held-out works, 20 from each of the three museums the rules were built on (Chicago, Cleveland and Washington), which I had not used to tune anything, the rule parser and the AI gave the same label on 56. That is 93.3%, with a Cohen's kappa of 0.821.[^statsmethod] Across all 90 held-out works, including an earlier round, they agreed on 86.[^statsval]

Those figures flatter the tool, and I want to say why. Most works are Can't tell, and two readers agree easily that a vague text is vague. The harder test is the works where at least one reader gave a definite label. There were 16 of these among the 60, and the readers agreed on 12, or 75%.[^statsmethod]

The three museums added later are a fairer test of how well the rules travel, because the rules were not built on their text. Agreement between the readers was 227 of 300 at the Rijksmuseum (75.7%, kappa 0.51), 253 of 300 at Princeton (84.3%, kappa 0.505), and 281 of 300 at Minneapolis (93.7%, kappa 0.542).[^agree] For the Rijksmuseum and Princeton, a second check by a careful AI review, not by a person, corrected 11 and 3 labels respectively.[^agree] The drop at the Rijksmuseum is what I would expect: its texts follow different conventions from the American museums whose text shaped the rules.

### 5.2 An AI and rules answer key

Agreement between two readers can hide a mistake they share. So I also compared the final label with a separate reading. This answer key was made by a separate Claude Opus run that saw only the written label rules and the museum's text, not the tool's answer, followed by my own judgment on every disagreement.[^key] **It is not a human expert answer key.** No provenance researcher has labelled these works. It can share blind spots with the tool, since both depend on AI reading and on rules I wrote.

I drew 60 works, 20 from each of the three original museums, with a fixed random seed, stratified by the tool's label, and excluding the first-round development and held-out works and works the museum held for the whole window. Works labelled Has a gap were deliberately over-sampled because that is the label I trust least.[^key] The key agreed with the tool's label on 58 of 60 works, 96.7%, with a 95% Wilson interval of 88.6% to 99.1%.[^key] Table 3 shows the breakdown.

*Table 3. The tool's label against the AI and rules answer key (60 works).*[^key]

| Label the tool gave | Works drawn | Key agrees |
| --- | ---: | ---: |
| Has a gap | 16 | 14 |
| Fully documented | 17 | 17 |
| Mentions seizure or forced sale | 8 | 8 |
| Can't tell | 19 | 19 |

Both disagreements were Has a gap labels that the key judged wrong. Where the label was Has a gap and the key agreed, the list of missing years was identical in all 13 works for which it was compared.[^key] The two errors share one cause, which I describe in Section 6. Because Has a gap works were over-sampled, 58 of 60 should be read as closer to a floor than a population rate.

### 5.3 How common are gaps?

To estimate how common each label is, I labelled a random sample of works made between 1500 and 1945 that were not held by the museum for the whole window: 450 works from Chicago and 300 from each other museum.[^museums] Table 4 gives the share with a gap of either kind and the share that the text left undecidable, each with a 95% range.

*Table 4. Share of sampled works with each outcome (95% range in brackets).*[^museums]

| Museum | Sample | Has a gap (either kind) | Can't tell |
| --- | ---: | --- | --- |
| Art Institute of Chicago | 450 of 5,797 | 11.3% (8.7–14.6) | 72.7% (68.4–76.6) |
| Cleveland Museum of Art | 300 of 9,295 | 4.3% (2.5–7.3) | 90.0% (86.1–92.9) |
| National Gallery of Art | 300 of 30,402 | 2.7% (1.4–5.2) | 82.7% (78.0–86.5) |
| Rijksmuseum | 300 of 1,074 | 2.0% (0.9–4.3) | 62.3% (56.7–67.6) |
| Princeton University Art Museum | 300 of 3,962 | 2.0% (0.9–4.3) | 85.0% (80.5–88.6) |
| Minneapolis Institute of Art | 300 of 4,220 | 2.3% (1.1–4.7) | 93.7% (90.3–95.9) |

Two findings stand out. First, nearly all gaps are of the *no owner recorded for all of 1933–45* kind: the text simply begins after the war. In Chicago's sample, for instance, 50 of the 51 gaps were of that kind and only one was a gap between named owners.[^museums] A gap between two named owners, the pattern that would most interest a researcher, is rare in every museum's sample.

Second, the share of Can't tell varies widely, from 62.3% at the Rijksmuseum to 93.7% at Minneapolis.[^museums] This means the raw rates are not comparable across museums: a museum with vaguer text will show fewer gaps simply because fewer of its works can be decided. If I leave out the Can't tell works, the share with a gap among works the text lets me decide is 41.5% at Chicago (51 of 123), 43.3% at Cleveland (13 of 30), 15.4% at the National Gallery (8 of 52), 5.3% at the Rijksmuseum (6 of 113), 13.3% at Princeton (6 of 45) and 36.8% at Minneapolis (7 of 19).[^museums] Even this is not a ranking of museums. The works that can be decided are the ones with clearer text, and they may differ from the rest in ways that matter.

### 5.4 Comparing with the museums' own lists

Two of the six museums publish their own lists of works under Nazi-era research, which gave me a way to see whether the tool's labels pick out the same works.

In Cleveland's open data, 470 works are marked as part of this Nazi-era research (a different count from the page's paintings and sculptures alone), and 463 of them are in scope. I checked all 463. Twenty, or 4.3% (95% range 2.8–6.6%), show a gap or a seizure mention, 384 are Can't tell and 59 are fully documented.[^cmaflags] Among 290 random Cleveland works that are not on the list, 13 show a gap or seizure mention.[^cmaflags] Princeton's two lists cover 689 in-scope works. Of the 547 that were made between 1500 and 1945 and not held by the museum through the whole window, 14 (2.6%, range 1.5–4.2%) show a gap or seizure mention, compared with 5 of 261 (1.9%, range 0.8–4.4%) of comparable random works not on the lists. The difference lies between −2.1 and +2.7 percentage points, a range that includes zero.[^ownlists]

At first this looks like a failure: the museums' lists do not have more gaps than random works. On reflection it is the expected result. A museum lists a work because it has researched it, and research usually fills gaps or turns them into a clearly stated history. A listed work is often one where the museum has written out what it knows, including uncertainty, in exactly the kind of careful, hedged language that the tool reads as Can't tell. The comparison says that the tool and the museums' lists measure different things. It does not say either is wrong.

I could not make this comparison for the other museums. I found no public per-object Nazi-era list or field for Chicago. The National Gallery's site answered automated requests with a challenge page (HTTP 403), and I did not try to bypass it.[^otherflags]

### 5.5 Name matches

The tool also compares names in the provenance texts with two public lists: the database of art processed by the Nazi looting agency known as the Einsatzstab Reichsleiter Rosenberg (ERR) at the Jeu de Paume in Paris,[^err] and the red flag names compiled in 1946 by the US Art Looting Investigation Unit.[^codebook] 2,992 works have at least one name match.[^names] A second check, again a careful AI review and not a person, went through random samples of matches: 37 of 40 were right when the Rothschild family, which accounts for a large share of all matches, was left out, and 20 of 20 spelling-variant matches were right.[^names]

A provenance researcher I wrote to about this feature made a point I took seriously: common names and inconsistent spellings produce many false matches, so every match has to be confirmed against the underlying records by a person. The tool therefore never shows a name match as a finding. On a work's page it appears only as "A person should check this", and the weakest kind of match, on initials alone, is hidden.

### 5.6 Cost

All AI calls together were logged at $46.97.[^spend] Every answer is cached on disk, so the dataset can be rebuilt from the same inputs at no further cost and with byte-for-byte identical files.[^codebook]

## 6. Limits

I want a reader to be able to judge exactly how far these results go. These are the limits I know of.

**Only what is published.** The tool reads only the museum's online text. A gap here may already be solved in the museum's files, and a museum's online text may lag behind its research.

**No human answer key.** Every check reported above was made by AI and code rules, plus my own judgment, and I am not a provenance expert. The answer key is a blind AI reading, not an expert one. Its 58 of 60 agreement is evidence that the tool follows its own rules consistently, not proof that the rules match what a trained researcher would conclude. A human expert answer key is the most important next step.

**Most works can't be told.** In every museum's sample, the majority of texts were too vague for a year-by-year decision. This is partly a fact about the texts and partly a fact about my rules, which choose Can't tell whenever a date is hedged. A looser rule would decide more works and make more mistakes.

**The labelled works are not a random sample.** The 3,476 checked works were chosen for samples, lists and validation. Counting labels in that set does not give a rate. Only the random-sample figures in Table 4 estimate rates.

**A known parser error.** The rule parser can drop the seller in a sentence of the form "purchased by X from Y", leaving a hole that is not in the text. This caused both false Has a gap labels found by the answer key. I did not change the rules after that run to hide it.[^paper6]

**One post hoc change.** After the held-out run, I changed the seizure label so that it is dated by when the act started rather than by the whole holding span, because the earlier rule labelled a work "confiscated 1598" as a Nazi-era mention. The held-out data contained no seizure labels, so the agreement figures did not change, but this is a change made after seeing data and I report it as one.[^paper]

**Rules built on three museums.** The rules were shaped on text from Chicago, Cleveland and Washington. The lower reader agreement at the Rijksmuseum shows that they travel imperfectly to other cataloguing styles.

**What a gap means.** A gap is not proof of wrongdoing. The dataset makes no claim about who owned any work, only about what the published text records.

## 7. What a researcher can do next

The tool is meant to be a starting point that saves time, not a conclusion. These are the directions I think are most useful.

**Build a human answer key.** A provenance researcher could label a few hundred works drawn from the dataset, blind to the tool's answer. This would give the first real accuracy figures and would show which of my rules a trained reader disagrees with. The dataset already contains everything needed to draw such a sample: the museum text, the extracted events with their source sentences, and the year-by-year table for each work.

**Start with gaps between named owners.** Across the samples, gaps between two named owners are rare. They are also the most specific: a named owner before, a named owner after, and an unexplained stretch in between. A researcher could take the checked works with this label and work through them first.

**Test the vague texts.** Most works are Can't tell. A useful study would take a sample of these and ask how many a researcher could decide with the museum's files, and how many remain undecidable even then. That would tell us whether the problem is the published text or the underlying record.

**Compare across catalogues.** The Rijksmuseum's lower agreement suggests that the way a museum writes provenance shapes what any automated reader can do with it. The texts are open, so a researcher could study which writing conventions make provenance easier to read, for people and for machines alike.

**Check the name matches.** The name matches are deliberately weak signals. A researcher could confirm a sample against the ERR records and the original documents, giving a proper estimate of how often a match is meaningful.

**Reuse and extend the data.** The dataset, version 1.0, is published with a codebook, checksums and a citation.[^codebook] The museum text is CC0, and the labels, events and timelines are released under CC BY 4.0.[^codebook] The tool's design, in which AI extracts events with a verbatim source sentence and code decides, could be applied to other museums' open data or to other periods.

## 8. Related work

Missing Years builds on others' work. Fabio Mariani's *Structured Provenance Events Dataset from the Art Institute of Chicago* used custom spaCy language models to turn 11,392 Chicago provenance entries into 35,554 structured events, with no manual correction afterward.[^mariani] It structures events but does not build year tables or flag gaps between 1933 and 1945. Of my in-scope Chicago works, 5,666 also appear in it.[^prior] A team at Santa Clara University is building an AI-powered provenance assistant to help researchers search across fragmented archives and surface works at higher risk of having been looted or sold under duress during the Nazi period.[^scu] Their tool starts from loss records; Missing Years starts from museums' own published histories. The two approaches are complementary. Above all, the work rests on the museums' own provenance research, done by their staff over many years. Missing Years is a faster way to read what they have published, not a replacement for what they do.

## 9. Conclusion

Museums have published the ownership histories of tens of thousands of European works, as the principles and guidelines of the late 1990s asked them to. Those texts are now open data, and that makes a new kind of reading possible: all of them, at once, year by year. Missing Years shows that this reading can be done in a way that keeps every claim tied to the museum's own words. The AI never applies a label; every event carries a sentence found word for word in the source, the labels come from rules written down in advance, and a vague text produces "Can't tell" rather than a guess.

The results are modest and, I think, honest. Across six museums, most texts are too vague for a year-by-year decision. Where a decision is possible, most gaps are works with no owner recorded for any year from 1933 to 1945, which usually means the history begins after the war, and gaps between named owners are rare. The museums' own Nazi-era lists do not show more gaps than random works, because research changes how a history is written. And the checks so far are made by AI and rules, not by experts. The next step belongs to the people who know this field best: provenance researchers who can tell me where the rules are wrong. A gap in a record is not an answer. It is a place to start looking.

---

## Notes

[^aam]: American Association of Museums, *Guidelines Concerning the Unlawful Appropriation of Objects During the Nazi Era*, approved November 1999, amended April 2001. Opened as PDF on 18 December 2026: https://wipo.int/tk/en/databases/creative_heritage/docs/aam_guidelines.pdf. (The association is now called the American Alliance of Museums.)
[^wcp]: *Washington Conference Principles on Nazi-Confiscated Art*, 3 December 1998. US Department of State. Opened 18 December 2026: https://www.state.gov/washington-conference-principles-on-nazi-confiscated-art
[^hear]: Holocaust Expropriated Art Recovery Act of 2016, Public Law 114-308, sections 4 and 5. Opened 18 December 2026: https://www.govinfo.gov/content/pkg/PLAW-114publ308/html/PLAW-114publ308.htm. Section 5(g) of the 2016 Act set its end date of 1 January 2027.
[^cmapage]: Cleveland Museum of Art, "Nazi-Era Provenance Research." Opened 18 December 2026: https://www.clevelandart.org/nazi-era-provenance
[^cmaapi]: Cleveland Museum of Art Open Access API, record for accession number 1966.13, field `provenance`. Opened 18 December 2026: https://openaccess-api.clevelandart.org/api/artworks/?accession_number=1966.13. The same sentence is in `data/live/stats.json`, list `seizure`, object 142298.
[^meta]: `data/live/meta.json`, fields `sources[].url` and `sources[].fetched_at`.
[^codebook]: `public/data/CODEBOOK.md`, sections on licences, name lists, "How to cite" and "Checksums".
[^scope]: `data/live/stats.json`, list `scope`, fields `with_provenance`, `dated_before_1946`, `in_scope` (totals summed from the six rows).
[^manifest]: `public/data/manifest.json`, fields `works_all`, `works_checked` and `by_label_checked`.
[^paper]: Method and rules as recorded in `docs/PAPER.md`, sections 3–5 and 7 (version 1.0, 18 December 2026), which is generated from the project's code and data by `scripts/build-paper.ts`.
[^hear25]: Holocaust Expropriated Art Recovery Act of 2025, Public Law 119-81, as summarised by Snell & Wilmer, "The Revised HEAR Act: Expanded Opportunities for Owners and Heirs to Recover Nazi-Looted Art," 23 April 2026. Opened 18 December 2026: https://www.swlaw.com/publication/the-revised-hear-act-expanded-opportunities-for-owners-and-heirs-to-recover-nazi-looted-art/. I have not opened the official text of Public Law 119-81.
[^paper6]: `docs/PAPER.md`, section 6 ("Known error") and section 7.
[^devpost]: Model credited in `docs/story/DEVPOST.filled.md`, "Built with" section: Claude (Sonnet, run through `claude -p`) reads the ownership texts.
[^statsval]: `data/live/stats.json`, object `validation`, fields `heldout_all` (n 90, agree 86) and `third_pass_run` (4; counted on the 60-work held-out set).
[^statsmethod]: `data/live/stats.json`, object `method`, fields `heldout_n`, `label_agree`, `label_agree_pct`, `kappa`, `definite_n`, `definite_agree`.
[^agree]: `data/live/stats.json`, list `museum_agreement`, fields `n`, `agree`, `pct`, `kappa` and `hand_corrected`. Despite its older field name, `hand_corrected` counts labels changed by a careful AI review, not by a person (project commit f67d02a, "honest wording for second checks").
[^key]: `data/live/stats.json`, object `validation.answer_key`, fields `n`, `agree`, `pct`, `lo`, `hi`, `what_this_is`, `sampling`, `by_label`, `gap_years_identical`, `gap_years_of`.
[^museums]: `data/live/stats.json`, list `museums`, fields `other_1500_1945` and `sample` (`n`, `gap`, `gap_whole`, `gap_between`, `cant_tell`, `decidable_gap`).
[^cmaflags]: `data/live/stats.json`, object `cma_flags`, fields `listed_by_museum`, `listed_in_scope`, `ai_checked`, `gap_or_seizure`, `gap_or_seizure_lo`, `gap_or_seizure_hi`, `cant_tell`, `documented`, `not_flagged_n`, `not_flagged_gap_or_seizure`.
[^ownlists]: `data/live/stats.json`, list `own_lists`, entry `puam`, fields `listed_in_scope`, `compare.ai_checked`, `compare.gap_or_seizure`, `compare.versus`.
[^otherflags]: `data/live/stats.json`, list `other_museum_flags`.
[^err]: Claims Conference and US Holocaust Memorial Museum, *Cultural Plunder by the Einsatzstab Reichsleiter Rosenberg: Database of Art Objects at the Jeu de Paume*. Opened 18 December 2026: https://www.errproject.org/jeudepaume/
[^names]: `data/live/stats.json`, object `validation.names`, fields `works_with_match` and `hand_check`. As with the museum-agreement note above, these checks were made by a careful AI review, not by a person.
[^spend]: `data/live/stats.json`, field `validation.spend_usd`.
[^prior]: `data/live/stats.json`, object `prior_work`, field `covers_in_scope`.
[^mariani]: Mariani, F. (2023). *Structured Provenance Events Dataset from the Art Institute of Chicago* [Data set]. Zenodo. CC BY 4.0. https://doi.org/10.5281/zenodo.15655528. Record metadata opened through the Zenodo API on 18 December 2026.
[^scu]: Santa Clara University News, "A team from Santa Clara University's business school is working to use AI to uncover Nazi-looted art." Opened 18 December 2026: https://news.scu.edu/a-team-from-santa-clara-universitys-business-school-is-working-to-use-ai-to-uncover-nazi-looted-art/
