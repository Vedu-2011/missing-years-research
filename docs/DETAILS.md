# Missing Years: the details

This is the long version of the Devpost page for [Missing Years](https://missing-years.vercel.app): every check, how it was built, known mistakes, and full credits. A gap in a record is not proof of wrongdoing.

## Why these years
The Devpost page starts with a painting by Ingres, *Antiochus and Stratonice*, that belonged to the Paris collector Alphonse Kann. The Cleveland Museum of Art's record says it was seized by the Germans in 1941. It also says it was recovered after the war, sold by Kann's heirs, and bought by the museum in 1966.

These years matter because of an agreement and a law. In [1998](https://www.state.gov/washington-conference-principles-on-nazi-confiscated-art) countries agreed, in principles that are not binding, that art the Nazis took and never gave back should be identified and the records opened to researchers. US museums have similar advice in their [1999 guidelines](https://wipo.int/tk/en/databases/creative_heritage/docs/aam_guidelines.pdf) (amended 2001). US law ([2016](https://www.govinfo.gov/content/pkg/PLAW-114publ308/html/PLAW-114publ308.htm), [end date removed in 2026](https://www.govinfo.gov/content/pkg/PLAW-119publ82/html/PLAW-119publ82.htm)) gives families six years to file a claim, counted from when they actually discover where the work is and that they have a claim to it. But these records are only names, places and dates, so the missing years are easy to miss.

## What the labels mean
Missing Years covers 72,352 European works with a published ownership history, at the Art Institute of Chicago, the Cleveland Museum of Art, the National Gallery of Art, the Rijksmuseum in Amsterdam, the Princeton University Art Museum and the Minneapolis Institute of Art. Each work has a page with the museum's own text. The AI has read 19,262 of them so far, and each of those gets one of four labels:

- **Fully documented:** the text names an owner for every year.
- **Has a gap:** the text names nobody for some or all of the 13 years.
- **Mentions seizure or forced sale:** the museum's own text says so, and the site shows that sentence. There are 88 of these, plus one more whose wording still needs a check.
- **Can't tell:** the text is too vague to place in years, for example "by descent, then a dealer in Paris".

Where years are missing, the page drafts a polite email to the museum. At three museums it fills in the published address too. The site never calls a work looted or stolen. It says "seized" only when the museum does, and quotes the sentence.

## Which gaps to ask about first
166 of the 325 gap works at the five American museums are one collector's glass pieces, so a plain list is a poor place to start. [Ask first](https://missing-years.vercel.app/ask-first) puts 15 other works on top, because the line just before or after their gap names a place in mainland Europe within 15 years of 1933–45. I borrowed that idea from the "continental Europe" wording in the [2001 guidelines](https://wipo.int/tk/en/databases/creative_heritage/docs/aam_guidelines.pdf). It is only an order to read them in, and the list is not complete.

## How sure I am about the 4.2%
It comes from 3,550 works drawn at random, museum by museum, and each museum counts by its size. The 54,750 are works with a published ownership history, made from 1500 to 1945, that the museum did not already own for all of 1933–45. No expert has checked my labels, so I ran the checks below.

| What I measured | Result |
|---|---|
| **The headline** | about **4.2%** have a gap (likely range 3.2–5.2%) |
| With wrong gaps taken out and missed gaps put in | about **5.0%** (likely range 4.0–6.3%) |
| If one collector's glass in Chicago is not counted as gaps | about **3.0%** (likely range 2.1–4.1%) |
| Gap calls behind the headline that a blind AI check agreed with | 66 of 75 (likely range 78.7–93.6%) |
| A harder test, partly on other works: gap calls that matched an answer key of 180 works | 31 of 46 (likely range 53.0–79.1%) |

The likely range on the headline covers only the luck of which works were drawn, not mistakes in the labels. The National Gallery has more than half of these works, so its sample counts the most.

**What that means:** 78.3% of the sampled records are too vague to tell, and I count those as no gap, so the true share could be higher. The checks in this table put the number at 3.0% or 5.0% instead of 4.2%, depending on what I correct for. AI did the checking, not an expert. Every check is written out in the next section.

The rate for each museum, how each check was done and the known errors are on the [method page](https://missing-years.vercel.app/method).

## Every check on the 4.2%
These are the details behind the table in "How sure I am".

- **My tool makes mistakes in both directions.** AI labellers who saw only the rules and the museum's text also read 902 works my tool did not call a gap, and found 14 it had missed. Correcting for both kinds of mistake gives about 5.0%. I kept 4.2% because it is inside that range and anyone can recount it from the labels as first read, which the dataset keeps, but it may be a little low.
- **Then I re-read all 482 published gaps with written rules: 347 held up (72%). Inside the headline sample, 95% did.** I fixed the rest: 135 came off and 7 other works turned out to have a gap. Then 23 bronzes came off, because the museum says they were cast around 1940 or 1950. So the site now shows 331 gaps. The most common mistake, behind 112 of the 135 ([list](https://github.com/Vedu-2011/missing-years-research/blob/main/docs/label-audit/RESULTS.md)), was a record that names an owner but not when they got the work: my tool called those years empty when they are only unclear. AI labellers did the reading, not a person. Counting only the removed gaps, 4.2% would be 3.7%. That is a bigger drop than 5 in 100 because two of the wrong ones are at the National Gallery, which counts the most. Counting the gaps it also missed, about 5.0%.
- **One collector's glass explains most of the gaps in the sample.** 165 of Chicago's 182 sampled gaps are that collector's (164 paperweights and 1 hand cooler). The 166 glass pieces under "Which gaps to ask about first" are every gap from that collector on the site, not only the sampled ones. Without them 4.2% becomes 3.0% (likely range 2.1–4.1%). That is a check, and 4.2% stays the measured number, because those records really do name no owner for 1933–1945. Doing both checks at once gives 3.9% (likely range 2.9–5.2%).

## How I built it
- **AI reads, code checks every quote.** Claude reads each text and lists who owned the work, where and when. It must copy the exact sentence it used, and if that sentence isn't in the museum's text, the event is thrown out. Then plain code builds the 13 years and picks the label, so the same events always give the same answer. There are two exceptions, and both are AI, not a person: another AI pass breaks the tie when my two readers disagree, and two later reviews changed 69 and 166 labels. The dataset says how each label was made.
- **Two readers.** I also wrote a reader with rules and no AI. On 60 random works the two agreed on 93% of labels.
- **Answer keys.** On my first key of 60 works, 14 of 16 gap calls were right, but with so few calls the likely range is 64.0–96.5%. So I made it harder, with more gaps and seizures picked on purpose, and only 31 of 46 were right. Both keys are AI plus written rules, not a human expert.
- **Against a plain AI prompt.** I gave the same 878 ownership texts to a stronger AI model than the one Missing Years uses, with one short prompt that named the four labels. It got none of my written rules and no quote check. Both were compared with the same answer key. The plain prompt found 93 of the 104 real gaps and Missing Years found 91, so they are about even there. The difference is false alarms: 93 of the 286 gaps the plain prompt reported were right, and 91 of 102 for Missing Years. It isn't a fully fair race, because the key follows the same written rules as my tool, was made by AI, and hasn't been checked by a person. The labels tested are the ones from when the key was made. Most of the plain prompt's extra gaps are texts the rules call too vague to tell. The full table is on the [method page](https://missing-years.vercel.app/method).
- **Names.** Owner names are matched to the public [ERR Jeu de Paume database](https://www.errproject.org/jeudepaume/) and the names in the 1946 report of the US [Art Looting Investigation Unit](https://www.archives.gov/research/holocaust/art/oss-art-looting-investigation-unit-reports.html), often called the [red-flag names](https://www.openartdata.org/p/red-flag-names-from-art-looting.html). Common names make false matches, so the site puts every match it shows under "A person should check this".
- **The site.** Next.js and TypeScript on Vercel, with a page for each work.

## For researchers
You can download the records and labels on the [data page](https://missing-years.vercel.app/data), and [open questions](https://missing-years.vercel.app/questions) lists things a study could test with them, which I have not answered.

## The Chrome extension
The [free Chrome extension](https://missing-years.vercel.app/lens) shows the same strip on artwork pages at the Art Institute, Cleveland and the National Gallery, for the works the AI has read and could place in years. It isn't in the Chrome Web Store yet, so you load it by hand.

## Challenges I ran into
The hardest part was not guessing. Most texts don't give clear enough dates, so most works land on "Can't tell", and I decided to show that plainly instead of guessing years the museum never wrote. The museums also differ too much to rank, because some samples are small and Chicago's rate is mostly one collection.

Cleveland's own Nazi-era flag doesn't point to more gaps: 4.3% of the flagged works I checked have a gap or a seizure line, and 4.5% of ordinary ones do, so I can't tell the two groups apart. I read a flag as "the museum researched this", not as a finding.

## Accomplishments that I'm proud of
- Every owner and date the AI lists comes with a sentence the museum published.
- I looked for my own mistakes in both directions and published what I found, including the 14 gaps my tool missed.
- A name match never becomes a finding. It only means a person should check.

## What experts told me, and what I changed

- **Professor Johanna Drucker (UCLA School of Education & Information Studies)** replied by email on Dec 20 2026 and gave written permission to quote her. She wrote: "This is an impressive project, very sophisticated in terms of data, statistics, processing, and concept." and "the project falls squarely into the digital art history category." She said provenance AI is not her own technical area, so this is not a review of my labels.
- **A provenance researcher** replied by email. Paraphrased, no name, because I don't have permission to quote: name matching against wartime records is useful, but it gives many false matches, because names are common and spelled in different ways. A person must confirm every hit.
- **A museum professional** replied by email. Paraphrased, no name, because I don't have permission to quote: online records are incomplete and research is ongoing; each museum writes its records in its own way; and I should ask each museum about its own data. I have not changed the reader for this yet; it is on my list under "What's next".
- **What I changed after the provenance researcher's email:** I had already planned never to treat a name match as a finding. Now every match shown on a work page sits under the heading "A person should check this", says it is not a finding about the work, and shows how often the matches I had checked were right (that check was a careful AI review, not a person). The dataset has a stricter flag for a match on a work that also has an AI-checked gap: 4 works.
- **Still open:** no expert has checked my labels. My answer key is AI plus rules, and I have asked provenance researchers to review it.

## What I learned
Gaps are hard to see because the records are vague. "Can't tell" is a finding too. And an AI is much easier to trust when it has to show its source.

## What's next for Missing Years
- Get an answer key checked by provenance researchers, so I can report accuracy from experts.
- Teach the reader how each museum writes its records, and say on the site that records are incomplete and differ by museum.
- Fix the "purchased from" mistake in the reader itself, where it drops the seller, and test it on fresh works. The gaps it had already put on the site were read again and the wrong ones came off.
- Run the AI on every work, not only the samples.

## Built with
Claude Code (Anthropic) to build the app · Claude (Sonnet, through `claude -p`) to read the ownership texts ·
Next.js · React · TypeScript · Tailwind CSS · Zod · Vitest · Playwright · Vercel · Node.js ·
published data from the Art Institute of Chicago, the Cleveland Museum of Art, the National Gallery of Art, the Rijksmuseum, the Princeton University Art Museum and the Minneapolis Institute of Art.

## Credits and prior work
- **Prior work I learned from, not code I copied:** Mariani, F. (2023), *Structured Provenance Events Dataset from
  the Art Institute of Chicago*, [Zenodo](https://zenodo.org/records/15655528), CC BY 4.0 — turned AIC ownership texts into structured events. It does
  not look at 1933–1945 gaps; I did not use its code or data. Missing Years is a new project, built for InnovArt 2027.
- **Related tool:** [Santa Clara University's AI tool](https://news.scu.edu/a-team-from-santa-clara-universitys-business-school-is-working-to-use-ai-to-uncover-nazi-looted-art/) over the ERR Jeu de Paume records (a Santa Clara University business school team,
  2026). It answers questions about [one database](https://www.npr.org/2026/08/06/nx-s1-5922729/ai-art-provenance-assistant) of seized art; Missing Years reads museum records instead.
- **Data:** [Art Institute of Chicago API](https://api.artic.edu/docs/), [Cleveland Museum of Art Open Access](https://openaccess-api.clevelandart.org/), [National Gallery of Art open data](https://github.com/NationalGalleryOfArt/opendata),
  [Minneapolis Institute of Art](https://github.com/artsmia/collection) (the records I use are CC0; some Cleveland images are marked "Copyrighted"), [Rijksmuseum](https://data.rijksmuseum.nl/policy/) (much of it public domain or CC0, some CC BY 4.0), and Princeton University Art Museum's [open API and data dump](https://github.com/Princeton-University-Art-Museum/puam-api-docs) (I found no licence stated; used as its documentation invites; check with the museum before reusing its text). Opening painting: Ingres, *Antiochus and Stratonice*, [Cleveland Museum of Art, 1966.13](https://www.clevelandart.org/art/1966.13), CC0. Devpost gallery card 3: Édouard Vuillard, *The Beach at Saint-Jacut*, 1909, [Cleveland Museum of Art, 2020.143](https://www.clevelandart.org/art/2020.143), CC0.
- **Fonts:** [Newsreader](https://github.com/google/fonts/blob/main/ofl/newsreader/OFL.txt) and [Public Sans](https://github.com/google/fonts/blob/main/ofl/publicsans/OFL.txt) (SIL Open Font License).
- **Background:** [Washington Conference Principles (1998)](https://www.state.gov/washington-conference-principles-on-nazi-confiscated-art), [HEAR Act (2016)](https://www.govinfo.gov/content/pkg/PLAW-114publ308/html/PLAW-114publ308.htm), [updated April 2026](https://www.govinfo.gov/content/pkg/PLAW-119publ82/html/PLAW-119publ82.htm) ([a law firm's summary](https://www.swlaw.com/publication/the-revised-hear-act-expanded-opportunities-for-owners-and-heirs-to-recover-nazi-looted-art/)), [AAM Nazi-era guidelines (1999, amended 2001)](https://wipo.int/tk/en/databases/creative_heritage/docs/aam_guidelines.pdf),
  [CMA Nazi-era provenance page](https://www.clevelandart.org/nazi-era-provenance).
