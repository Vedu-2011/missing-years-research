# Devpost draft — Missing Years

Numbers are double-brace placeholders. Run `node docs/story/scripts/fill-talk.mjs` and paste from **DEVPOST.filled.md**.
Every outside fact here has an opened link in SOURCES.md (S-numbers in brackets — delete the brackets before pasting).
Never paste "looted" or "stolen" about a single work; use the museum's own word ("seized") and quote it.

**Title:** Missing Years
**Tagline:** Reads {{works_in_scope}} museum ownership records and shows which years in 1933–45 name no owner.
**Links:** live app: https://missing-years.vercel.app · code: https://github.com/Vedu-2011/missing-years-research · video (2:04, unlisted): https://youtu.be/d-SUCvncfHE

---

> **Paste order for Devpost:** everything from the bold Ingres opener down. Upload the images named in `[IMAGE: …]` lines (files are in `docs/story/cards/`) at the spots shown. Delete the S-number brackets and these `>` notes before pasting.

**InnovArt topics this fits, in the organizers' words:** "Addressing authenticity, ownership and copyright of art assets" and "Exhibiting, sharing, disseminating, discovering and curating artwork." It is for people who view and analyze art: every artwork has a life story, and most museum records leave pages out.

**In 1941 a painting by Ingres that belonged to the Paris collector Alphonse Kann was, in the Cleveland Museum of Art's own words, "Seized by the Germans in 1941."** [S8] Not every record says this much: {{aic_gap_pct}}% of the Chicago artworks I sampled have no owner on record at all for 1933–1945. (Other openers: docs/story/OPENER-OPTIONS.md. Swap in Vedhanth's own "why I built this" line when he writes it.)

## Try it in 60 seconds
1. **See a gap:** open [the covered tureen](https://missing-years.vercel.app/work/cma/149041). The strip shows 1933–1945. Every year says "no owner on record".
2. **Act on it:** scroll to **Ask the museum**. It drafts an email to the museum's own published address. You edit it. Nothing is sent by the app.
3. **See the pattern:** open [Explore](https://missing-years.vercel.app/explore). One row per museum, one square per year.
4. **Use it on the museum's own page:** install the free Chrome extension from [/lens](https://missing-years.vercel.app/lens) (Load unpacked, 2 steps). Open any object page at the Art Institute, Cleveland or the National Gallery and a small panel shows the strip. It reads only the page address.
5. **Test any text:** open [Try it](https://missing-years.vercel.app/try) and paste a museum ownership text. No login anywhere.

**{{aic_gap_pct}}% of the Chicago artworks I sampled have no owner on record for 1933–1945.** A gap is not proof of wrongdoing. It is where a record could say more.

**Missing Years reads the ownership histories of {{works_in_scope}} European artworks at {{museum_count}} museums and shows, year by year, where no owner is named.** The museum's own sentence sits behind every year.

[IMAGE: docs/story/cards/01-headline-number.png — put first]

### The results at a glance
| What I measured | Result |
|---|---|
| Art Institute of Chicago, random sample of {{aic_sample_n}} | {{aic_gap_pct}}% have a gap (likely range {{aic_gap_lo}}–{{aic_gap_hi}}%) · {{aic_cant_tell_pct}}% can't tell |
| Cleveland Museum of Art, random sample of {{cma_sample_n}} | {{cma_gap_pct}}% have a gap (likely range {{cma_gap_lo}}–{{cma_gap_hi}}%) · {{cma_cant_tell_pct}}% can't tell |
| National Gallery of Art, random sample of {{nga_sample_n}} | {{nga_gap_pct}}% have a gap (likely range {{nga_gap_lo}}–{{nga_gap_hi}}%) · {{nga_cant_tell_pct}}% can't tell |
| Answer key ({{key_n}} works, AI plus written rules, not a human expert) | {{key_gap_agree}} of {{key_gap_said}} "has a gap" calls matched |
| Works where the museum's own text says seized or sold under force | {{seizure_total}}, each shown with the museum's words |
| Works flagged "a person should look closer" | {{look_n}}, never shown as a finding |
| Works the AI has read so far | {{ai_checked_total}} of {{works_in_scope}} |

[IMAGE: docs/story/cards/04-six-museums.png — under the table]

### Judge's map: where to see each criterion
| Criterion (InnovArt 2027) | Where to see it |
|---|---|
| **Impact** | The "Ask the museum" button turns a gap into a real email to the museum. Open data, a codebook and a method paper for researchers: [/data](https://missing-years.vercel.app/data). Open questions for experts: [/questions](https://missing-years.vercel.app/questions). |
| **Creativity & innovation** | The AI reads, code decides: every AI event must quote a sentence found word for word in the museum's text, or it is dropped. The 13-year strip. [Explore](https://missing-years.vercel.app/explore). |
| **Execution** | Live now, no login, {{museum_count}} museums, 375 px first. A {{key_n}}-work answer key with its weak spots stated: [/method](https://missing-years.vercel.app/method). Tests and a source-sentence check on every event. |
| **Presentation** | This page, the 12 gallery cards, the 2-minute video, and a live Zoom demo on the tureen page. |

**Prizes I am aiming at:** the Grand prize, Social Impact (families and researchers can ask museums for the missing years) and Art Advocacy & Curation (it helps museums and curators see where their own records could say more).

[IMAGE: docs/story/cards/10-lens.png — next to step 4, the extension]

[IMAGE: docs/story/cards/03-year-strip.png — next to "Try it in 60 seconds" step 1, or under the judge's map]

---

## Inspiration
A painting by Ingres, *Antiochus and Stratonice*, once belonged to the Paris collector Alphonse Kann. The Cleveland
Museum of Art's own record tells what happened next in one plain line: "Seized by the Germans in 1941." [S8] It was recovered after the war, sold by Kann's heirs, and bought by the museum in 1966.

Museums publish a record like that — who owned each artwork and when — for a reason. Since 1998, countries and US museums
have agreed that art the Nazis took should be identified and the records made public [S1, S3], and US law gives families six
years to file a claim from the day they find their work [S2]. But you can only find it if the record is readable.
Most of these records are long paragraphs of names and places, and I wanted to see what they actually say about
the years 1933 to 1945.

## What it does
Missing Years reads the published ownership histories of European artworks at six museums — the Art Institute
of Chicago, the Cleveland Museum of Art, the National Gallery of Art, the Rijksmuseum in Amsterdam, the Princeton University Art Museum and the Minneapolis Institute of Art — {{works_in_scope}} works in all, and lays out
1933–1945 year by year. The AI has read {{ai_checked_total}} of them so far (random samples, plus the museums' own Nazi-era lists at Cleveland and Princeton). Princeton and Minneapolis ({{puam_scope}} and {{mia_scope}} works) are searchable, but the site does not show their AI labels yet; their sample results are in the method brief.
Each work gets one of four labels:

- **Fully documented** — the text names an owner for every year.
- **Has a gap** — shown in two kinds, because they mean different things: *no owner recorded for all of 1933–45* (the record
  names nobody for any of the 13 years) and *gap between named owners* (an owner before and after, with years missing in between).
- **Mentions seizure or forced sale** — the museum's own text says so; the site shows that sentence.
- **Can't tell** — the text is too vague to place in years (for example "by descent, then a dealer in Paris").

Every work page shows the museum's exact sentence behind each year, a colored strip of the 13 years, and — where
years are missing — an "Ask the museum" button that opens a polite email draft to the address the museum publishes.
Nothing is sent unless the person sends it. An **Explore page** draws every museum and every year as one grid of squares, darker where more works have no owner on record. A **paste-a-text page** reads any ownership text you give it (a quick check with plain rules, no AI, and it says so), draws the 1933–45 strip and shows the sentence behind each block. Every page says the same thing the museums say themselves: a gap is
not proof of wrongdoing [S4]. It only means no record of who owned the work in those years has been published.

## How I built it
- **The data:** all six museums publish their collections as open data [S9]. I pulled the works that look European,
  made before 1946, that have ownership text: {{works_in_scope}} works.
- **AI reads, code decides:** Claude reads each text and lists ownership events — owner, place, years — and must
  copy the exact sentence it used. If that sentence isn't really in the museum's text, the event is thrown out.
  Then plain code, not the AI, builds the 1933–1945 timeline and picks the label, so the same events always give the
  same answer.
- **A second reader as a check:** I wrote a rule-based reader that does the same job with no AI. On {{heldout_n}}
  random works the two agreed on {{heldout_agree_pct}}% of labels. When either one gave a definite label, they
  agreed {{definite_agree}} of {{definite_n}} times.
- **An answer key:** agreement isn't accuracy, so I made a {{key_n}}-work answer key (labelled again from scratch by a second AI
  reading only the written rules, then every disagreement re-checked by a second, careful AI review (not a person)). {{key_gap_agree}} of {{key_gap_said}} "has a gap" calls were right (about 1 in 8 wrong, so read gap rates as upper bounds) — that's the honest number.
  Overall the tool matched the key on {{key_agree}} of {{key_n}}, a sanity check, not an accuracy rate. It is an AI-and-rules key, not a human expert's.
- **Fair numbers:** I ran the AI on random samples from each museum ({{aic_sample_n}} / {{cma_sample_n}} /
  {{nga_sample_n}} works at the first three; {{rijks_sample_n}} each at Rijksmuseum, Princeton and Minneapolis), so the percentages describe each collection, with ranges, not just the cases I picked.
  The AI has read {{ai_checked_total}} works so far.
- **Names, carefully:** owner names are matched to the public ERR Jeu de Paume database and the 1946 Art Looting Investigation
  Unit red-flag list. A match is never shown as a finding: a work with a verified gap and an exact name match gets "a person should
  look closer" ({{look_n}} works). Common names make false matches, so a person must confirm each one.
[IMAGE: docs/story/cards/07-how-it-works.png — here]

- **The site:** Next.js and TypeScript on Vercel, with searchable museum pages and a page for each work.

## Challenges I ran into
The biggest one was honesty, not code. Most texts don't give years, so most works land on "Can't tell":
{{aic_cant_tell_pct}}% at AIC, {{cma_cant_tell_pct}}% at CMA and {{nga_cant_tell_pct}}% at NGA in my samples ({{rijks_cant_tell_pct}}% Rijksmuseum, {{puam_cant_tell_pct}}% Princeton, {{mia_cant_tell_pct}}% Minneapolis, with smaller samples and wide ranges).
Real gaps are rarer and differ by museum. Only some texts are clear enough to decide, so the fairest rate is among the works that can be decided:
of those, {{aic_dec_k}} of {{aic_dec_n}} at AIC have a gap ({{aic_dec_pct}}%, likely range {{aic_dec_lo}}–{{aic_dec_hi}}), {{cma_dec_k}} of {{cma_dec_n}} at CMA
({{cma_dec_pct}}%, {{cma_dec_lo}}–{{cma_dec_hi}}) and {{nga_dec_k}} of {{nga_dec_n}} at NGA ({{nga_dec_pct}}%, {{nga_dec_lo}}–{{nga_dec_hi}}). The samples are small,
so I do not rank the museums. Most of those gaps are the "no owner recorded for all of 1933–45" kind ({{aic_gap_whole_k}} of {{aic_dec_k}} at AIC,
{{cma_gap_whole_k}} of {{cma_dec_k}} at CMA, {{nga_gap_whole_k}} of {{nga_dec_k}} at NGA); only {{aic_gap_between_k}}, {{cma_gap_between_k}} and {{nga_gap_between_k}} are gaps between named owners. As a share of every work in the samples: {{aic_gap_pct}}% at AIC (range {{aic_gap_lo}}–{{aic_gap_hi}}), {{cma_gap_pct}}% at CMA
({{cma_gap_lo}}–{{cma_gap_hi}}) and {{nga_gap_pct}}% at NGA ({{nga_gap_lo}}–{{nga_gap_hi}}). Cleveland's own Nazi-era flag does not point to
more gaps: {{cma_flag_gap_or_seizure}} of {{cma_flag_checked}} flagged works ({{cma_flag_pct}}%) vs {{unflag_pct}}% of ordinary ones. No difference is detectable; flagged works are more often fully documented, which fits "researched".
Princeton also publishes two Nazi-era lists; the AI read all {{puam_list_n}} works on them: {{puam_list_hit}} ({{puam_list_pct}}%) have a gap or seizure line and {{puam_list_cant_pct}}% are "can't tell". The museum does not explain the list names, so I treat a listing as "researched", not as a finding. I decided to show that plainly instead of guessing years the museum never wrote. Wording was the second challenge:
the site never calls a work looted or stolen. It says "seized" only when the museum does, and quotes the sentence.

## Accomplishments that I'm proud of
- {{seizure_total}} works where the museum's own text says the work was seized or sold under force, each shown with
  the museum's words.
- Every label can be traced back to a sentence the museum published.
- A check I can show, with its weak spots stated: two readers, a {{key_n}}-work answer key ({{key_gap_agree}} of {{key_gap_said}} gap calls right), and a
  source-sentence test the AI must pass on every event (in the check set it had to throw out {{dropped_not_verbatim}}).
- A name match that refuses to accuse: only {{look_n}} works get the "a person should look closer" flag.

## What experts told me, and what I changed
[IMAGE: docs/story/cards/08-expert.png — here]

- A provenance researcher gave me advice by email. Paraphrased, no name (I do not have permission to quote): it is good that the project says a gap is not proof of wrongdoing. Name matching against public lists gives many false matches, because names are common and spelled in different ways, so every match must be confirmed by a person.
- A museum professional gave me advice by email. Paraphrased, no name (I do not have permission to quote): online records are incomplete and research is ongoing; each museum writes its records in its own way; and I should ask each museum about its own data. I have not changed the reader for this yet; it is on my list under "What's next".
- **Professor Johanna Drucker (UCLA Graduate School of Education & Information Studies)** replied by email on Dec 20 2026 and gave written permission to quote her. She wrote: "This is an impressive project, very sophisticated in terms of data, statistics, processing, and concept." and "the project falls squarely into the digital art history category." She said provenance AI is not her own technical area, so this is not a review of my labels.
- **What I changed:** a name match is never shown as a finding. It only becomes "a person should look closer", and only for works that also have a verified gap ({{look_n}} works). No expert has checked my labels yet; my answer key is AI plus rules, and I have asked provenance researchers to review it.

[IMAGE: docs/story/cards/09-explore.png — after the numbers]

## What I learned
Gaps aren't rare because history is tidy; they're hard to see because the records are vague. "Can't tell" is a
finding, not a failure. And an AI is much easier to trust when it has to show its source and plain code makes the
final call.

## What's next for Missing Years
- Ask each museum how it writes its records, teach the reader those rules, and say on the site that records are incomplete and differ by museum.
- Get a human-checked answer key from provenance researchers, so I can report accuracy from experts.
- Fix the "purchased from" mistake (it dropped the seller in {{key_gap_wrong}} of {{key_gap_said}} gaps in the key) and test it on fresh works.
- Run the AI on every work, not only the samples, and add the Getty as a seventh museum (not on the site yet).
- Share the data and a short method paper with researchers who want to use it.

## Built with
Claude Code (Anthropic) to build the app · Claude (Sonnet, through `claude -p`) to read the ownership texts ·
Next.js · React · TypeScript · Tailwind CSS · Zod · Vitest · Playwright · Vercel · Node.js ·
open data from the Art Institute of Chicago, the Cleveland Museum of Art, the National Gallery of Art, the Rijksmuseum, the Princeton University Art Museum and the Minneapolis Institute of Art.

## Credits and prior work
- **Prior work I learned from, not code I copied:** Mariani, F. (2023), *Structured Provenance Events Dataset from
  the Art Institute of Chicago*, Zenodo, CC BY 4.0 [S6] — turned AIC ownership texts into structured events. It does
  not look at 1933–1945 gaps; I did not use its code or data. Missing Years is a new project, built for InnovArt 2027.
- **Related tool:** Santa Clara University's AI tool over the ERR Jeu de Paume records (2026) [S5, S5b]. It answers questions about one database of seized art; Missing Years reads museum records instead.
- **Data:** Art Institute of Chicago API, Cleveland Museum of Art Open Access, National Gallery of Art open data,
  Rijksmuseum, Minneapolis Institute of Art (all CC0), and Princeton University Art Museum's open API and data dump (no licence stated; used as its documentation invites; I have not yet asked the museum to confirm) [S9]. Opening image: Ingres, *Antiochus and Stratonice*, Cleveland Museum of Art, 1966.13, CC0 [S8].
- **Fonts:** Newsreader and Public Sans (SIL Open Font License).
- **Background:** Washington Conference Principles (1998) [S1], HEAR Act (2016) [S2], AAM Nazi-era guidelines [S3],
  CMA Nazi-era provenance page [S4].

## Short version (for the "elevator pitch" box, under 200 characters)
Missing Years reads museum ownership records for 1933–1945 and shows, year by year, where no owner is named — with the
museum's own sentence behind every year.
