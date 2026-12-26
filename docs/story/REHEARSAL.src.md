# REHEARSAL — Missing Years (read big, one page)
Zoom, Sun Jan 3 2027, about 7 AM PT. 10 min total: talk about 6½–7 min, Q&A about 3. Slides: slides.html (arrow keys). Fill script: `node docs/story/scripts/fill-talk.mjs`.

## OPENING LINE (say it slowly)
**"This is the whole ownership history of a small sculpture in Cleveland. Here is everything the museum says."**

## 6 BEATS — one number each
1. **Casket** → gap **{{casket_gap_first}}–{{casket_gap_last}}** (museum record is one sentence)
2. **Look closer** → only **{{look_n}}** of **{{ai_checked_total}}** works get the flag ("a person should look closer", never "taken")
3. **Scale** → **{{works_in_scope}}** works at six museums have a history; a person reads each one
4. **Check** → **{{key_gap_agree}} of {{key_gap_said}}** gap calls right on my answer key (1 in 8 wrong: gap rates are upper bounds)
5. **Most is vague** → **{{aic_cant_tell_pct}}%** can't-tell at the Art Institute; clear gaps **{{aic_gap_pct}}%** (range {{aic_gap_lo}}–{{aic_gap_hi}})
6. **Flagged = researched** → Cleveland's list: **{{cma_flag_pct}}%** gap/seizure vs **{{unflag_pct}}%** others; fully documented **{{cma_flag_fd_pct}}%** vs **{{unflag_fd_pct}}%**

## DEMO (about 45 sec, at about 3:34) — the /try page
1. Say: "This is live, built with Claude Code. You can try it: it reads any museum's ownership text."
2. Tab already open on **/try**. Click the big box, paste ONE real museum text (on the clipboard before you start; fallback: click the button "The museum mentions a seizure").
3. Click **Read this text**.
4. Point: the label, the year bar with the 1933–1945 strip, one sentence under "Sentences I used". Say "plain rules only, no AI, the page says so".
5. Don't click anything that opens mail. Back to slides, → twice (skip 6b).
Before the slot: open /try, test once with the fallback button, then clear the box. Check the page loads (not 404) at 6:45 AM. Site down? Say "here's a sketch of the same page" and show Slide 6b.

## CLOSING LINE
**"For most works, the sentence isn't there yet. Missing Years shows where it's missing. Thank you."**

## 5 LIKELY QUESTIONS — one sentence each
1. **Accusing museums?** No. A gap means no record for those years, not wrongdoing; museums asked for this research.
2. **Is the AI right?** It must quote a real sentence or the event is dropped; code makes the label; {{key_gap_agree}} of {{key_gap_said}} gap calls matched my key, which AI and rules made, not a human expert.
3. **Is a name match a finding?** No. Common names give false matches; only {{look_n}} works get the flag and a person must confirm.
4. **Why six museums?** They publish ownership history as open data I may use; three have 300-work samples only; adding one is a data step.
5. **What's new?** Not a chatbot over seized-art records; it starts from museums' own histories, quotes every sentence, says "can't tell" when it can't.
Never: who the researcher is (say only "a provenance researcher"). Never "looted" unless reading the museum's words. Don't know? "I don't know yet; here is how I'd find out."

## IF ZOOM SCREEN SHARE FAILS
1. Say: "My screen share dropped; I'll keep going." Try once (Share → Window → browser). Max 20 seconds.
2. Still no: open **slides.pdf** (docs/story/slides.pdf) on your phone/second device, or send it in chat. Hold the phone to the camera or read from it; say the slide names out loud.
3. No demo: use Slide 6b ("a sketch of the same page"). Talk on; the numbers are on slides 7–8b.
4. Keep slides.pdf and brief.pdf in the Zoom chat-ready folder before 6:45 AM.

## DECK + SPEAKER VIEW + RUNNING LATE (added Dec 18, deck v5)
- Deck: slides.html, 12 slides. **B** = backup slide (sketch of the work page) and B again = back. **F** = full screen.
- Two windows on Zoom: share window 1 = `slides.html` (audience). Window 2 = `slides.html?notes` (only you see it): current slide, next slide, notes, a timer. Keys in window 2 move window 1 too (same browser, same computer). **T** starts/pauses the timer, **R** resets it. It turns amber at 6:30 and red at 7:00.
- Three timed talks (150 words a minute, demo clicks counted): **TALK-7min.filled.md** (6:53, on time) · **TALK-6-30.filled.md** (6:36, a little late) · **TALK-5min.filled.md** (4:55, badly late: 30-second demo, no Princeton list). Check timing: `node docs/story/scripts/talk-timing.mjs`.
- Rule of thumb: at the demo slide (slide 7) the speaker view says "aim to be here by 3:34". If your timer shows 4:30 or more, switch to the 6:30 version from here; 5:30 or more, go to the 5:00 version's "honest result" part.
