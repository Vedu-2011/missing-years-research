# Missing Years — live talk v4 + /explore (about 7 min) + Q&A (3 min)  · round-2 numbers · tailored per JUDGES.md

For: Vedhanth, live on Zoom, Sun Jan 3 2027 (InnovArt). Camera on, screen share the slides (slides.html, arrow keys).
This file has double-brace placeholders (like works_in_scope in braces). Never read numbers off this file — run the fill script and read **TALK.filled.md**:

```
node docs/story/scripts/fill-talk.mjs      # TALK.md -> TALK.filled.md, slides.src.html -> slides.html
```

It stops with an error if a number is missing. Every number comes from the computed stats (talk-keys.json says which key);
every outside fact comes from SOURCES.md (marked [S1]… — don't say the brackets out loud).

Pace: 150 words a minute (v3). The timestamps below are computed at that pace from the spoken words (stage directions and headings not counted); the demo is about 45 seconds of clicking and talking. Total with every line: about 9:00 by word count (demo clicks included). That is too long for 7 minutes plus Q&A, so cut hard: with every cut-if-long bit dropped, including /explore and the chapter line, it is about 7:00. Better: use TALK-7min.md as the main script and only borrow the /explore beat from here. If the Zoom starts late, drop /explore first. (Timing is a word-count estimate at 150 wpm, not measured out loud; rehearse with a timer.)
Slide numbers in **[brackets]** are the slide names; the deck has extra slides (6b, 5b, 8b, 9b), so the counter can show a higher number than the name — go by the name. If you run long, cut the lines marked *(cut if long)*.

Before the slot: load the live site 2 minutes early, with three tabs already open — the Ingres page, one "Can't tell" page, and /explore (check that it shows all {{explore_museums}} rows).
If the live site already shows the Writing Casket (Cleveland 1941.63), open that instead of the Ingres page for the demo; if not, the slides carry it.

Who said what: the line about "a provenance researcher" is a paraphrase of an email reply. Say only that role, nothing else about who it was
(permission to name or quote was not given).

---

## 0:00 — The opener **[Slide 1 — one sentence]**

This is the whole ownership history of a small sculpture in the Cleveland Museum of Art. It's called the *{{casket_title}}*.
Here is everything the museum says about who owned it:

**"{{casket_sentence}}"**

That's it. Nothing before 1941. My tool reads that and says: **has a gap — {{casket_gap_first}} to {{casket_gap_last}}.**

**[Slide 2 — look closer]**

And then it did something I want to be careful about. That name, {{casket_name}}, also appears in a public database of the
records the Nazis kept in Paris [S7] (the ERR Jeu de Paume files). Is it the same person? I don't know. It's a common name, and it's only a name match: no dates, no place. Also, a gap before a 1941 purchase is ordinary. And that database lists victims, dealers and others alike, so a match doesn't say which way it cuts.
A provenance researcher told me that every name match like this has to be checked by a person,
because of common names and different spellings. I agree. So the site never says "this was taken".
It says: **a person should look closer.** Of the **{{ai_checked_total}}** works the AI has read, only **{{look_n}}** get that flag.

That's the idea, and it's about viewing and analyzing art: the topic on InnovArt's list called ownership of art. Every artwork has a life story, who owned it and when. Most museum records leave pages out, and this tool shows where. It's for researchers, museums, and families looking for a lost work.

## 1:30 — The problem **[Slide 3 — what a good record looks like]**

Now a painting by Ingres, also in Cleveland. Its record says: **"Seized by the Germans in 1941."** [S8]
Owner by owner, year by year. That's a good history. Most don't read like either one, and researchers read them one at a time.

**[Slide 4 — why 1933 to 1945]**

From 1933 to 1945, the Nazi regime took art from families across Europe. Governments and museums agreed it should be found and
its history made public [S1, S3]. A US law, the HEAR Act, gives a family six years from the day they find their art to claim it [S2, S2b].
You can't ask for something you can't find.

Six museums publish these histories as open data [S9]: Chicago, Cleveland, the National Gallery, the Rijksmuseum in Amsterdam, Princeton and Minneapolis. I picked out **{{works_in_scope}}** European works made before 1946 that have one.
But they're long paragraphs, and a person has to read every one.

## 2:26 — What I built **[Slide 5 — AI reads, code decides, check]**

So I built Missing Years. **One: AI reads.** Claude pulls out who owned it and when, and must copy the exact sentence.
**Two: code decides.** No word-for-word sentence, no event. Then plain code, not AI, lays the owners on a 1933 to 1945 line and picks one of four labels: fully documented, has a gap,
mentions seizure or forced sale, or can't tell.

**[Slide 5b — the check]**

**Three: check.** A second reader with no AI, only rules, agreed with the first on **{{definite_agree}} of {{definite_n}}**
works, whenever either gave a real answer. But two readers agreeing isn't accuracy. So I made an answer key: **{{key_n}}** works picked to include every label,
labelled again from scratch. The number that matters is the gap calls: **{{key_gap_agree}} of {{key_gap_said}}** were right. About 1 in 8 was wrong, so read my gap rates as upper bounds.
The misses dropped the seller in "purchased from". The key was made by AI and rules, not a human expert, so it's a sanity check, not an accuracy rate. A human check is next. *(cut if long: Overall the tool matched the key on {{key_agree}} of {{key_n}}.)*

## 3:34 — LIVE DEMO moment **[Slide 6 — LIVE DEMO → switch to the browser]**

Say: "This is live, built with Claude Code. You can try it. It reads any museum's ownership text."

**DEMO = the /try page ("Read any ownership text"). Tab already open. Exact clicks, about 45 seconds:**
1. Click the big box. Paste ONE real museum text (it is on your clipboard before you start: the Cleveland "Mentions seizure" example text; fallback = the button "The museum mentions a seizure").
2. Click **Read this text**.
3. Point at the label, then the year bar with the 1933–1945 strip, then one sentence under "Sentences I used".
4. Do NOT click anything that opens mail. Back to slides, → twice (skip 6b).

*(After the click, say it plainly.)*

I pasted the museum's own words. In a second it lays the owners on a line, and the strip is 1933 to 1945. Under the bar is the exact sentence behind every block, so you can check me.
This quick reader uses plain rules only, no AI, and the page says so. The labels you will see next used two readers.

*(Optional, only if under 6:40: paste a second text with "by descent" and no years and say "and here's a can't tell: there is nothing to check.")*

*(If the site or Wi-Fi fails: say "here's a sketch of the same page" and show Slide 6b.)*

## 4:51 — The honest result **[Slide 7 — most of it is too vague to tell]**

Here's what surprised me. I expected lots of gaps. The biggest finding is something else: most of these histories are
too vague to tell. In random samples, **{{aic_cant_tell_pct}} percent** of Art Institute works, **{{cma_cant_tell_pct}}** at Cleveland and
**{{nga_cant_tell_pct}}** at the National Gallery. I can't say why. "Private collection, Europe" with no years is something nobody can check.

**[Slide 8 — gaps]**

Clear gaps are rarer. At the Art Institute, **{{aic_gap_pct}} percent** of the works I sampled had one, with a range of
**{{aic_gap_lo}} to {{aic_gap_hi}}**. At the National Gallery, **{{nga_gap_pct}} percent**, range **{{nga_gap_lo}} to {{nga_gap_hi}}**. Chicago's is higher than both others. Cleveland is **{{cma_gap_pct}}**, and Cleveland and the National Gallery can't be told apart. *(cut if long)* Three newer museums were checked with smaller samples of **300**: the Rijksmuseum at **{{rijks_gap_pct}}**, Princeton at **{{puam_gap_pct}}** and Minneapolis at **{{mia_gap_pct}}**. Their ranges are wide, so I don't compare them. *(end cut)* That depends on how much each museum writes down, so it's not a ranking of museums. In **{{seizure_total}}** works the museum's own text says the Nazis seized, held, or forced the sale.
I quote those words. I never call anything "looted" myself. A gap is not proof of anything [S4].

**[Slide 8b — a flag means researched]**

One more surprise. Cleveland publishes its own list of Nazi-era works. The AI checked all **{{cma_flagged_in_scope}}** on it. **{{cma_flag_gap_or_seizure}}**, or **{{cma_flag_pct}} percent**,
have a gap or a seizure line. For ordinary Cleveland works, not on the list, it's **{{unflag_pct}} percent**. I can't detect a difference. But flagged works are far more often fully documented, **{{cma_flag_fd_pct}} percent** against **{{unflag_fd_pct}}**. That fits "researched", not "gap".

**[Slide 8b — Princeton's list]**

Princeton has a list too. I'd expect its list to hold the worrying works. It doesn't stand out: **{{puam_list_pct}} percent** of listed works have a gap or seizure line, against **{{puam_unlisted_pct}}** of unlisted ones, and the data can't tell those apart (difference {{puam_diff_lo}} to +{{puam_diff_hi}} points). A list is not a finding either way.

**[Slide 9b — /explore: see it year by year]** *(cut if long; if the site is up, do this live in the browser, about 20 seconds)*

You can also see this year by year. On the site there's a page called Explore. One row per museum, **{{explore_museums}}** rows, one square for each year from 1933 to 1945. The darker the square, the bigger the share of that museum's sampled works with no owner on record that year. Those are **{{explore_sample_total}}** sampled works in all. Click a square and you get the list of works, and each one opens to the museum's own sentence. A dark square is a place to look, not an answer: a museum that writes less looks darker. *(end cut)*

## 6:20 — What it's for **[Slide 9 — who it helps]**

A to-do list for researchers, sorted by where the record is thinnest. For museums, adding years to "by descent" turns a "can't tell" into something anyone can check.
For families, one search instead of six websites. *(cut if long: starts here)* In 1999 the American museum association said it would look into an internet tool for this [S3]. This is a small version.

## 6:34 — What's next, and the close **[Slide 10 — next]**

**Show the extension (15 s, no live click needed): on a museum's own object page, a small panel shows this same 1933–1945 strip and the museum's line. It reads only the page address. Say: "It's a free Chrome extension, so you don't have to come to my site."** *(card 10; the lens is live at https://missing-years.vercel.app/lens, with the install steps and zip download)*

Next: a human answer key from real provenance researchers, a fix for the "purchased from" mistake, and more museums. The Getty is the next one, and it isn't on the site yet.
I've also written it up as a book chapter and a four-page paper. They're drafts, not peer reviewed. *(cut if long)*
The data is free to use. If you study this, email me.

**[Slide 11 — close]**

"Seized by the Germans in 1941." A museum wrote that down, so anyone can follow that painting. For the casket, the record starts in 1941.
For most works, the sentence isn't there yet. Missing Years shows where it's missing. Thank you.

**[Slide 12 — links + "Questions?"]**

---

## Q&A — 3 minutes (full answers in QA.md)

Rules for Q&A:
- Answer in one or two sentences, then stop. If you don't know: "I don't know yet — here's how I'd find out."
- Never say "looted" or "stolen" about a specific work unless you're reading the museum's own words.
- Numbers: only the ones in TALK.filled.md. Always give the range with a sample percent.
- Never name or describe the researcher. "A provenance researcher" is all I say.

The eight most likely questions (practice these out loud):
1. **"Isn't this accusing museums?"** — No. A gap means no record for those years, not wrongdoing. Museums asked for this
   research themselves [S1, S3], and Cleveland already publishes a list like this [S4]. Cleveland's flagged works show gaps about as often as
   its other works ({{cma_flag_pct}}% vs {{unflag_pct}}%, wide ranges), but are far more often fully documented, which fits "researched". The tool also shows "fully documented".
2. **"How do you know the AI is right?"** — It can't invent facts: every event must quote a sentence that's really in the text,
   or it's dropped. Code makes the label. On my {{key_n}}-work answer key, {{key_gap_agree}} of {{key_gap_said}} "has a gap" calls were right (about 1 in 8 wrong, so read gap rates as upper bounds).
   The key was made by AI and rules, not a human expert. It's a sanity check, not an accuracy rate. A human key is next.
3. **"Is the name match a finding?"** — No. Common names and spellings give false matches, so every one needs a person to confirm it. Only {{look_n}} works get the "look closer" flag.
4. **"Why only six museums?"** — They publish ownership history as open data I could use. The Art Institute, Cleveland and the National Gallery have the largest samples; Rijksmuseum, Princeton and Minneapolis were read with 300-work samples. Adding a museum is a data step, not a new app.
5. **"What's new here — hasn't AI done this?"** — A 2023 dataset turned Art Institute histories into structured events [S6],
   and Santa Clara built a chatbot over the records of art the Nazis seized in Paris [S5]. Mine checks museums' own histories for the 1933–45 years,
   quotes every source sentence, and says "can't tell" when it can't.
6. **"Is this just AI guessing?"** — No. The AI only copies sentences; if a sentence isn't word for word in the museum's text, the event is dropped. Plain code makes the label and the Explore squares. Where the text is vague, it says "Can't tell".
7. **"What about false gaps?"** — Real. In my key, {{key_gap_agree}} of {{key_gap_said}} "has a gap" calls were right, so about 1 in 8 is false, mostly a dropped seller in "purchased from". Read gap rates as upper bounds.
8. **"Did a person check it?"** — Not yet. Every check so far was AI plus rules, including a second careful AI review. I have no human answer key. That's the next step.
