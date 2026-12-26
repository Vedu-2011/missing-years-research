# Missing Years — demo video v2 (2:30)

Numbers are double-brace placeholders. Run `node docs/story/scripts/fill-talk.mjs` and use **VIDEO-v2.filled.md**.
Every number's source is in NUMBERS.md. Never read a number off this file.
Voice: AI voiceover is allowed for this video (planner's job note, Dec 18). Vedhanth still decides before it is used (DSH rule: ask before using an AI voice).
Live site: https://missing-years.vercel.app (the work, method, try, data and questions pages returned 200 on Dec 19 2026). Record at 1920x1080 and burn the caption text in.
Pace: about 150 words a minute. The spoken text below is about 370 words, so it fits 2:30.
Wording rules: "gap" means "no record of who owned it for these years". Never say looted or stolen. A gap is not proof of wrongdoing.

Story in one line: one real work with a 1933–45 gap, how the app finds it, six museums, the honest "can't tell", then the data for researchers.

---

## Beat 1 — 0:00–0:20 — The question
**Shot:** https://missing-years.vercel.app (home page, top, no scrolling). Slow zoom on the title.
**Caption:** "Who owned this, and when? 1933–1945"
**Voice:** Museums publish who owned each artwork, and when. I wanted to see what those records say about 1933 to 1945, when the Nazi regime took art from families across Europe. Most of these records are long paragraphs. Hardly anyone can read them all.

## Beat 2 — 0:20–0:50 — One real work
**Shot:** https://missing-years.vercel.app/work/cma/149041 — the covered tureen at the Cleveland Museum of Art. Hold on the 13-year strip (1933–1945), then on the museum sentence under it.
**Caption:** "A real work: Covered Tureen on Stand, Cleveland Museum of Art" · "13 of 13 years: no owner on record"
**Voice:** Here is one work. A covered tureen at the Cleveland Museum of Art. Look at the strip. It shows the thirteen years from 1933 to 1945, and for every one of them the museum's text names no owner. That is a gap. A gap is not proof of wrongdoing. Often it is lost paperwork. It only shows where a record could say more. The page also notes one name match, which is never a finding: it only says a person should look closer.

## Beat 3 — 0:50–1:25 — How the app finds it
**Shot:** https://missing-years.vercel.app/method — scroll slowly past the steps ("AI reads, code decides, check"). End on the answer-key numbers.
**Caption:** "AI reads → code decides → checked" · "No word-for-word sentence, no event"
**Voice:** Claude, an AI, reads each ownership text and must copy the exact sentence it used. If that sentence is not in the museum's text, the event is thrown out. Then plain code, not the AI, picks one of four labels. I checked it against an answer key of {{key_n}} works, made by a second AI reading only the written rules. On "has a gap" calls, {{key_gap_agree}} of {{key_gap_said}} were right. That key is AI and rules, not a human expert.

## Beat 4 — 1:25–1:50 — Six museums
**Shot:** https://missing-years.vercel.app/museum/aic, then /museum/cma, /museum/nga, /museum/rijks, /museum/puam, /museum/mia — one second each, fast cuts. End on the home page search box (https://missing-years.vercel.app/#search).
**Caption:** "{{museum_count}} museums · {{works_in_scope}} European works made before 1946" · "AI has read {{ai_checked_total}} so far"
**Voice:** The app covers {{museum_count}} museums: Chicago, Cleveland, the National Gallery, the Rijksmuseum, Princeton and Minneapolis. That is {{works_in_scope}} European works made before 1946 that have an ownership text. The AI has read {{ai_checked_total}} of them so far, and every page says whether a work has been read. A seventh museum, the Getty, is next. It is not on the site yet.

## Beat 5 — 1:50–2:10 — The honest "can't tell"
**Shot:** https://missing-years.vercel.app/museum/aic — the label chart, "Can't tell" highlighted. Then one "Can't tell" work page.
**Caption:** "Most records are too vague: {{aic_cant_tell_pct}}% can't tell at Chicago, {{cma_cant_tell_pct}}% at Cleveland, {{nga_cant_tell_pct}}% at the National Gallery (random samples)"
**Voice:** The honest result is that most records are too vague to place in years. In my random samples, {{aic_cant_tell_pct}} percent of Chicago works, {{cma_cant_tell_pct}} percent at Cleveland and {{nga_cant_tell_pct}} percent at the National Gallery come out as "can't tell". I show that instead of guessing years the museum never wrote.

## Beat 6 — 2:10–2:30 — For researchers
**Shot:** https://missing-years.vercel.app/data (download buttons, codebook, how to cite), then https://missing-years.vercel.app/questions. End on the home page title.
**Caption:** "Open data · method paper · open questions" · "missing-years.vercel.app"
**Voice:** The data, a codebook and a short method paper are open for researchers, along with questions I cannot answer alone. Only {{look_n}} works get a note that says a person should look closer, because a name match is never a finding. If you research provenance, I would like your help.

---

## Checks before recording
- Every URL above loads (200) and the tureen page still shows 13 of 13 years with no owner.
- Run fill-talk.mjs right before recording; if any number changed, redo that line's caption and voice.
- The Getty line stays "next, not on the site yet" until Getty labels are live. Cut the line if that stops being true.
- The caption count ({{ai_checked_total}}) comes from the reader data. The live site's stats.json still shows fewer (Princeton and Minneapolis labels are not deployed yet). Check the live number on recording day and say "the AI has read" only with a number the site can back up, or deploy those labels first.
- Voice and captions must not say "by hand", "I read" or "a person checked": the answer key and second checks are AI plus rules.
