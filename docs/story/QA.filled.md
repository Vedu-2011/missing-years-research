# Missing Years — 25 hard judge questions (round-2 numbers)

Numbers here are double-brace placeholders. Run `node docs/story/scripts/fill-talk.mjs`; read **QA.filled.md** before the talk.
Answer rule: say the short answer first (one or two sentences), then stop. Offer the detail only if they ask.
Never say "looted" or "stolen" about a work unless the museum's own text says so — then quote it.

---

**1. Isn't this accusing museums of holding looted art?**
No. A gap means the museum's own text doesn't say who owned the work for some of those years. That is not proof of
anything — every page on the site says so, and the Cleveland Museum of Art's own Nazi-era page says the same thing.
I only use the word "seized" when the museum's own text uses it, and I show their sentence.

**2. How do you know the AI is right?**
I don't trust it alone. The AI must copy the exact sentence it used; if the sentence isn't in the museum's text, the
event is thrown out (0 were thrown out in the check set). Then plain code, not the AI, builds the
timeline and picks the label. A second reader written as rules checked the same 60 random works: they agreed
on 93% of labels. Honest part: when either reader gave a definite label, they agreed 12
times out of 16. Agreement isn't accuracy, so I also made an answer key: 60 works, picked to include every label, labelled again from
scratch, then every disagreement re-checked by a second, careful AI review (not a person). 14 of 16 "has a gap" calls were right (about 1 in 8 wrong, so read gap rates as upper bounds); the
2 misses dropped the seller in "purchased from". Overall the tool matched the key on 58 of 60, a sanity check, not an accuracy rate.
The key was made by AI and rules, not by a human expert; a human check is next.

**3. Why do most works say "Can't tell"?**
Because most museum texts don't give years. "By descent, then a dealer in Paris" can't tell you who owned it in 1938.
In my random samples, "Can't tell" was 73% at AIC (range 68–77), 90% at CMA
(86–93) and 83% at NGA (78–87). I think that's the real finding: the records are too vague to check, and I say so
instead of guessing.

**4. Which museums, and why not more?**
6 museums that publish ownership history as open data anyone can download: the Art Institute of Chicago, the
Cleveland Museum of Art, the National Gallery of Art, the Rijksmuseum, the Princeton University Art Museum and the Minneapolis
Institute of Art. The method works on any museum that publishes text; adding one is a new importer, not a new app. The Getty
is next. It is not on the site yet, so I don't count it.

**5. What would a museum actually do with this?**
Use it as a to-do list. It shows which works have years with no owner named, and the exact sentence that caused it.
Their researchers can fill the gap or add years to vague lines. Work pages with missing years have an "Ask the
museum" button: it opens a short, polite email draft to the address the museum publishes, and nothing is sent unless
the person sends it.

**6. Museums already flag these works. What's new?**
The Cleveland Museum of Art has a Nazi-era list I could check work by work (Princeton has two lists, covered in the Devpost write-up) (463
works in my scope). The AI checked all 463: 20 (4.3%, range
2.8–6.6) came out "Has a gap" or "Mentions seizure", 384 "Can't tell", and
59 fully documented. Cleveland works that are NOT on the list: 13 of 290
(4.5%, range 2.6–7.5) have a gap or seizure line. I can't detect a difference. But 13% of flagged works are fully documented against 5% of unflagged, which fits "the museum
researched this", not "there is a gap". Theirs is "worth a look", mine is "what the text says about each year". The Art Institute has no public per-work list, and the National Gallery's list blocked my
downloader, so I didn't compare those.

**7. Who else has done this?**
Two I credit. A 2023 project (Mariani) turned the Art Institute's ownership texts into a structured dataset with code.
Santa Clara University has an AI tool for the Jeu de Paume records (2026). Mine is different: 6
museums at once, one rule for the 1933–1945 years, and every label tied back to the museum's exact sentence.

**8. How many works did you check?**
72,352 works that look European, made before 1946, have ownership text. The AI read 18,039 of them so far,
including random samples per museum so the percentages are fair. The rule reader covers all of them; the AI pass on
everything is next. The rule reader alone over-counts gaps (about 2×), so only AI-checked works get a verified label.

**9. How sure are those percentages?**
They're from random samples (works made 1500–1945, not held by the museum the whole 1933–45 window), so I give a range.
AIC: 11.3% had a gap (range 8.7–14.6%, 450 works). CMA: 4.3%
(2.5–7.3%, 300 works). NGA: 2.7% (1.4–5.2%, 300 works).
AIC's range is above both of the others; CMA and NGA can't be told apart. These are rates over all works, so they depend on how much each museum writes down. They are not a ranking of museums. About 1 in 8 gap calls was wrong in my key (2 of 16), so read them as upper bounds.

**10. What did it cost?**
About 152.4 dollars of AI calls, as logged by the command-line tool, under a cap I set before starting. The
counting, timeline and labels are plain code and cost nothing to rerun.

**11. Couldn't the AI make up a seizure?**
It can't add one that isn't in the text: every event must quote the museum's exact sentence, and I check that
sentence is really there. The 34 works I list under "Mentions seizure or forced sale" each show the
museum's own words.

**12. Isn't putting owners' names online a privacy problem?**
Every name shown is already published by the museum on its own page. I don't add names or guess identities.

**13. What if a museum says you're wrong?**
Then I'd want to know. If their text is wrong or old, they fix it and my next import picks it up. If my reader is
wrong, the work page shows the sentence, so anyone can see the mistake, and I fix the rule.

**14. Why stop at 1945? Why start at 1933?**
That's the "covered period" in the US law on Nazi-era art claims (the HEAR Act, 2016): Jan 1, 1933 to Dec 31, 1945 —
from the Nazis taking power to the end of the war. (The US museum guidelines look a little wider, 1932–1946.) The 2016 law was set to end on Jan 1, 2027, but a 2026
update, the HEAR Act of 2025, removed that end date — so the six-year window still applies.

**15. What's next?**
Three things: a human-checked answer key from provenance researchers; fix the "purchased from" mistake and test it on fresh
works; and run the AI on every work, not just the samples. The name match against the Jeu de Paume records is built; it only
ever says "a person should look closer".

**16. You matched names against the Jeu de Paume database. Isn't that an accusation?**
No, and it's not a finding. Names repeat and spellings differ, so a match can be a different person. A provenance researcher
told me every such match needs a person to confirm it against the records, and I agree. The database lists victims, dealers and others alike, so a match does not say which way it cuts. Only a work with a
verified gap AND an exact (not just initials) name match gets the "a person should look closer" flag: 6 works out of
18,039 AI-checked. One example: Hermann Goldschmidt on the Writing Casket. I show the museum's sentence and the
database link, and say nothing more. (Never name or describe the researcher: permission was not given.)

**17. What are the weak spots?**
(1) The answer key is AI + rules, not a human expert, and only 60 works, picked to include every label, so it is a sanity check, not an accuracy rate. (2) My reader drops the seller in "purchased
from X", so a few "has a gap" calls are false: 14 of 16 were right in the key. I did not change the
rules after testing, to keep the test honest. (3) Most works (72,352) have only the rule reader's label, which over-counts
gaps, so I only show verified labels. (4) The National Gallery's own Nazi-era list blocked my downloader, so I compared only Cleveland and Princeton.
(5) Three Cleveland "seizure" works quote only "In possession of the Nazis", so the site shows a softer line for them.

**18. Did a person check the labels?**
Not yet. Every check so far was AI plus rules: a second reader written as rules, and a second, careful AI review of every disagreement. No human has made an answer key. That is the next step, and I've asked provenance researchers for help. Until then, read my numbers as a sanity check.

**19. Is this just AI guessing?**
No, and here's why. The AI can only copy: each event must quote a sentence that is word for word in the museum's text, or it is dropped (0 were dropped in the check set). The label, the timeline and every square on Explore come from plain code, not the AI. Where the text is vague, the answer is "Can't tell", not a guess. What the AI can still get wrong is reading a sentence, and that's the 1-in-8 on my key.

**20. What about false gaps?**
They exist. On my 60-work key, 14 of 16 "has a gap" calls were right, so 2 were false. The cause I found: "purchased from X" where the reader dropped X as the owner. I didn't change the rules after testing, to keep the test honest. So read every gap rate as an upper bound, and the work page shows the sentence so anyone can spot a false gap.

**21. What is the Explore page showing?**
One row per museum (6 rows), one square for each year from 1933 to 1945. A square's shade and number is the share of that museum's sampled works with no owner on record that year. It's built from the same labels as everything else, over 1,950 sampled works. Click a square to see the works, then open one to the museum's own sentence.

**22. Does a dark square mean something happened that year?**
No. It means more of the sampled works have no owner on record for that year. That can be a museum that writes less, or an old record nobody has updated. It's a place to look, not a finding, and the page says a gap is not proof of anything. It's a sample, not every work, so it can't rank museums.

**23. Is there a paper? Was it peer reviewed?**
I wrote a book chapter and a four-page short paper about the method and results. They're drafts: no peer review, no publisher. Every number in them comes from the project's data files, and they say plainly that no human expert has built an answer key yet.

**24. Could a family use this to claim a work?**
Not by itself. It points to works where a museum's text has no owner for some years, and shows the museum's sentence. It is not legal advice and not a finding that anything was taken. The next step for a family is the museum's own provenance contact, which the "Ask the museum" button points to, and a researcher. A US law (the HEAR Act) gives six years from when a family finds a work and their claim [S2]; this tool is only meant to help with the finding.

**25. Can anyone rerun it? What if the museum's data changes?**
Yes. The data is open data from six museums, pulled on one date and saved. Counting, timelines, labels and the Explore squares are plain code and cost nothing to rerun; only a new AI read costs money (about 152.4 dollars so far). If a museum updates its text, the next import picks it up, and the numbers on the site change with it.
