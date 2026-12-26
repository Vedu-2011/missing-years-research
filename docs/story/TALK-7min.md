# Missing Years — the 7:00 talk (full version) · 150 words a minute
Pick this one when the schedule is on time. Same numbers as TALK.md (filled by the fill script — read TALK-7min.filled.md, never this file).
Lines starting with ">" are stage directions, not spoken. Slide names match the deck (slides.html, 12 slides + backup on B).
Never name or describe the researcher. Never say "looted" unless reading the museum's words.

## 0:00 — The opener **[Slide 1]**

This is the whole ownership history of a small sculpture in the Cleveland Museum of Art. It's called the *{{casket_title}}*.
Here is everything the museum says about who owned it:

**"{{casket_sentence}}"**

That's it. Nothing before 1941. My tool reads that and says: has a gap, {{casket_gap_first}} to {{casket_gap_last}}.

## 0:35 — Look closer **[Slide 2]**

Then it did something I want to be careful about. That name, {{casket_name}}, also appears in a public database of the records the Nazis kept in Paris. Is it the same person? I don't know. It's a common name, and it's only a name match: no dates, no place. And that database lists victims, dealers and others alike.
A provenance researcher told me that every name match like this has to be checked by a person. I agree. So the site never says "this was taken". It says: a person should look closer. Of the {{ai_checked_total}} works the AI has read, only {{look_n}} get that flag.

That's the idea, and it's about viewing and analyzing art: the topic on InnovArt's list called ownership of art. Every artwork has a life story, who owned it and when. Most museum records leave pages out, and this tool shows where. It's for researchers, museums, and families looking for a lost work.

## 1:30 — The problem **[Slides 3 and 4]**

Now a painting by Ingres, also in Cleveland. Its record says: "Seized by the Germans in 1941." Owner by owner, year by year. That's a good history. Most don't read like that, and researchers read them one at a time.

From 1933 to 1945, the Nazi regime took art from families across Europe. Governments and museums agreed it should be found and made public. A US law, the HEAR Act, gives a family six years from the day they find their art to claim it. You can't ask for something you can't find.

Six museums publish these histories as open data: Chicago, Cleveland, the National Gallery, the Rijksmuseum, Princeton and Minneapolis. I picked {{works_in_scope}} European works made before 1946 that have one. They're long paragraphs, and a person has to read every one.

## 2:26 — What I built **[Slides 5 and 6]**

So I built Missing Years. One: AI reads. Claude pulls out who owned it and when, and must copy the exact sentence. Two: code decides. No word-for-word sentence, no event. Then plain code, not AI, lays the owners on a 1933 to 1945 line and picks one of four labels: fully documented, has a gap, mentions seizure or forced sale, or can't tell.

Three: check. A second reader with no AI, only rules, agreed with the first on {{definite_agree}} of {{definite_n}} works. But agreeing isn't accuracy. So I made an answer key of {{key_n}} works. The number that matters is the gap calls: {{key_gap_agree}} of {{key_gap_said}} were right. About 1 in 8 was wrong, so read my gap rates as upper bounds. The key was made by AI and rules, not a human expert. A human check is next.

## 3:34 — Live demo **[Slide 7]**

This is live, built with Claude Code. You can try it. It reads any museum's ownership text.

> Paste the text, click Read this text, point at the label, the year bar and one quoted sentence.

DEMO: 45s

I pasted the museum's own words. In a second it lays the owners on a line, and under the bar is the exact sentence behind every block, so you can check me. This quick reader uses plain rules only, no AI, and the page says so.

## 4:51 — The honest result **[Slides 8, 9, 10]**

Here's what surprised me. I expected lots of gaps. The biggest finding is something else: most of these histories are too vague to tell. In random samples, {{aic_cant_tell_pct}} percent of Art Institute works, {{cma_cant_tell_pct}} at Cleveland and {{nga_cant_tell_pct}} at the National Gallery. "Private collection, Europe" with no years is something nobody can check.

Clear gaps are rarer. At the Art Institute, {{aic_gap_pct}} percent of the works I sampled had one, with a range of {{aic_gap_lo}} to {{aic_gap_hi}}. At the National Gallery, {{nga_gap_pct}} percent. Cleveland is {{cma_gap_pct}}. That depends on how much each museum writes down, so it's not a ranking. In {{seizure_total}} works the museum's own text says the Nazis seized, held, or forced the sale. I quote those words. A gap is not proof of anything.

One more surprise. Cleveland publishes its own list of Nazi-era works. The AI checked all {{cma_flagged_in_scope}}. Only {{cma_flag_pct}} percent have a gap or a seizure line, and for ordinary works it's {{unflag_pct}} percent. I can't detect a difference. But listed works are far more often fully documented, {{cma_flag_fd_pct}} percent against {{unflag_fd_pct}}. That fits "researched", not "gap". Princeton has a list too, and it doesn't stand out either: {{puam_list_pct}} percent of listed works have a gap or seizure line, against {{puam_unlisted_pct}} of unlisted ones. The data can't tell those apart. A list is not a finding either way.

## 6:20 — What it's for **[Slide 11]**

A to-do list for researchers, sorted by where the record is thinnest. For museums, adding years to "by descent" turns a can't-tell into something anyone can check. For families, one search instead of six websites.

Next: a human answer key from real provenance researchers, a fix for the "purchased from" mistake, and more museums. The data is free to use. If you study this, email me.

## 6:50 — Close **[Slide 12]**

"Seized by the Germans in 1941." A museum wrote that down, so anyone can follow that painting. For most works, the sentence isn't there yet. Missing Years shows where it's missing. Thank you.
